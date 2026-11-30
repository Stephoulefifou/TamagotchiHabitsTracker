# Link to the Github

https://github.com/Stephoulefifou/TamagotchiHabitsTracker.git

# Tamagotchi Habits Tracker

A habit tracker with a virtual pet. You create your habits, you get reminders, and every habit you complete gives you apples. You use the apples to feed your slime and to buy things for its home.

Mobile Programming final project, Haaga-Helia (SOF008AS3AE-3007), by Stéphane Thiébaud.

---

## How to run it

**You need:** [Node.js](https://nodejs.org) and the **Expo Go** app on your phone (for Expo SDK 58).

**1. Get the project**

```
git clone https://github.com/Stephoulefifou/TamagotchiHabitsTracker.git
cd TamagotchiHabitsTracker
```

**2. Install the packages**

```
npm install
```

**3. Start the app**

```
npx expo start
```

Scan the QR code with Expo Go (Android) or the Camera app (iOS).

If the phone can't connect, use the tunnel instead:

```
npx expo start --tunnel
```

The first launch with the tunnel can take a few seconds, because the pet's images are downloaded to the phone.

### Test account

The test account has example habits, 100 apples, and reset buttons to try everything again (hatching, tutorial…).

- Email: `test@te.st`
- Password: `Test12`

Any other account gets the real experience: no habits, 5 apples, no reset buttons.

---

## Features

- **Login and sign up** with email and password. Each user has their own data.
- **Egg hatching:** on the first login, you get an egg. Tap it 3 times and it hatches into a slime with a **random color** and a **random name** (from a REST API).
- **Tutorial** after hatching: how to feed the slime, and how to create your first habit.
- **Habits:** add, edit and delete habits, with a name, a description, a strength (1 to 10) and a repeat rule:
  - every day, every few days, several times a day
  - some days of the week, every N weeks
  - every month, by date (the 15th, the last day) or by weekday (the 1st Monday, the last Friday)
  - every year
- **Due dates:** each habit shows when it's next due ("Due today", "In 3 days").
- **Completing habits:** tick a habit when it's done (with confirmation, and undo). A completed habit gives as many **apples** as its strength.
- **The pet:**
  - hand-made pixel art animations: idle (front, back, side), sleep, eating
  - falls asleep when you don't touch the screen, wakes up when you feed it
  - **fullness** from 0 to 5: each apple adds 1, and it goes down over time
  - body size changes: **big** when full, **skinny** after a long time hungry
- **Apple counter** on every screen, with an animation when apples are added or spent.
- **Shop:** 8 items to buy with your apples: 3 beanbags, 3 houses and 2 decorations. Equipped items appear around the pet: the house in the back, the decorations on the sides, and the beanbag under the pet. A new account starts with nothing.
- **Notifications:** reminders for the habits due in the next 14 days, spread over the day for habits done several times a day. No reminder if the habit is already done.
- **Burger menu** with an About page (sources and credits) and logout.

---

## Technologies

| Technology | What it's used for |
| --- | --- |
| **React Native + Expo (SDK 58)** | The app itself |
| **TypeScript** | All the code |
| **React Context** | Shares the habits, apples, pet, shop and tutorial with every screen (`HabitsContext.tsx`) |
| **React Navigation** (native bottom tabs) | Home, Habits and Shop tabs |
| **React Native Paper** | UI components (cards, chips, buttons, dialogs, menu) and theme |
| **Firebase Authentication** | Login and sign up |
| **Firebase Realtime Database** | Saving each user's data (`users/<user id>`) |
| **AsyncStorage** | Keeps the user logged in after closing the app |

### Device and Expo APIs

| API | What it's used for |
| --- | --- |
| **expo-notifications** | Local reminders for the habits |
| **@react-native-community/datetimepicker** | Native calendar to choose when a habit starts |
| **react-native-reanimated** | Animations: apple counter, egg rocking, tutorial bubbles |
| **expo-asset** | Loads the pet's and the egg's images before showing them, so the animations don't flicker |
| **expo-constants** | Reads the app version for the About page |
| **react-native-safe-area-context** | Keeps the content away from the notch and status bar |

### REST API

| API | What it's used for |
| --- | --- |
| **[Random User](https://randomuser.me)** | Gives the pet a random name when the egg hatches. The app asks for 10 names from a few countries, and keeps a short one. If the API doesn't answer, the pet gets a backup name. |

### Development tool

`scripts/recolor.js` (Node.js + **pngjs**): from the purple slime frames, it makes every other color (green, blue, red…), enlarges the pixel art so it stays sharp on the phone, and writes `components/animation/frames.ts` with all the images. One run updates every animation in every color.

```
node scripts/recolor.js
```

---

## Project structure

```
App.tsx                         Login check, providers, tabs
firebaseConfig.js               Firebase setup (auth + database)
testing.ts                      Test account settings
pages/
  home.tsx                      Egg or pet, tutorial steps 1-2
  habits.tsx                    Habit list, tutorial step 3
  shop.tsx                      Shop
  login.tsx                     Log in / sign up
  flatlist/
    HabitsContext.tsx           All the data and rules, saved in Firebase
    habitNotifications.tsx      Schedules the reminders
    placeholderHabits.ts        Example habits (test account)
components/
  tamagotchi.tsx                The pet: animations, sleep, feeding, body size
  eggHatching.tsx               The egg and its 3 taps
  habitForm.tsx                 Add / edit form (one form for both)
  habitItem.tsx                 One habit in the list
  appleCounter.tsx              Apple counter (top right)
  burgerMenu.tsx, aboutPage.tsx Menu, About page, logout
  tutorialBubble.tsx            Tutorial messages
  room.tsx                      The pet's home: equipped shop items around the pet
  fullness.tsx                  Fullness and body size rules
  randomName.tsx                Random User API
  shop/shopItems.tsx            Shop items and prices
  shop/images/                  Shop item pictures
  animation/                    Sprite frames, spriteAnimation.tsx, frames.ts
scripts/
  recolor.js                    Recolors and enlarges the sprites
```

---

## Credits

- Slime sprites: [Momo Slime Asset Pack](https://chiecola.itch.io/momo-slime-mob) by **chiecola**, modified and animated by me (recolors, eating animation, size adaptation)
- Egg and eating animations: made by me in Piskel
- Shop items (beanbags, cushion, cardboard box, plant, lamp): made by me in Piskel
- Wooden hut: [House facade pixelated](https://www.vecteezy.com/vector-art/11147471-house-facade-pixelated) by **Andres Ramos** on Vecteezy (free license, attribution required)
- Little castle: [image by **Anciee** on Pixabay](https://pixabay.com/illustrations/pixelart-retro-cute-pixels-8-bit-9644213/) (Pixabay Content License)
- [Yeti icons created by Magnific - Flaticon](https://www.flaticon.com/free-icons/yeti)
- [Paper icons created by Anditii Creative - Flaticon](https://www.flaticon.com/free-icons/paper)
- Other icons: [Material Design Icons](https://pictogrammers.com/library/mdi/) (through React Native Paper)
- Names: [Random User API](https://randomuser.me)

---

## Use of AI

I used **Claude** (Anthropic) as a coding assistant, to challenge my ideas, and to explain things I didn't understand.

**What the AI did:**
- Wrote some parts of the code, which I then tested, changed and asked it to explain.
- Moved the app to React Native Paper (changing the components and setting up the theme).
- Guided me through fixing errors (SDK upgrade, imports, Expo connection problems).
- Helped structure the code and added comments.

---

## Known limitations

- Push notifications from a server are not supported in Expo Go. This app only uses local notifications, which work. A warning about the notification channel can appear in Expo Go; the reminders still work.