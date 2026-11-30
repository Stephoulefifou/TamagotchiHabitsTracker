//Imports
import { StyleSheet, View } from "react-native";
import { Button, Icon, Surface, Text, useTheme } from "react-native-paper";
import Animated, { FadeInDown, FadeOutDown } from "react-native-reanimated";

// TUTORIAL BUBBLE
// A small message at the bottom of the screen, for one step of the tutorial.
// It slides in, and has a "Skip" button to stop the whole tutorial.

// SETTINGS
const BOTTOM = 110; // distance from the bottom of the screen (above the navbar)

type Props = {
  text: string;        // the message
  onSkip: () => void;  // "Skip tutorial" pressed
};

export default function TutorialBubble({ text, onSkip }: Props) {
  const theme = useTheme();

  return (
    <Animated.View
      key={text} // a new message = slides in again
      entering={FadeInDown.duration(400)}
      exiting={FadeOutDown.duration(200)}
      style={styles.wrapper}
      pointerEvents="box-none" // taps outside the bubble still reach the screen
    >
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
    bottom: BOTTOM,
    zIndex: 20,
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