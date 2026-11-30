//Imports
import { Alert, View } from "react-native";
import { Button, Text, useTheme } from "react-native-paper";
import Tamagotchi from "../components/tamagotchi";
import EggHatching from "../components/eggHatching";
import TutorialBubble from "../components/tutorialBubble";
import { getRandomName } from "../components/randomName";
import { COLORS } from "../components/animation/frames";
import { useHabits } from "./flatlist/HabitsContext";

// HOME PAGE
// No pet yet -> the egg. After hatching -> the slime, with its color and name.
// Right after hatching, the tutorial starts (steps 1 and 2 are on this page).
// The test account also gets a "Reset account" button.

// HELPERS

// "green" -> "Green" (the colors are saved in lowercase, because they are also folder names)
function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// COMPONENT

export default function Home() {
  const theme = useTheme();
  const {
    loaded,
    pet,
    hatchPet,
    resetAccount,
    isTest,
    tutorial,
    skipTutorial,
  } = useHabits();

  // ACTIONS

  // The egg broke: random name (API) + random color -> the pet is born
  async function hatch() {
    const name = await getRandomName();
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    hatchPet(name, color); // also starts the tutorial
  }

  // TESTING: back to the egg, after a confirmation
  function confirmReset() {
    Alert.alert(
      "Reset the account?",
      "Your pet, habits and apples will be reset.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Reset", style: "destructive", onPress: resetAccount },
      ],
    );
  }

  // WHAT TO SHOW

  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        gap: 24,
        backgroundColor: theme.colors.background,
      }}
    >
      {!loaded ? null : pet ? (
        // The pet is born
        <>
          {/* "This is your lovely Green Slime :" + the name, bigger, below */}
          <View style={{ alignItems: "center" }}>
            <Text variant="titleMedium">
              This is your lovely {capitalize(pet.color)} Slime :
            </Text>
            <Text variant="headlineMedium" style={{ fontWeight: "bold" }}>
              {pet.name} !
            </Text>
          </View>

          {/* The pet, in its room, with the "Give an apple" button */}
          <Tamagotchi color={pet.color} />
        </>
      ) : (
        // Not born yet: the egg
        <>
          <Text variant="headlineSmall" style={{ fontWeight: "bold" }}>
            Tap the egg to hatch it!
          </Text>
          <EggHatching onHatched={hatch} />
        </>
      )}

      {/* Only on the test account */}
      {isTest && (
        <Button mode="outlined" icon="restart" onPress={confirmReset}>
          Reset account (testing)
        </Button>
      )}

      {/* TUTORIAL, step 1: feed the pet (goes on by itself after feeding) */}
      {pet && tutorial === "feed" && (
        <TutorialBubble
          position="top"
          text={`This is ${pet.name}! Slimes love apples. Tap "Give an apple" to feed it.`}
          onSkip={skipTutorial}
        />
      )}

      {/* TUTORIAL, step 2: go to the Habits tab (goes on by itself when the tab opens) */}
      {pet && tutorial === "goHabits" && (
        <TutorialBubble
          text="Yum! You earn apples by doing your habits. Open the Habits tab to create one."
          onSkip={skipTutorial}
        />
      )}
    </View>
  );
}
