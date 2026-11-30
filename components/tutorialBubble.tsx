//Imports
import { StyleSheet, View } from "react-native";
import { Button, Icon, Surface, Text, useTheme } from "react-native-paper";
import Animated, { FadeInDown, FadeInUp, FadeOutDown, FadeOutUp } from "react-native-reanimated";

// TUTORIAL BUBBLE
// A small message for one step of the tutorial, at the top or the bottom of the screen.
// It slides in, and has a "Skip" button to stop the whole tutorial.

// SETTINGS
const BOTTOM = 110; // distance from the bottom of the screen (above the navbar)
const TOP = 64;     // distance from the top of the page (under the burger menu and the apple counter)

// TYPES
type Props = {
  text: string;                 // the message
  onSkip: () => void;           // "Skip tutorial" pressed
  position?: "top" | "bottom";  // where the bubble is (bottom by default)
};

// COMPONENT
export default function TutorialBubble({ text, onSkip, position = "bottom" }: Props) {
  const theme = useTheme();
  const atTop = position === "top";

  // WHAT TO SHOW
  return (
    <Animated.View
      key={text} // a new message = slides in again
      // From the top: slides down from above. From the bottom: slides up from below.
      entering={atTop ? FadeInUp.duration(400) : FadeInDown.duration(400)}
      exiting={atTop ? FadeOutUp.duration(200) : FadeOutDown.duration(200)}
      style={[styles.wrapper, atTop ? { top: TOP } : { bottom: BOTTOM }]}
      pointerEvents="box-none" // taps outside the bubble still reach the screen
    >
      {/* The bubble */}
      <Surface
        elevation={4}
        style={[styles.bubble, { backgroundColor: theme.colors.primaryContainer }]}
      >
        {/* Icon + message */}
        <View style={styles.row}>
          <Icon source="lightbulb-on-outline" size={24} color={theme.colors.onPrimaryContainer} />
          <Text
            variant="bodyLarge"
            style={[styles.text, { color: theme.colors.onPrimaryContainer }]}
          >
            {text}
          </Text>
        </View>

        {/* Skip the whole tutorial */}
        <Button compact onPress={onSkip} style={styles.skip}>
          Skip tutorial
        </Button>
      </Surface>
    </Animated.View>
  );
}

// STYLES

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute", // floats above the page
    left: 16,
    right: 16,
    zIndex: 20, // top or bottom is set in the component, depending on `position`
  },
  bubble: {
    padding: 16,
    borderRadius: 16,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  text: {
    flex: 1, // long messages wrap instead of going off screen
  },
  skip: {
    alignSelf: "flex-end",
    marginTop: 4,
  },
});