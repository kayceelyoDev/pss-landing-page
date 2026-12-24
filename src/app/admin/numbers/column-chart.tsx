"use client";

import { useState, type KeyboardEvent } from "react";
import styles from "./numbers.module.css";

type Props = { unit: string; columns: { label: string; amount: number }[] };

/** One thin column for each day or month. Point at one, or use the arrow keys, to read it. */
export function ColumnChart({ unit, columns }: Props) {
  const [active, setActive] = useState<number | null>(null);
  const top = roundUp(Math.max(...columns.map((column) => column.amount)));
  const shown = active === null ? undefined : columns[active];
  const total = columns.reduce((sum, column) => sum + column.amount, 0);

  function onKeyDown(event: KeyboardEvent) {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    setActive((now) => Math.min(columns.length - 1, Math.max(0, (now ?? columns.length) + step)));
  }

  return (
    <div>
      <p className={styles.readout} aria-live="polite">
        {shown ? (
          <>
            <strong>{shown.amount.toLocaleString("en")}</strong> {unit}, {shown.label}
          </>
        ) : (
          <>
            <strong>{total.toLocaleString("en")}</strong> {unit} in all
          </>
        )}
      </p>
      <div className={styles.chart}>
        <div className={styles.scale} aria-hidden="true">
          <span>{top.toLocaleString("en")}</span>
          <span>{(top / 2).toLocaleString("en")}</span>
          <span>0</span>
        </div>
        <div
          className={styles.columns}
          tabIndex={0}
          role="group"
          aria-label={`Chart of ${unit}. Use the left and right arrow keys to read it.`}
          onKeyDown={onKeyDown}
          onBlur={() => setActive(null)}
          onPointerLeave={() => setActive(null)}
        >
          {columns.map((column, index) => (
            <div key={column.label} data-active={index === active || undefined} onPointerEnter={() => setActive(index)}>
              <div style={{ height: `${(column.amount / top) * 100}%` }} />
            </div>
          ))}
        </div>
        <div className={styles.dates} aria-hidden="true">
          <span>{columns[0]?.label}</span>
          {columns.length > 1 && <span>{columns.at(-1)?.label}</span>}
        </div>
      </div>
      <details className={styles.table}>
        <summary>Show as a table</summary>
        <table>
          <tbody>
            {columns.toReversed().map((column) => (
              <tr key={column.label}>
                <th scope="row">{column.label}</th>
                <td>{column.amount.toLocaleString("en")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}

/** The next even round number, so that half of it is a whole number too: 4, 10, 20, 40, 100… */
function roundUp(value: number): number {
  for (let size = 1; ; size *= 10) {
    for (const step of [2, 4, 10]) if (value <= step * size) return step * size;
  }
}
