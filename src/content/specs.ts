/** `parts` are the columns between the setting and the speed. */
export type Spec = { preset: string; note?: string; looks: string; parts: string[]; speed: string };

export type SpecSheet = { heads: string[]; specs: Spec[]; /** The same for every preset */ always: [string, string][] };

/**
 * What a PC needs for each graphics preset of the game (PRESETS in scripts/settings/graphics_settings.gd), at 1920 x 1080.
 * Only the PC under `testedPc` was measured (docs/DEBUG-LOG.md of the game, 2026-12-23). The other parts are estimates from
 * how much slower they are. Change them when players tell how it runs for them.
 */
const pcSpecs: Spec[] = [
  {
    preset: "Low",
    note: "Minimum",
    looks: "You see about 3 km. Simple water, no shadows, and a softer picture.",
    parts: ["Intel Core i5-8250U or AMD Ryzen 5 2500U", "Built-in graphics: Intel UHD\u00a0620 or Radeon Vega\u00a08"],
    speed: "About 30 fps",
  },
  {
    preset: "Medium",
    note: "The game starts with this",
    looks: "You see about 7 km. Foam and spray on the water, and shadows near the ship.",
    parts: ["Intel Core i5-10400 or AMD Ryzen 5 3600", "GeForce GTX 1050 Ti or Radeon RX 560, 4 GB"],
    speed: "About 60 fps",
  },
  {
    preset: "High",
    note: "Recommended",
    looks: "You see about 14 km. The best water, longer shadows, and smoother edges.",
    parts: ["Intel Core i5-11400 or AMD Ryzen 5 5600", "GeForce GTX 1650 or Radeon RX 5500 XT, 4 GB"],
    speed: "About 60 fps",
  },
  {
    preset: "Ultra",
    note: "Maximum",
    looks: "You see about 16 km. The sharpest shadows, and more detail on the coast.",
    parts: ["Intel Core i5-12450HX or AMD Ryzen 5 5600X", "GeForce RTX 3050 or Radeon RX 6600, 6\u00a0GB"],
    speed: "60 fps and more",
  },
];

export const pc: SpecSheet = {
  heads: ["Processor", "Graphics card"],
  specs: pcSpecs,
  always: [
    ["Windows", "10 or 11, 64-bit"],
    ["Memory", "8 GB. With 16 GB you can keep other programs open."],
    ["Free space", "1.4 GB, and 700 MB more for the zip file while you install"],
    ["Graphics driver", "OpenGL 3.3 or newer"],
  ],
};

export const testedPc = {
  pc: "a laptop with a Core i5-12450HX, an RTX 3050 with 6 GB, and 8 GB of memory",
  speeds: "81 fps on Medium, 76 on High and 74 on Ultra",
};

/**
 * The phone presets (PHONE_PRESETS in scripts/settings/graphics_settings.gd of the Android project). The game picks one from
 * the name of the graphics chip (scripts/platform/phone_gpu.gd), and the chips here follow those rules.
 * Only the Galaxy A23 was measured (docs/DEBUG-LOG.md there, 2026-12-28 and 2026-12-29).
 */
export const phone: SpecSheet = {
  heads: ["Chip", "Phones with it"],
  specs: [
    {
      preset: "Low",
      note: "Minimum",
      looks: "You see about 4 km. Simple water, no shadows, and a softer picture.",
      parts: ["Snapdragon 680 or Helio G85", "Galaxy A23, Redmi Note 11"],
      speed: "About 30 fps",
    },
    {
      preset: "Medium",
      note: "Recommended",
      looks: "You see about 5.5 km. A sharper picture, and more detail on the coast.",
      parts: ["Snapdragon 695, Helio G99, Dimensity 6300 or Exynos 1380", "Galaxy A54, Infinix Note 30, Tecno Pova 5"],
      speed: "Not measured yet",
    },
    {
      preset: "High",
      looks: "You see about 7.5 km. Better water, shadows near the ship, and smoother edges.",
      parts: ["Snapdragon 870, 888 or 8 Gen 1, or Dimensity 9000", "Poco F3, Galaxy S21"],
      speed: "Not measured yet",
    },
    {
      preset: "Ultra",
      note: "Maximum",
      looks: "You see about 11 km. The best water, longer shadows, and the sharpest picture.",
      parts: ["Snapdragon 8 Gen 2, 8 Gen 3 or 8 Elite, or Dimensity 9200", "Galaxy S23, Galaxy S24"],
      speed: "Not measured yet",
    },
  ],
  always: [
    ["Android", "7 or newer, 32-bit or 64-bit. One file is for both, and your phone or tablet picks the right part by itself."],
    ["Memory", "4 GB or more. The game uses about 1.1 GB, and it was tested with 6 GB. With 2 GB, Android may close it."],
    ["Free space", "2 GB while you install. You can delete the 800 MB APK file afterwards."],
    ["Internet", "Only for the download and for updates"],
  ],
};
