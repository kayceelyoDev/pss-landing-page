import type { Question } from "@/content/faq";
import styles from "./faq-list.module.css";

/** Questions that open when they are pressed. They work without JavaScript, and the search of the browser finds the answers. */
export function FaqList({ questions }: { questions: Question[] }) {
  return (
    <div className={styles.list}>
      {questions.map(({ ask, answer }, i) => (
        <details key={ask} open={i === 0}>
          <summary>{ask}</summary>
          {answer}
        </details>
      ))}
    </div>
  );
}
