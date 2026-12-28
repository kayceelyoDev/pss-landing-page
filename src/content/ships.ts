import type { StaticImageData } from "next/image";
import agusanVoyager from "@/images/ships/agusan-voyager.webp";
import bilisCat from "@/images/ships/bilis-cat-17.webp";
import caragaSun from "@/images/ships/caraga-sun.webp";
import hilongosQueen from "@/images/ships/hilongos-queen.webp";
import liteFerry from "@/images/ships/lite-ferry.webp";
import miraMari from "@/images/ships/mira-mari-7.webp";
import ormocQueen from "@/images/ships/ormoc-queen.webp";
import seakatOasis from "@/images/ships/seakat-oasis.webp";
import sugboJet from "@/images/ships/sugbo-jet.webp";
import visayasStar from "@/images/ships/visayas-star-21.webp";
import { isAtLeast } from "@/lib/parse-release";

export type Ship = {
  name: string;
  kind: string;
  metres: number;
  knots: number;
  passengers: number;
  image: StaticImageData;
  /** The first version of the game with this ship. The website shows her from then on. */
  since?: string;
};

/** Longest first. Numbers come from the game's ship configs and fleet data. */
const ships: Ship[] = [
  { name: "MV Visayas Star 21", kind: "Overnight Ro-Pax ferry", metres: 123, knots: 20, passengers: 1085, image: visayasStar },
  { name: "MV Agusan Voyager", kind: "X-bow Ro-Pax ferry", metres: 102, knots: 14, passengers: 998, image: agusanVoyager },
  { name: "MV Ormoc Queen", kind: "Overnight Ro-Pax ferry", metres: 91, knots: 16, passengers: 1000, image: ormocQueen, since: "1.1.0" },
  { name: "MV Hilongos Queen", kind: "Overnight Ro-Pax ferry", metres: 90, knots: 17, passengers: 919, image: hilongosQueen, since: "1.1.0" },
  { name: "MV Caraga Sun", kind: "Coastal Ro-Pax ferry", metres: 87, knots: 19, passengers: 380, image: caragaSun, since: "1.1.0" },
  { name: "MV Lite Ferry", kind: "Ro-Ro passenger ferry", metres: 75, knots: 15, passengers: 540, image: liteFerry },
  { name: "MV Bilis Cat 17", kind: "Ro-Pax catamaran", metres: 51, knots: 17, passengers: 360, image: bilisCat },
  { name: "MV Mira Mari 7", kind: "Ro-Ro catamaran", metres: 41, knots: 11, passengers: 250, image: miraMari },
  { name: "MV Seakat Oasis", kind: "Fast passenger catamaran", metres: 39, knots: 26, passengers: 304, image: seakatOasis },
  { name: "MV Sugbo Jet", kind: "Fast craft", metres: 34, knots: 30, passengers: 357, image: sugboJet },
];

/** The ships you can sail in this version of the game. */
export function shipsIn(version: string): Ship[] {
  return ships.filter(({ since }) => !since || isAtLeast(version, since));
}
