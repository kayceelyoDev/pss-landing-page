import type { StaticImageData } from "next/image";
import agusanVoyager from "@/images/ships/agusan-voyager.webp";
import bilisCat from "@/images/ships/bilis-cat-17.webp";
import liteFerry from "@/images/ships/lite-ferry.webp";
import miraMari from "@/images/ships/mira-mari-7.webp";
import seakatOasis from "@/images/ships/seakat-oasis.webp";
import sugboJet from "@/images/ships/sugbo-jet.webp";
import visayasStar from "@/images/ships/visayas-star-21.webp";

export type Ship = {
  name: string;
  kind: string;
  metres: number;
  knots: number;
  passengers: number;
  image: StaticImageData;
};

/** Longest first. Numbers come from the game's ship configs and fleet data. */
export const ships: Ship[] = [
  { name: "MV Visayas Star 21", kind: "Overnight Ro-Pax ferry", metres: 123, knots: 20, passengers: 1085, image: visayasStar },
  { name: "MV Agusan Voyager", kind: "X-bow Ro-Pax ferry", metres: 102, knots: 14, passengers: 998, image: agusanVoyager },
  { name: "MV Lite Ferry", kind: "Ro-Ro passenger ferry", metres: 75, knots: 15, passengers: 540, image: liteFerry },
  { name: "MV Bilis Cat 17", kind: "Ro-Pax catamaran", metres: 51, knots: 17, passengers: 360, image: bilisCat },
  { name: "MV Mira Mari 7", kind: "Ro-Ro catamaran", metres: 42, knots: 11, passengers: 250, image: miraMari },
  { name: "MV Seakat Oasis", kind: "Fast passenger catamaran", metres: 39, knots: 26, passengers: 304, image: seakatOasis },
  { name: "MV Sugbo Jet", kind: "Fast craft", metres: 34, knots: 30, passengers: 357, image: sugboJet },
];
