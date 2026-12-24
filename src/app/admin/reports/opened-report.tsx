import { SafePicture } from "@/components/safe-picture";
import { formatMoment, platforms, versionName } from "@/lib/parse-report";
import type { Report } from "@/lib/reports";
import styles from "../admin.module.css";
import { CopyButton } from "./copy-button";
import { MarkSeen } from "./mark-seen";
import { ReportEditor } from "./report-editor";

type Props = { report: Report; /** Its notification was not read yet */ unread: boolean; listAddress: string };

export function OpenedReport({ report, unread, listAddress }: Props) {
  const facts = [
    ["Game", `${platforms[report.platform]}, ${versionName(report.version).toLowerCase()}`],
    ["Ship", report.ship],
    ["Phone or computer", report.device],
    ["Sent", formatMoment(report.createdAt)],
  ].filter((fact): fact is [string, string] => Boolean(fact[1]));
  const mail = `mailto:${encodeURIComponent(report.email)}?subject=${encodeURIComponent(`Your bug report number ${report.id}`)}`;
  const picture = `/admin/screenshot/${report.id}`;
  // Without the email address, so the text can be given to somebody else.
  const asText = [
    `Bug report ${report.id}`,
    report.what,
    report.doing && `Before it happened: ${report.doing}`,
    facts.map(([name, value]) => `${name}: ${value}`).join("\n"),
  ];

  return (
    <article className={styles.report}>
      {unread && <MarkSeen id={report.id} />}
      <h2>Report {report.id}</h2>
      <p className={styles.words}>{report.what}</p>
      {report.doing && (
        <>
          <h3>Before it happened</h3>
          <p className={styles.words}>{report.doing}</p>
        </>
      )}
      <dl className={styles.facts}>
        {facts.map(([name, value]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
        {report.email && (
          <div>
            <dt>Email</dt>
            <dd>
              <a href={mail}>{report.email}</a>
            </dd>
          </div>
        )}
      </dl>
      {report.hasScreenshot && (
        // Private and already small, so it does not go through the picture service of Next.js.
        <SafePicture
          src={picture}
          href={picture}
          className={styles.picture}
          alt={`Screenshot of report ${report.id}, opens in full size`}
          failed="The screenshot did not load."
        />
      )}
      <CopyButton text={asText.filter(Boolean).join("\n\n")} />
      <ReportEditor id={report.id} status={report.status} priority={report.priority} note={report.note} listAddress={listAddress} />
    </article>
  );
}
