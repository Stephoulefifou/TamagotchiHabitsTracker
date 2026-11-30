//Imports
import { useState, useEffect } from "react";
import { Image, Pressable, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { Asset } from "expo-asset";

// EGG HATCHING
// Each tap breaks the egg a bit more, with a shake. On the last tap, the egg breaks.

// SETTINGS
const SIZE = 224; // size of the egg on screen

// The 4 states of the egg: normal, a bit broken, nearly broken, broken
const FRAMES = [
  require("./animation/eggHatching/egg_hatching_1.png"),
  require("./animation/eggHatching/egg_hatching_2.png"),
  require("./animation/eggHatching/egg_hatching_3.png"),
  require("./animation/eggHatching/egg_hatching_4.png"),
];

// TYPES
type Props = {
  onHatched?: () => void; // called when the egg is broken -> the slime appears
};

// COMPONENT
export default function EggHatching({ onHatched }: Props) {
  // STATE
  // Which frame is shown (0 = normal egg)
  const [eggState, setEggState] = useState(0);
  // true once the 4 egg images are loaded on the phone
  const [ready, setReady] = useState(false);

  // EFFECTS
  // Load all the egg images before showing the egg (so the taps are instant)
  useEffect(() => {
    Asset.loadAsync(FRAMES)
      .catch(() => {}) // if it fails, show the egg anyway
      .finally(() => setReady(true));
  }, []);
  // ANIMATION
  // The angle of the egg, for the rocking (in degrees)
  const angle = useSharedValue(0);

  // Tilts left, right, left, back straight. A bigger strength = a bigger rock.
  function shake(strength: number) {
    angle.set(
      withSequence(
        withTiming(-strength, { duration: 80 }),
        withTiming(strength, { duration: 80 }),
        withTiming(-strength / 2, { duration: 80 }),
        withTiming(0, { duration: 80 }),
      ),
    );
  }

  // Rocks the egg around its base (not its center)
  const style = useAnimatedStyle(() => ({
    transform: [
      { translateY: SIZE / 2 }, // 1. move the egg down: its base is now at the center
      { rotate: `${angle.get()}deg` }, // 2. rotate around that point (= the base)
      { translateY: -SIZE / 2 }, // 3. move it back up
    ],
  }));
  // ACTIONS
  // One tap = one step
  function tapEgg() {
    if (eggState >= FRAMES.length - 1) return;

    const next = eggState + 1;
    setEggState(next);

    if (next === 1) {
      shake(4); // a bit broken: small shake
    } else if (next === 2) {
      shake(8); // nearly broken: bigger shake
    } else if (next === 3) {
      shake(1); // broken: tiny last shake
      setTimeout(() => onHatched?.(), 600); // let the broken egg show a moment, then hatch
    }
  }
  // Still loading: an empty space of the same size, so the page doesn't jump
  if (!ready) {
    return <View style={{ width: SIZE, height: SIZE }} />;
  }
  // WHAT TO SHOW
  return (
    <View>
      {/* The egg: tap it to break it. All 4 images on top of each other */}
      <Animated.View style={style}>
        <Pressable onPress={tapEgg}>
          <View style={{ width: SIZE, height: SIZE }}>
            {FRAMES.map((frame, index) => (
              <Image
                key={index}
                source={frame}
                fadeDuration={0} // Android: no fade-in
                style={{
                  position: "absolute", // all the images on the same spot
                  width: SIZE,
                  height: SIZE,
                  opacity: index === eggState ? 1 : 0, // only the current one is visible
                }}
              />
            ))}
          </View>
        </Pressable>
      </Animated.View>
    </View>
  );
}
