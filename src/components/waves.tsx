import styles from "./waves.module.css";

/** The sea at the end of the last scene, washing over into the light part of the page. */
export function Waves() {
  return (
    <div className={styles.waves} aria-hidden="true">
      <div />
      <div />
      <div />
    </div>
  );
}
