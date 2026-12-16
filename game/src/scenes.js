// The scene catalogue: four twin pictures, eight differences each.
// Difference kinds rotate through vanished, added, recoloured, moved,
// scaled, text, count and flipped, so no two scenes hunt the same way.
// Coordinates are in the 560x420 panel space both canvases share;
// `r` is the generous click radius around each change.

import { paintMarket } from "./painters-market.js";
import { paintGlasshouse } from "./painters-glasshouse.js";
import { paintStation } from "./painters-station.js";
import { paintBakery } from "./painters-bakery.js";

export const SCENES = [
  {
    id: "market",
    name: "Paper Lantern Night Market",
    short: "Night Market",
    paint: paintMarket,
    diffs: [
      { id: "market-lantern-gone", kind: "vanished", x: 114, y: 76, r: 36, note: "A lantern left the top string" },
      { id: "market-cat", kind: "added", x: 452, y: 168, r: 34, note: "A cat claimed the rooftop" },
      { id: "market-awning", kind: "recoloured", x: 128, y: 222, r: 42, note: "The bun stall awning turned violet" },
      { id: "market-jar", kind: "moved", x: 353, y: 300, r: 38, note: "The blue jar slid along the counter" },
      { id: "market-big-lantern", kind: "scaled", x: 282, y: 132, r: 44, note: "The great lantern shrank" },
      { id: "market-sign", kind: "text", x: 434, y: 359, r: 40, note: "The noodle sign lost its S" },
      { id: "market-buns", kind: "count", x: 176, y: 296, r: 36, note: "Two steamed buns went missing" },
      { id: "market-banner", kind: "flipped", x: 314, y: 238, r: 40, note: "The fish banner swims the other way" },
    ],
  },
  {
    id: "glasshouse",
    name: "The Glasshouse at Noon",
    short: "Glasshouse",
    paint: paintGlasshouse,
    diffs: [
      { id: "glass-plant-gone", kind: "vanished", x: 186, y: 152, r: 38, note: "A shelf plant vanished" },
      { id: "glass-frog", kind: "added", x: 338, y: 368, r: 34, note: "A frog moved into the fountain" },
      { id: "glass-can", kind: "recoloured", x: 462, y: 348, r: 42, note: "The watering can turned coral" },
      { id: "glass-rack", kind: "moved", x: 105, y: 350, r: 44, note: "The seed rack slid sideways" },
      { id: "glass-fern", kind: "scaled", x: 522, y: 322, r: 40, note: "The tall fern shrank" },
      { id: "glass-board", kind: "text", x: 456, y: 220, r: 46, note: "The chalkboard changed its advice" },
      { id: "glass-pots", kind: "count", x: 497, y: 404, r: 40, note: "Two extra pots appeared" },
      { id: "glass-gnome", kind: "flipped", x: 96, y: 248, r: 40, note: "The gnome turned around" },
    ],
  },
  {
    id: "station",
    name: "Orbital Station, Window Seat",
    short: "Space Station",
    paint: paintStation,
    diffs: [
      { id: "station-satellite", kind: "vanished", x: 286, y: 84, r: 38, note: "The little satellite drifted away" },
      { id: "station-moonlet", kind: "added", x: 124, y: 224, r: 34, note: "A moonlet rose over the Earth" },
      { id: "station-lamp", kind: "recoloured", x: 392, y: 316, r: 34, note: "The status lamp turned green" },
      { id: "station-wrench", kind: "moved", x: 311, y: 339, r: 42, note: "The wrench floated elsewhere" },
      { id: "station-sprout", kind: "scaled", x: 92, y: 340, r: 40, note: "The pod sprout doubled" },
      { id: "station-plaque", kind: "text", x: 243, y: 362, r: 46, note: "The mission plaque gained a digit" },
      { id: "station-tanks", kind: "count", x: 538, y: 355, r: 36, note: "An oxygen tank is missing" },
      { id: "station-gauge", kind: "flipped", x: 502, y: 306, r: 32, note: "A gauge needle swung over" },
    ],
  },
  {
    id: "bakery",
    name: "Bakery at Dawn",
    short: "Bakery",
    paint: paintBakery,
    diffs: [
      { id: "bakery-bird", kind: "vanished", x: 468, y: 92, r: 34, note: "A dawn bird flew off" },
      { id: "bakery-tart", kind: "added", x: 318, y: 90, r: 32, note: "A jam tart joined the shelf" },
      { id: "bakery-valance", kind: "recoloured", x: 185, y: 34, r: 44, note: "The valance turned teal" },
      { id: "bakery-sack", kind: "moved", x: 292, y: 360, r: 48, note: "The flour sack hopped over" },
      { id: "bakery-cake", kind: "scaled", x: 392, y: 262, r: 40, note: "The cake grew a third tier" },
      { id: "bakery-menu", kind: "text", x: 480, y: 356, r: 46, note: "The menu special changed fruit" },
      { id: "bakery-eggs", kind: "count", x: 320, y: 300, r: 34, note: "Two eggs left the bowl" },
      { id: "bakery-clock", kind: "flipped", x: 366, y: 152, r: 34, note: "The clock tells a different hour" },
    ],
  },
];

// Difficulty shapes the hunt, never the artwork: Casual plays the
// first five (largest) changes, Classic all eight, Expert all eight
// against the clock with a tighter click radius.
export const DIFFICULTIES = [
  { id: "casual", name: "Casual", count: 5, radiusScale: 1.25, timeLimit: 0, missCost: 15 },
  { id: "classic", name: "Classic", count: 8, radiusScale: 1, timeLimit: 0, missCost: 25 },
  { id: "expert", name: "Expert", count: 8, radiusScale: 0.78, timeLimit: 180, missCost: 40 },
];
