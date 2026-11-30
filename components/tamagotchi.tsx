//Imports
import { useCallback, useEffect, useState } from "react";
import { View } from "react-native";
import { Button } from "react-native-paper";
import { useFocusEffect } from "@react-navigation/native";
import { Asset } from "expo-asset";
import SpriteAnimation from "./animation/spriteAnimation";
import Room from "./room";
import { FRAMES, type AnimationName, type SlimeColor } from "./animation/frames";
import { bodySize, currentFullness, MAX_FULLNESS } from "./fullness";
import { useHabits } from "../pages/flatlist/HabitsContext";

// TAMAGOTCHI
// The pet and its "Give an apple" button.
// What the pet does:
//   sleep: when you arrive on the screen, and after a long time without touching it
//   awake: switches between front, back and side (both ways), at random
//   eat:   once, when you give an apple. Then the pet is awake.
// Its body size (skinny / normal / big) comes from how full it is (see fullness.tsx).


// SETTINGS

const SIZE = 224; // size of the pet on screen (28 x 8, so the pixels stay sharp)

const IDLE_FPS = 4; // speed of the idle and sleep animations (calm)
const EAT_FPS = 10; // speed of the eat animation (lively)

const MIN_REPEATS = 3; // an idle animation plays at least this many times...
const MAX_REPEATS = 6; // ...and at most this many times, before switching to another one

const SLEEP_AFTER = 30_000; // falls asleep after 30 seconds without touching the screen (ms)

// Width of the body, for each size (1 = normal)
const SCALE = { skinny: 0.8, normal: 1, big: 1.25 };


// TYPES

// What the pet is doing
type Mode = "sleep" | "awake" | "eat";

// One idle animation. "mirrored" flips the image, so the side animation can look left AND right.
type Idle = { animation: AnimationName; mirrored: boolean };

// What the Home page gives to the pet
type Props = {
  color: SlimeColor; // the pet's color, chosen at hatching
};


// IDLE ANIMATIONS
// The ones the pet switches between, at random, when it's awake.

const IDLES: Idle[] = [
  { animation: "idleFront", mirrored: false },
  { animation: "idleBack", mirrored: false },
  { animation: "idleSide", mirrored: false },
  { animation: "idleSide", mirrored: true },
];


// HELPERS

// A random whole number between min and max (both included)
function randomBetween(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

// Picks a random idle animation, different from the current one
function pickIdle(current?: Idle): Idle {
  const others = IDLES.filter((idle) => idle !== current);
  return others[Math.floor(Math.random() * others.length)];
}

// How long an animation lasts when it plays `repeats` times (ms)
// (every color has the same number of frames, so purple is fine here)
function duration(animation: AnimationName, repeats: number): number {
  return (FRAMES.purple[animation].length / IDLE_FPS) * 1000 * repeats;
}


// COMPONENT

export default function Tamagotchi({ color }: Props) {
  const { apples, fullness, feedPet } = useHabits();

  // STATE

  // true once the first animation is loaded on the phone (before that, nothing is shown)
  const [ready, setReady] = useState(false);
  // What the pet is doing
  const [mode, setMode] = useState<Mode>("sleep");
  // The current idle animation (used when awake)
  const [idle, setIdle] = useState<Idle>(() => pickIdle());
  // Goes up at every touch on the screen (restarts the "fall asleep" countdown)
  const [touches, setTouches] = useState(0);
  // The time now, updated every minute (so the body size changes by itself)
  const [now, setNow] = useState(() => Date.now());


  // EFFECTS

  // Loading the images.
  // The first time, the images have to come to the phone (slow, especially with --tunnel).
  // The pet always starts asleep, so we only wait for the sleep animation,
  // and the other animations load in the background while it sleeps.
  useEffect(() => {
    const sleepFrames = FRAMES[color].idleSleep;
    const allFrames = Object.values(FRAMES[color]).flat(); // every frame of every animation

    Asset.loadAsync(sleepFrames)
      .catch(() => {}) // if it fails, show the pet anyway
      .finally(() => {
        setReady(true); // the pet appears, asleep
        Asset.loadAsync(allFrames).catch(() => {}); // the rest loads in the background
      });
  }, [color]);

  // The clock: updates `now` every minute
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(timer); // stop when the pet disappears
  }, []);

  // Arriving on the screen -> the pet is asleep
  useFocusEffect(
    useCallback(() => {
      setMode("sleep");
    }, []),
  );

  // Awake: after a few repeats, switch to another idle animation
  useEffect(() => {
    if (mode !== "awake") return;
    const repeats = randomBetween(MIN_REPEATS, MAX_REPEATS);
    const timer = setTimeout(
      () => setIdle((current) => pickIdle(current)),
      duration(idle.animation, repeats),
    );
    return () => clearTimeout(timer);
  }, [mode, idle]);

  // Awake: no touch for a while -> falls asleep
  useEffect(() => {
    if (mode !== "awake") return;
    const timer = setTimeout(() => setMode("sleep"), SLEEP_AFTER);
    return () => clearTimeout(timer); // a new touch came: the countdown starts again
  }, [mode, touches]);


  // ACTIONS

  // Feeding costs 1 apple and adds 1 fullness (see feedPet in HabitsContext).
  // The pet only eats if it worked (not full, and enough apples).
  function feed() {
    if (feedPet()) {
      setMode("eat");
    }
  }


  // WHAT TO SHOW

  // Body size and fullness, right now
  const size = bodySize(fullness, now);
  const full = currentFullness(fullness, now) >= MAX_FULLNESS;

  // Which animation, depending on the mode
  const animation: AnimationName =
    mode === "sleep" ? "idleSleep" : mode === "eat" ? "slurp" : idle.animation;
  const mirrored = mode === "awake" && idle.mirrored;

  // Still loading: an empty space, so the page doesn't jump
  if (!ready) {
    return <View style={{ width: SIZE, height: SIZE }} />;
  }


  return (
    // Any touch on the pet or the button restarts the "fall asleep" countdown
    <View
      style={{ alignItems: "center", gap: 16 }}
      onTouchStart={() => setTouches((count) => count + 1)}
    >
      {/* The pet's home: the equipped shop items around the pet (see room.tsx) */}
      <Room>
        {/* scaleX: the body size (skinny / normal / big), and -1 flips it for the other side */}
        <View style={{ transform: [{ scaleX: (mirrored ? -1 : 1) * SCALE[size] }] }}>
          <SpriteAnimation
            // A new key = a fresh animation, starting at its first frame
            key={`${color}-${animation}-${mode}-${idle.mirrored}`}
            frames={FRAMES[color][animation]}
            fps={mode === "eat" ? EAT_FPS : IDLE_FPS}
            size={SIZE}
            loop={mode !== "eat"} // eat plays once, the others loop
            onFinish={() => setMode("awake")} // end of eat -> awake
          />
        </View>
      </Room>

      {/* "Give an apple" button: greyed out while eating, with no apples, or when full */}
      <Button
        mode="contained"
        icon="food-apple"
        onPress={feed}
        disabled={mode === "eat" || apples === 0 || full}
      >
        {full ? "I'm full!" : "Give an apple"}
      </Button>
    </View>
  );
}