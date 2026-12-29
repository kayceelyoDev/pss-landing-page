import type { Release } from "@/lib/parse-release";

/** Shown until GITHUB_RELEASES_REPO is set and that repository has a release. */
export const localReleases: [Release, ...Release[]] = [
  {
    version: "0.4",
    date: "2026-12-23T00:00:00+08:00",
    testBuild: true,
    added: [
      "Walk around inside all seven ships",
      "Missions in free sailing: pick a port and a load",
      "New PC sailing screen with radar and chart in the corners",
    ],
    improved: [
      "Mooring ropes and anchor chain now move and tighten like the real thing",
      "Four PC graphics levels, from Low to Ultra",
      "Loading screens show real progress",
    ],
    fixed: [],
    windows: null,
    android: null,
    updates: { windows: null, android: null },
  },
  {
    version: "0.1",
    date: "2026-12-20T00:00:00+08:00",
    testBuild: true,
    added: [
      "Ferries sail to a timetable in every port",
      "Tug and pilot boat at the biggest ports",
      "Other ships call on the radio, wait and give way",
    ],
    improved: [],
    fixed: [],
    windows: null,
    android: null,
    updates: { windows: null, android: null },
  },
];
