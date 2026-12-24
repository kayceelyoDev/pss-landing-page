import { statuses, type Status } from "@/lib/parse-report";
import styles from "./admin.module.css";

/** The status in words, with a dot of its own color. */
export function StatusText({ status }: { status: Status }) {
  return (
    <span className={styles.status} data-status={status}>
      {statuses[status]}
    </span>
  );
}
