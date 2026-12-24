import type { StaticImageData } from "next/image";
import bridge from "@/images/bridge.jpg";
import fog from "@/images/fog.jpg";
import mooring from "@/images/mooring.jpg";
import storm from "@/images/storm.jpg";

/** Minutes after midnight, wind in knots, waves in metres. */
export type Readings = { minutes: number; knots: number; metres: number };

/** What the instruments said when the ship left Cebu. */
export const departure: Readings = { minutes: 17 * 60 + 40, knots: 9, metres: 0.6 };

export type Scene = {
  /** Also the name of its film in public/scenes */
  id: string;
  image: StaticImageData;
  alt: string;
  readings: Readings;
  title: string;
  text: string;
  side: "left" | "right";
  /** object-position on wide and on phone screens, so the ship is never under the words */
  focus: string;
  phoneFocus: string;
};

/** One night at sea, in order. */
export const scenes: Scene[] = [
  {
    id: "storm",
    image: storm,
    alt: "A ferry with her lights on, in heavy rain at night",
    readings: { minutes: 21 * 60 + 30, knots: 44, metres: 4.6 },
    title: "The storm finds you halfway",
    text: "Rain on the radar, spray over the bow, and 6,800 tonnes rolling under you. Slow down or turn into it. Nobody decides for you.",
    side: "left",
    focus: "0% 50%",
    phoneFocus: "52% 50%",
  },
  {
    id: "fog",
    image: fog,
    alt: "A yellow ferry fading into thick fog",
    readings: { minutes: 5 * 60 + 10, knots: 4, metres: 0.5 },
    title: "Then you cannot see the bow",
    text: "Fog closes in before dawn. Steer by radar and chart, sound the horn, and listen for the ship you have not spotted yet.",
    side: "right",
    focus: "70% 50%",
    phoneFocus: "39% 50%",
  },
  {
    id: "bridge",
    image: bridge,
    alt: "The bridge of a ferry, with wheel, radar and chart screens",
    readings: { minutes: 8 * 60 + 20, knots: 11, metres: 0.9 },
    title: "Cebu comes up on the chart",
    text: "Call the port on the radio, take your berth and bring the engines back. She needs most of a mile to stop.",
    side: "left",
    focus: "78% 50%",
    phoneFocus: "50% 50%",
  },
  {
    id: "mooring",
    image: mooring,
    alt: "Two dock workers putting a heavy rope over a yellow bollard",
    readings: { minutes: 9 * 60 + 1, knots: 11, metres: 0.4 },
    title: "All fast at Pier 1",
    text: "Anchor down, stern to the ramp, ropes on the bollards. Lower the ramp and let the trucks off.",
    side: "right",
    focus: "60% 50%",
    phoneFocus: "34% 50%",
  },
];
