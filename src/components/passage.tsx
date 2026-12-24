import Image from "next/image";
import ship from "@/images/ships/visayas-star-21.webp";
import styles from "./passage.module.css";

/** A small ferry that sails along the bottom of the screen as you scroll down the page. */
export function Passage() {
  return (
    <div className={styles.passage} aria-hidden="true">
      <Image src={ship} alt="" sizes="128px" loading="eager" />
      <div className={styles.wake} />
    </div>
  );
}
