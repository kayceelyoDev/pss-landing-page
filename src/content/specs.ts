export type Spec = { preset: string; note?: string; looks: string; processor: string; graphics: string; speed: string };

/**
 * What a PC needs for each graphics preset of the game (PRESETS in scripts/settings/graphics_settings.gd), at 1920 x 1080.
 * Only the PC under `tested` was measured (docs/DEBUG-LOG.md of the game, 2026-12-23). The other parts are estimates from
 * how much slower they are. Change them when players tell how it runs for them.
 */
export const specs: Spec[] = [
  {
    preset: "Low",
    note: "Minimum",
    looks: "You see about 3 km. Simple water, no shadows, and a softer picture.",
    processor: "Intel Core i5-8250U or AMD Ryzen 5 2500U",
    graphics: "Built-in graphics: Intel UHD\u00a0620 or Radeon Vega\u00a08",
    speed: "About 30 fps",
  },
  {
    preset: "Medium",
    note: "The game starts with this",
    looks: "You see about 7 km. Foam and spray on the water, and shadows near the ship.",
    processor: "Intel Core i5-10400 or AMD Ryzen 5 3600",
    graphics: "GeForce GTX 1050 Ti or Radeon RX 560, 4 GB",
    speed: "About 60 fps",
  },
  {
    preset: "High",
    note: "Recommended",
    looks: "You see about 14 km. The best water, longer shadows, and smoother edges.",
    processor: "Intel Core i5-11400 or AMD Ryzen 5 5600",
    graphics: "GeForce GTX 1650 or Radeon RX 5500 XT, 4 GB",
    speed: "About 60 fps",
  },
  {
    preset: "Ultra",
    note: "Maximum",
    looks: "You see about 16 km. The sharpest shadows, and more detail on the coast.",
    processor: "Intel Core i5-12450HX or AMD Ryzen 5 5600X",
    graphics: "GeForce RTX 3050 or Radeon RX 6600, 6\u00a0GB",
    speed: "60 fps and more",
  },
];

/** The same for every preset. */
export const always: [string, string][] = [
  ["Windows", "10 or 11, 64-bit"],
  ["Memory", "8 GB. With 16 GB you can keep other programs open."],
  ["Free space", "1.4 GB, and 700 MB more for the zip file while you install"],
  ["Graphics driver", "OpenGL 3.3 or newer"],
];

export const tested = {
  pc: "a laptop with a Core i5-12450HX, an RTX 3050 with 6 GB, and 8 GB of memory",
  speeds: "81 fps on Medium, 76 on High and 74 on Ultra",
};
