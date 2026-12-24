import { sum, type Named } from "@/lib/numbers";
import { format, Panel } from "./panels";
import styles from "./panels.module.css";

const LONGEST_LIST = 10;

/** The biggest first, each with a bar to compare them. */
export function BarList({ title, list, name = (text) => text }: { title: string; list: Named[]; name?: (text: string) => string }) {
  const rows = list.slice(0, LONGEST_LIST).map((item) => ({ ...item, name: name(item.name) }));
  const rest = sum(list.slice(LONGEST_LIST));
  if (rest > 0) rows.push({ name: "All others", amount: rest });
  const most = Math.max(...rows.map((row) => row.amount), 1);
  return (
    <Panel title={title}>
      {rows.length === 0 && <p className={styles.small}>Nothing yet</p>}
      <ul className={styles.bars}>
        {rows.map((row) => (
          <li key={row.name}>
            <span>{row.name}</span>
            <strong>{format(row.amount)}</strong>
            <div style={{ width: `${(row.amount / most) * 100}%` }} />
          </li>
        ))}
      </ul>
    </Panel>
  );
}
