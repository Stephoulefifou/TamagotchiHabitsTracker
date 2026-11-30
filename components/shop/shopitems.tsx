//Imports
import type { ImageSourcePropType } from "react-native";

// SHOP ITEMS
// Everything that can be bought in the shop.
// To add an item: add a line here. The shop page and the room show it by themselves.
// No drawing yet? Leave out `image`: the icon is shown instead.

// TYPES
// The 3 kinds of items
export type ShopCategory = "beanbag" | "house" | "decoration";

// One item of the shop
export type ShopItem = {
  id: string;                  // unique, never change it (it's what is saved in Firebase)
  name: string;
  category: ShopCategory;
  price: number;               // in apples
  icon: string;                // placeholder icon (Material Design Icons name), used when there is no image
  image?: ImageSourcePropType; // the drawing
  side?: "left" | "right";     // decorations only: where it stands next to the pet
};

// CATEGORIES
// The categories, in the order of the shop page.
// onlyOne = equipping one replaces the other (one house at a time).
export const CATEGORIES: { id: ShopCategory; title: string; onlyOne: boolean }[] = [
  { id: "beanbag", title: "Beanbags", onlyOne: true },
  { id: "house", title: "Houses", onlyOne: true },
  { id: "decoration", title: "Decorations", onlyOne: false },
];

// ITEMS
export const SHOP_ITEMS: ShopItem[] = [
  // Beanbags
  {
    id: "beanbag_cozy",
    name: "Cozy cushion",
    category: "beanbag",
    price: 15,
    icon: "sofa-single-outline",
    image: require("./images/beanbag_cozy.png"),
  },
  {
    id: "beanbag_fluffy",
    name: "Fluffy beanbag",
    category: "beanbag",
    price: 35,
    icon: "sofa-single",
    image: require("./images/beanbag_fluffy.png"),
  },
  {
    id: "beanbag_royal",
    name: "Royal beanbag",
    category: "beanbag",
    price: 60,
    icon: "seat",
    image: require("./images/beanbag_royal.png"),
  },

  // Houses
  {
    id: "house_box",
    name: "Cardboard box",
    category: "house",
    price: 10,
    icon: "package-variant",
    image: require("./images/house_box.png"),
  },
  {
    id: "house_hut",
    name: "Wooden hut",
    category: "house",
    price: 45,
    icon: "home",
    image: require("./images/house_hut.png"),
  },
  {
    id: "house_castle",
    name: "Little castle",
    category: "house",
    price: 90,
    icon: "castle",
    image: require("./images/house_castle.png"),
  },

  // Decorations
  {
    id: "deco_plant",
    name: "Plant",
    category: "decoration",
    price: 15,
    icon: "flower",
    image: require("./images/deco_plant.png"),
    side: "left",
  },
  {
    id: "deco_lamp",
    name: "Lamp",
    category: "decoration",
    price: 40,
    icon: "lamp",
    image: require("./images/deco_lamp.png"),
    side: "right",
  },
];

// HELPERS
// Finds an item by its id
export function findItem(id: string): ShopItem | undefined {
  return SHOP_ITEMS.find((item) => item.id === id);
}