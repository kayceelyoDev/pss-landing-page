import type { Release } from "@/lib/parse-release";
import styles from "./release-notes.module.css";

const groups = [
  { key: "added", title: "New" },
  { key: "improved", title: "Better" },
  { key: "fixed", title: "Fixed" },
] as const;

export function ReleaseNotes({ release }: { release: Release }) {
  const filled = groups.filter((group) => release[group.key].length > 0);
  if (filled.length === 0) return <p>No notes were written for this version.</p>;

  return (
    <div className={styles.groups}>
      {filled.map((group) => (
        <div key={group.key}>
          <h3>{group.title}</h3>
          <NoteList items={release[group.key]} />
        </div>
      ))}
    </div>
  );
}

export function NoteList({ items }: { items: string[] }) {
  return (
    <ul className={styles.list}>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
