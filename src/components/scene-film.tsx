"use client";

import { useEffect, useRef, useState } from "react";
import { useMotion } from "@/lib/use-motion";
import styles from "./scene-film.module.css";

/**
 * A silent loop from the game over its still picture. It starts on that same picture, so nothing jumps.
 * It is only downloaded when its scene comes on screen, and pauses when that leaves.
 * The files are made by scripts/make-loops.py.
 */
export function SceneFilm({ name, className = "" }: { name: string; className?: string }) {
  const moving = useMotion();
  const video = useRef<HTMLVideoElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const element = video.current;
    if (!element || !moving) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) {
          element.pause();
          return;
        }
        if (!element.src) {
          element.src = `/scenes/${name}-${matchMedia("(max-width: 760px)").matches ? "phone" : "wide"}.mp4`;
        }
        // Browsers may refuse, for example in a battery saver. The still picture then simply stays.
        element.play().catch(() => {});
      },
      { rootMargin: "-8% 0px" },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      element.pause();
    };
  }, [moving, name]);

  return (
    <video
      ref={video}
      className={`${styles.film} ${className}`}
      data-shown={shown}
      data-scene={name}
      onPlaying={() => setShown(true)}
      muted
      loop
      playsInline
      preload="none"
      tabIndex={-1}
      aria-hidden="true"
    />
  );
}
