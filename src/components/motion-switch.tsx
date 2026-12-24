"use client";

import { useEffect } from "react";
import { getChoice, setMotion, useMotion } from "@/lib/use-motion";
import styles from "./site-footer.module.css";

/** Lets people stop everything that moves, and remembers it. */
export function MotionSwitch() {
  const moving = useMotion();

  // Only a choice is marked for the style sheet; without one it follows the system by itself.
  useEffect(() => {
    const picked = getChoice();
    if (picked) document.documentElement.dataset.motion = picked;
  }, [moving]);

  return (
    <button type="button" className={styles.motionSwitch} onClick={() => setMotion(!moving)}>
      {moving ? "Stop the moving pictures" : "Play the moving pictures"}
    </button>
  );
}
