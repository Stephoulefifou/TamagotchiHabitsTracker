//Imports
import type { ReactNode } from "react";
import {
  Image,
  StyleSheet,
  View,
  type ImageStyle,
  type ViewStyle,
} from "react-native";
import { Avatar } from "react-native-paper";
import { useHabits } from "../pages/flatlist/HabitsContext";
import { findItem, type ShopItem } from "./shop/shopItems";

// ROOM
// The pet's home: shows the equipped shop items around the pet.
//   house:       big, in the back
//   decorations: on the floor, left or right (see `side` in shopItems.tsx)
//   beanbag:     under the pet
// Nothing equipped (a new account) -> just the pet.

// SETTINGS
// Sizes in points. Change them to move things around.
const ROOM_WIDTH = 360;
const ROOM_HEIGHT = 330;
const PET_SIZE = 224; // same as SIZE in tamagotchi.tsx
const PET_BOTTOM = 40; // how high the pet sits (on its beanbag)
const HOUSE_WIDTH = 300;
const HOUSE_BOTTOM = 70; // the house stands a bit higher, behind everything
const BEANBAG_WIDTH = 200;
const DECORATION_WIDTH = 100;

// ONE ITEM
// The drawing if there is one, otherwise the placeholder icon.
// The height follows the width, so the image keeps its shape.
function ItemPicture({
  item,
  width,
  style,
}: {
  item: ShopItem;
  width: number;
  style: ViewStyle & ImageStyle; // works for both the icon (a view) and the image
}) {
  if (!item.image) {
    return <Avatar.Icon icon={item.icon} size={width} style={style} />;
  }

  // The real size of the PNG, to keep its shape (if unknown: square)
  const source = Image.resolveAssetSource(item.image);
  const ratio =
    source?.width && source?.height ? source.height / source.width : 1;

  return (
    <Image
      source={item.image}
      fadeDuration={0} // Android: no fade-in
      style={[style, { width, height: width * ratio }]}
    />
  );
}
// TYPES

type Props = {
  children: ReactNode; // the pet
};

// COMPONENT
export default function Room({ children }: Props) {
  const { equipped } = useHabits();

  // The equipped items, sorted by category
  const items = equipped
    .map(findItem)
    .filter((item): item is ShopItem => item !== undefined);
  const house = items.find((item) => item.category === "house");
  const beanbag = items.find((item) => item.category === "beanbag");
  const decorations = items.filter((item) => item.category === "decoration");

  // WHAT TO SHOW
  // Drawn in this order: the first ones are in the back
  return (
    <View style={styles.room}>
      {/* House, in the back */}
      {house && (
        <ItemPicture item={house} width={HOUSE_WIDTH} style={styles.house} />
      )}

      {/* Decorations, on the left or right */}
      {decorations.map((item) => (
        <ItemPicture
          key={item.id}
          item={item}
          width={DECORATION_WIDTH}
          style={item.side === "right" ? styles.right : styles.left}
        />
      ))}

      {/* Beanbag, under the pet */}
      {beanbag && (
        <ItemPicture
          item={beanbag}
          width={BEANBAG_WIDTH}
          style={styles.beanbag}
        />
      )}

      {/* The pet, in front of everything */}
      <View style={styles.pet}>{children}</View>
    </View>
  );
}

// STYLES
// Everything is placed from the bottom of the room (the floor).

const styles = StyleSheet.create({
  room: {
    width: ROOM_WIDTH,
    height: ROOM_HEIGHT,
  },
  house: {
    position: "absolute",
    bottom: HOUSE_BOTTOM,
    left: (ROOM_WIDTH - HOUSE_WIDTH) / 2, // centered
  },
  left: {
    position: "absolute",
    bottom: 0,
    left: 0,
  },
  right: {
    position: "absolute",
    bottom: 0,
    right: 0,
  },
  beanbag: {
    position: "absolute",
    bottom: 0,
    left: (ROOM_WIDTH - BEANBAG_WIDTH) / 2, // centered
  },
  pet: {
    position: "absolute",
    bottom: PET_BOTTOM,
    left: (ROOM_WIDTH - PET_SIZE) / 2, // centered
  },
});
