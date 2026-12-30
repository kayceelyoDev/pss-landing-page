import { readUpdateDays } from "@/lib/numbers";
import { platforms, type Platform } from "@/lib/parse-report";
import { isNewFor, type Release } from "@/lib/parse-release";
import { format, Panel } from "../panels";
import styles from "../panels.module.css";

const MOST_DAYS = 14;

const manilaDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Manila", year: "numeric", month: "2-digit", day: "2-digit" });
const dayName = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

/** How many players already play the newest version. A platform shows up when it has a version to update from. */
export async function UpdateProgress({ releases }: { releases: Release[] }) {
  // The games look for updates only in the newest version that is not a test build.
  const real = releases.filter((release) => !release.testBuild);
  const parts = await Promise.all(
    (Object.keys(platforms) as Platform[]).map(async (platform) => {
      const [newest, older] = real.filter((release) => isNewFor(release, platform));
      if (!newest || !older) return null;
      return { platform, newest, days: await readUpdateDays(platform, newest.version, manilaDay.format(new Date(newest.date)), MOST_DAYS) };
    }),
  );
  return parts.map((part) => part && <Progress key={part.platform} {...part} />);
}

type ProgressProps = { platform: Platform; newest: Release; days: Awaited<ReturnType<typeof readUpdateDays>> };

function Progress({ platform, newest: { version, updates }, days }: ProgressProps) {
  const last = days[0];
  const fetched = updates[platform];
  return (
    <Panel title={`Who has ${version} for ${platforms[platform]}`}>
      {last ? (
        <p className={styles.readout}>
          <strong>{share(last)}%</strong> of the players on {dayOf(last.day)} had {version}: {format(last.updated)} of{" "}
          {format(last.updated + last.older)}
        </p>
      ) : (
        <p className={styles.readout}>Nobody has opened the game since {version} came out</p>
      )}
      {fetched !== null && (
        <p className={styles.readout}>
          <strong>{format(fetched)}</strong> automatic {fetched === 1 ? "update" : "updates"} to {version} fetched from GitHub
        </p>
      )}
      {days.length > 0 && (
        <div className={styles.scroll}>
          <table>
            <thead>
              <tr>
                <th scope="col">Day</th>
                <th scope="col">On {version}</th>
                <th scope="col">On an older version</th>
                <th scope="col">Share on {version}</th>
              </tr>
            </thead>
            <tbody>
              {days.map((day) => (
                <tr key={day.day}>
                  <th scope="row">{dayOf(day.day)}</th>
                  <td>{format(day.updated)}</td>
                  <td>{format(day.older)}</td>
                  <td>{share(day)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className={styles.small}>
        A game counts once a day, when it is first opened. A new version starts the next time the game is opened, so a player who updates
        today can show up on {version} tomorrow. New players who downloaded {version} are in it too.
      </p>
    </Panel>
  );
}

/** Rounded down, so 100% means everybody. */
function share({ updated, older }: { updated: number; older: number }): number {
  return Math.floor((updated / (updated + older)) * 100);
}

function dayOf(day: string): string {
  return dayName.format(new Date(`${day}T00:00:00Z`)).replace(" ", "\u00a0");
}
