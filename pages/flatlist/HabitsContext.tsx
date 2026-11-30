//Imports
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { PLACEHOLDER_HABITS } from "./placeholderHabits"; // example habits, for the test account
// Firebase
import { database } from "../../firebaseConfig.js";
import { ref, get, set } from "firebase/database";
// Pet, shop and testing
import {
  currentFullness,
  MAX_FULLNESS,
  type Fullness,
} from "../../components/fullness";
import type { SlimeColor } from "../../components/animation/frames";
import { CATEGORIES, findItem } from "../../components/shop/shopItems";
import { START_APPLES } from "../../testing";

// HABITS CONTEXT
// All the user's data in one place: habits, completions, apples, pet, shop, tutorial.
// Loaded from Firebase at login, saved again after every change. Screens read it with useHabits().

// TYPES

// Day of the week
export type Weekday =
  | 0 // Sunday
  | 1 // Monday
  | 2 // Tuesday
  | 3 // Wednesday
  | 4 // Thursday
  | 5 // Friday
  | 6; // Saturday

// How often a habit happens. Each habit has one of these.
// Every N days, some weekdays, a day of the month, "the 2nd Tuesday", or once a year.
export type Recurrence =
  | {
      type: "daily"; // every N days
      every: number;
      startDate: string;
    }
  | {
      type: "weekly"; // some weekdays, every N weeks
      every: number;
      days: Weekday[]; // which days of the week
      startDate: string;
    }
  | {
      type: "monthly"; // one day of the month, every N months
      every: number;
      day: number | "last"; // day of the month (1-31), or 'last' - to avoid issues with months that have fewer than 31 days
      startDate: string;
    }
  | {
      type: "monthlyNth"; // e.g. "the 2nd Tuesday of every month"
      every: number;
      nth: 1 | 2 | 3 | 4 | -1; // 1 = first, 2 = second... -1 = last
      weekday: Weekday;
      startDate: string;
    }
  | {
      type: "yearly"; // once a year
      month: number; // 1 = January ... 12 = December
      day: number; // day of the month (1-31)
      startDate: string;
    };

// One habit (one item in the FlatList).
export type Habit = {
  id: number;
  name: string;
  description: string;
  recurrence: Recurrence; // which days it happens
  timesPerDay: number; // how many times on those days (1 = once, default value)
  strength: number; // difficulty, from 1 (easy) to 10 (hard)
};

// A habit before it is saved: everything except the id (addHabit creates it)
export type NewHabit = Omit<Habit, "id">;

// How many times each habit was done, per day.
// e.g. completions[12]['2026-11-04'] = 2 -> habit 12 was done twice on Nov 4
export type Completions = Record<number, Record<string, number>>;

// The pet. null = not born yet (the egg is shown)
export type Pet = {
  name: string; // from the Random User API
  color: SlimeColor; // random, at hatching
  bornAt: number; // when it hatched (Date.now())
};

// Where the user is in the tutorial (shown once, after hatching):
//   notStarted: the egg is not hatched yet
//   feed:       "Give it an apple!"              (Home)
//   goHabits:   "Open the Habits tab!"           (Home)
//   addHabit:   "Tap 'Add a habit'!"             (Habits)
//   done:       finished or skipped
export type TutorialStep = "notStarted" | "feed" | "goHabits" | "addHabit" | "done";

// The step that comes after each step
const NEXT_STEP: Record<TutorialStep, TutorialStep> = {
  notStarted: "feed",
  feed: "goHabits",
  goHabits: "addHabit",
  addHabit: "done",
  done: "done",
};

// DATE HELPERS

// Today as 'YYYY-MM-DD' (used as the default start date in the form)
export function todayString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Turns 'YYYY-MM-DD' into a Date (local time, midnight)
function parseDate(ymd: string): Date {
  const [year, month, day] = ymd.split("-").map(Number);
  return new Date(year, month - 1, day); // months start at 0 in JS
}

// Number of whole days from date a to date b
function daysBetween(a: Date, b: Date): number {
  // Using UTC avoids off-by-one errors on daylight saving days.
  const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((utcB - utcA) / 86_400_000); // ms in one day
}

// How many days the month of this date has (28 to 31)
function daysInMonth(date: Date): number {
  // Day 0 of next month = last day of this month.
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
}

// The Monday of the week that contains this date.
function startOfWeek(date: Date): Date {
  const daysSinceMonday = (date.getDay() + 6) % 7; // Monday = 0 ... Sunday = 6
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() - daysSinceMonday,
  );
}

// IS IT DUE?

// Returns true if the recurrence happens on `date` (today by default).

export function isDueOn(r: Recurrence, date: Date = new Date()): boolean {
  const start = parseDate(r.startDate);
  if (daysBetween(start, date) < 0) return false;

  const dayOfMonth = date.getDate(); // 1-31
  const lastDayOfMonth = daysInMonth(date); // 28-31
  const monthsSinceStart =
    (date.getFullYear() - start.getFullYear()) * 12 +
    (date.getMonth() - start.getMonth());

  switch (r.type) {
    // Every N days
    case "daily": {
      const daysSinceStart = daysBetween(start, date);
      return daysSinceStart % r.every === 0;
    }

    // Some weekdays, every N weeks
    case "weekly": {
      // Is today one of the chosen weekdays?
      const isChosenDay = r.days.includes(date.getDay() as Weekday);
      if (!isChosenDay) return false;

      // Is this one of the "active" weeks?
      const weeksSinceStart =
        daysBetween(startOfWeek(start), startOfWeek(date)) / 7;
      return weeksSinceStart % r.every === 0;
    }

    // A day of the month, every N months
    case "monthly": {
      if (monthsSinceStart % r.every !== 0) return false;

      if (r.day === "last") return dayOfMonth === lastDayOfMonth;

      // "The 31st" in a shorter month falls on its last day instead.
      return dayOfMonth === Math.min(r.day, lastDayOfMonth);
    }

    // "First Monday", "last Friday"... every N months
    case "monthlyNth": {
      if (monthsSinceStart % r.every !== 0) return false;
      if (date.getDay() !== r.weekday) return false;

      // Last one: there is no same weekday later this month.
      if (r.nth === -1) return dayOfMonth + 7 > lastDayOfMonth;

      // Days 1-7 = 1st, 8-14 = 2nd, 15-21 = 3rd, 22-28 = 4th
      const weekOfMonth = Math.ceil(dayOfMonth / 7);
      return weekOfMonth === r.nth;
    }

    // Once a year
    case "yearly": {
      const month = date.getMonth() + 1; // 1-12
      if (month !== r.month) return false;

      // Feb 29 falls on Feb 28 in non-leap years.
      return dayOfMonth === Math.min(r.day, lastDayOfMonth);
    }
  }
}

// NEXT DUE

// Number of days until the habit is next due (0 = today, 1 = tomorrow...).
// Checks each day one by one, starting from today. null = never due within ~2 years.
export function daysUntilNext(
  r: Recurrence,
  from: Date = new Date(),
): number | null {
  for (let i = 0; i <= 800; i++) {
    const day = new Date(
      from.getFullYear(),
      from.getMonth(),
      from.getDate() + i,
    );
    if (isDueOn(r, day)) return i;
  }
  return null;
}

// CONTEXT
// Shares the habits, the apples, the pet and the shop with every screen.

// What every screen gets from useHabits()
type HabitsContextType = {
  // Account
  loaded: boolean; // false while the saved data is being read at startup
  isTest: boolean; // true = the test account (see testing.ts)

  // Habits
  habits: Habit[];
  addHabit: (habit: NewHabit) => void;
  updateHabit: (id: number, changes: Partial<NewHabit>) => void;
  removeHabit: (id: number) => void;

  // Completions
  completions: Completions;
  timesDone: (habitId: number, date?: string) => number; // how many times done that day (today by default)
  markDone: (habitId: number) => void; // +1 for today (up to timesPerDay)
  resetDone: (habitId: number) => void; // back to 0 for today

  // Apples and pet
  apples: number; // number of apples earned by completing habits
  spendApples: (amount: number) => boolean;
  pet: Pet | null;
  hatchPet: (name: string, color: SlimeColor) => void;
  fullness: Fullness;
  feedPet: () => boolean;

  // Shop
  owned: string[];
  equipped: string[];
  buyItem: (id: string) => boolean;
  toggleEquip: (id: string) => void;

  // Tutorial
  tutorial: TutorialStep;
  advanceTutorial: (from: TutorialStep) => void; // goes to the next step, only if we are at `from`
  skipTutorial: () => void;

  // Testing (buttons only shown on the test account)
  resetAccount: () => void; // back to a brand new account (the egg comes back)
  resetAll: (withExamples?: boolean) => void; // deletes the habits (optionally puts the example habits back)
};

// Starts as undefined so we can detect a missing <HabitsProvider>.
const HabitsContext = createContext<HabitsContextType | undefined>(undefined);

// PROVIDER
// Holds all the data, and the functions that change it.

export function HabitsProvider({
  uid,
  isTest,
  children,
}: {
  uid: string; // the logged-in user (from Firebase Auth)
  isTest: boolean; // true = the test account (see testing.ts)
  children: ReactNode;
}) {
  // START VALUES
  // What a brand new account starts with (test account or real account)
  const startApples = isTest ? START_APPLES.test : START_APPLES.real;
  const startHabits = isTest ? PLACEHOLDER_HABITS : [];

  // STATE

  // Becomes true once the saved data has been read (so we don't save an empty list over it).
  const [loaded, setLoaded] = useState(false);
  // The list of all habits.
  const [habits, setHabits] = useState<Habit[]>([]);
  // Which habits were done, and when.
  const [completions, setCompletions] = useState<Completions>({});
  // Counter for apples
  const [apples, setApples] = useState(startApples);
  // The pet, or null when the egg has not hatched yet
  const [pet, setPet] = useState<Pet | null>(null);
  // How full the pet is (a new user starts at 0, now)
  const [fullness, setFullness] = useState<Fullness>(() => ({
    value: 0,
    updatedAt: Date.now(),
  }));
  // Shop: the ids of the items bought, and of the items in use
  const [owned, setOwned] = useState<string[]>([]);
  const [equipped, setEquipped] = useState<string[]>([]);
  // Where the user is in the tutorial
  const [tutorial, setTutorial] = useState<TutorialStep>("notStarted");

  // SAVING
  // Everything is saved in Firebase, in this user's own folder.
  const dataPath = `users/${uid}`;

  // Load the saved data once, at login
  useEffect(() => {
    get(ref(database, dataPath))
      .then((snapshot) => {
        if (snapshot.exists()) {
          // Already used this account: take back everything that was saved
          // (?? = the value to use if it was never saved, e.g. Firebase doesn't keep empty lists)
          const saved = snapshot.val();
          setHabits(saved.habits ?? []);
          setCompletions(saved.completions ?? {});
          setApples(saved.apples ?? startApples);
          setPet(saved.pet ?? null);
          setFullness(saved.fullness ?? { value: 0, updatedAt: Date.now() });
          setOwned(saved.owned ?? []);
          setEquipped(saved.equipped ?? []);
          // Accounts from before the tutorial existed: if the pet is already born, no tutorial
          setTutorial(saved.tutorial ?? (saved.pet ? "done" : "notStarted"));
        } else {
          // First login: examples for the test account, nothing for real ones
          setHabits(startHabits);
        }
        setLoaded(true); // only when loading worked
      })
      .catch((error) => console.warn("Could not load the saved habits", error));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataPath]); // only once: reloading later would erase what was just changed

  // Save every time something changes
  useEffect(() => {
    if (!loaded) return; // not loaded yet: saving now would erase the saved data
    set(ref(database, dataPath), {
      habits,
      completions,
      apples,
      pet,
      fullness,
      owned,
      equipped,
      tutorial,
    }).catch((error) => console.warn("Could not save the habits", error));
  }, [
    loaded,
    dataPath,
    habits,
    completions,
    apples,
    pet,
    fullness,
    owned,
    equipped,
    tutorial,
  ]);

  // HABITS

  // Adds a new habit to the end of the list.
  function addHabit(habit: NewHabit) {
    setHabits((previous) => [
      ...previous, // keep the existing habits
      { ...habit, id: Date.now() }, // add the new one, with a unique id (stays unique after a delete)
    ]);
    advanceTutorial("addHabit"); // tutorial: the first habit is created -> done
  }

  // Changes some fields of one habit, keeps the rest.
  function updateHabit(id: number, changes: Partial<NewHabit>) {
    setHabits((previous) =>
      previous.map((habit) =>
        habit.id === id ? { ...habit, ...changes } : habit,
      ),
    );
  }

  // Removes one habit from the list, and its completions with it.
  function removeHabit(id: number) {
    setHabits((previous) => previous.filter((habit) => habit.id !== id));
    setCompletions((previous) => {
      const copy = { ...previous };
      delete copy[id];
      return copy;
    });
  }

  // COMPLETIONS

  // How many times a habit was done on a day (today by default).
  function timesDone(habitId: number, date: string = todayString()): number {
    return completions[habitId]?.[date] ?? 0;
  }

  // Counts one more time done today (never more than timesPerDay).
  // Gives the habit's strength in apples when the day becomes complete.
  function markDone(habitId: number) {
    const habit = habits.find((h) => h.id === habitId);
    if (!habit) return;
    const today = todayString();

    const done = timesDone(habitId); // times done today, BEFORE this tap
    if (done >= habit.timesPerDay) return; // already complete: nothing to add

    setCompletions((previous) => ({
      ...previous,
      [habitId]: { ...previous[habitId], [today]: done + 1 },
    }));

    // This tap completes the day -> reward
    if (done + 1 === habit.timesPerDay) {
      setApples((current) => current + habit.strength);
    }
  }

  // Cancels today's completions for a habit (e.g. ticked by mistake).
  // Takes the apples back if the day had been completed.
  function resetDone(habitId: number) {
    const habit = habits.find((h) => h.id === habitId);
    const today = todayString();

    const wasComplete =
      habit !== undefined && timesDone(habitId) >= habit.timesPerDay;

    setCompletions((previous) => {
      const days = { ...previous[habitId] };
      delete days[today];
      return { ...previous, [habitId]: days };
    });

    if (wasComplete) {
      setApples((current) => Math.max(0, current - habit.strength));
    }
  }

  // APPLES AND PET

  // Spends apples (feeding, shop). Returns true if there were enough apples, false if not.
  function spendApples(amount: number): boolean {
    if (apples < amount) return false; // not enough: nothing happens
    setApples((current) => current - amount);
    return true;
  }

  // The egg hatched: the pet is born
  function hatchPet(name: string, color: SlimeColor) {
    setPet({ name, color, bornAt: Date.now() });
    setTutorial("feed"); // the tutorial starts right after hatching
  }

  // Feeds the pet: costs 1 apple, adds 1 fullness. Returns false if full or no apple.
  function feedPet(): boolean {
    const now = Date.now();
    const current = currentFullness(fullness, now);
    if (current >= MAX_FULLNESS) return false; // already full
    if (!spendApples(1)) return false; // no apple
    setFullness({ value: current + 1, updatedAt: now });
    advanceTutorial("feed"); // tutorial: the pet was fed -> next step
    return true;
  }

  // SHOP

  // Buys an item with apples, and equips it right away. Returns false if not possible.
  function buyItem(id: string): boolean {
    const item = findItem(id);
    if (!item || owned.includes(id)) return false; // unknown, or already bought
    if (!spendApples(item.price)) return false; // not enough apples
    setOwned((current) => [...current, id]);
    toggleEquip(id);
    return true;
  }

  // Equips an item, or takes it off if it is already equipped.
  // For "only one" categories (beanbag, house), it replaces the other one.
  function toggleEquip(id: string) {
    const item = findItem(id);
    if (!item) return;
    const onlyOne = CATEGORIES.find((c) => c.id === item.category)?.onlyOne;

    setEquipped((current) => {
      if (current.includes(id)) return current.filter((e) => e !== id); // take it off
      const kept = onlyOne
        ? current.filter((e) => findItem(e)?.category !== item.category) // remove the old one
        : current;
      return [...kept, id];
    });
  }

  // TUTORIAL

  // Goes to the next step, but only if we are at `from`.
  // e.g. advanceTutorial("feed") after feeding does nothing if the tutorial is already further.
  function advanceTutorial(from: TutorialStep) {
    setTutorial((current) => (current === from ? NEXT_STEP[from] : current));
  }

  // "Skip tutorial" pressed: never show it again
  function skipTutorial() {
    setTutorial("done");
  }

  // TESTING
  // These are only reachable from buttons shown on the test account.

  // Back to a brand new account (the egg comes back)
  function resetAccount() {
    setHabits(startHabits);
    setCompletions({});
    setApples(startApples);
    setPet(null);
    setFullness({ value: 0, updatedAt: Date.now() });
    setOwned([]);
    setEquipped([]);
    setTutorial("notStarted"); // the tutorial comes back after the next hatching
  }

  // Deletes all habits and completions (optionally puts the example habits back)
  function resetAll(withExamples: boolean = false) {
    setHabits(withExamples ? PLACEHOLDER_HABITS : []);
    setCompletions({});
  }

  // WHAT TO SHOW
  // The screens inside get all of this with useHabits()
  return (
    <HabitsContext.Provider
      value={{
        // Account
        loaded,
        isTest,
        // Habits
        habits,
        addHabit,
        updateHabit,
        removeHabit,
        // Completions
        completions,
        timesDone,
        markDone,
        resetDone,
        // Apples and pet
        apples,
        spendApples,
        pet,
        hatchPet,
        fullness,
        feedPet,
        // Shop
        owned,
        equipped,
        buyItem,
        toggleEquip,
        // Tutorial
        tutorial,
        advanceTutorial,
        skipTutorial,
        // Testing
        resetAccount,
        resetAll,
      }}
    >
      {children}
    </HabitsContext.Provider>
  );
}

// HOOK
// How screens read the habits.

// Use in any screen: const { habits, addHabit } = useHabits();
export function useHabits() {
  const context = useContext(HabitsContext);
  if (!context) {
    throw new Error("useHabits must be used inside a <HabitsProvider>");
  }
  return context;
}