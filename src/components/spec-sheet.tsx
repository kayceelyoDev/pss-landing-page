import type { ReactNode } from "react";
import type { SpecSheet } from "@/content/specs";
import styles from "./spec-sheet.module.css";

type Props = { id: string; title: string; intro: string; sheet: SpecSheet; /** How sure the numbers are */ children: ReactNode };

/** What a device needs for each graphics setting of the game. */
export function SpecSection({ id, title, intro, sheet, children }: Props) {
  return (
    <section id={id} className={styles.specs} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>{title}</h2>
      <p>{intro}</p>
      {/* The roles keep it a table for screen readers, because on a phone the style turns the rows into blocks. */}
      <table role="table">
        <thead role="rowgroup">
          <tr role="row">
            {["Setting", ...sheet.heads, "Speed"].map((head) => (
              <th key={head} role="columnheader" scope="col">
                {head}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {sheet.specs.map((spec) => (
            <tr key={spec.preset} role="row">
              <th role="rowheader" scope="row">
                <span className={styles.preset}>{spec.preset}</span> {spec.note}
                <span className={styles.looks}>{spec.looks}</span>
              </th>
              {[...spec.parts, spec.speed].map((words, i) => (
                <td key={i} role="cell" data-head={sheet.heads[i] ?? "Speed"}>
                  {words}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <div className={styles.under}>
        <div>
          <h3>For every setting</h3>
          <dl>
            {sheet.always.map(([what, need]) => (
              <div key={what}>
                <dt>{what}</dt>
                <dd>{need}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <h3>How sure is this?</h3>
          {children}
        </div>
      </div>
    </section>
  );
}
