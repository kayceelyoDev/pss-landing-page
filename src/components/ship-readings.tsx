"use client";

import { useEffect, useRef, useState } from "react";
import { useMotion } from "@/lib/use-motion";
import type { Readings } from "@/content/scenes";
import styles from "./ship-readings.module.css";

const RUN_MS = 1800;

/** The ship's time, wind and waves. When they come into view they run on from the scene before. */
export function ShipReadings({ from, to }: { from: Readings; to: Readings }) {
  const moving = useMotion();
  const list = useRef<HTMLDListElement>(null);
  const [now, setNow] = useState(to);

  useEffect(() => {
    const element = list.current;
    if (!element || !moving) return;
    let frame = 0;
    let started = false;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (!entry.isIntersecting) {
          // Still below the screen: get ready at the earlier values.
          if (!started && entry.boundingClientRect.top > 0) setNow(from);
          return;
        }
        observer.disconnect();
        if (started) return;
        started = true;
        const begin = performance.now();
        const step = (time: number) => {
          const t = Math.min(1, Math.max(0, (time - begin) / RUN_MS));
          setNow(t === 1 ? to : between(from, to, 1 - (1 - t) ** 3));
          if (t < 1) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
      },
      { threshold: 0.6 },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      setNow(to);
    };
  }, [moving, from, to]);

  return (
    <dl ref={list} className={`glass ${styles.readings}`}>
      <Reading label="Ship's time" values={[from, to, now].map((r) => clock(r.minutes))} />
      <Reading label="Wind" values={[from, to, now].map((r) => `${Math.round(r.knots)} knots`)} />
      <Reading label="Waves" values={[from, to, now].map((r) => `${r.metres.toFixed(1)} m`)} />
    </dl>
  );
}

/** The first and last value sit unseen in the same place, so the box does not change width while it runs. */
function Reading({ label, values: [first, last, now] }: { label: string; values: string[] }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>
        <span className={styles.keepWidth}>{first}</span>
        <span className={styles.keepWidth}>{last}</span>
        <span>{now}</span>
      </dd>
    </div>
  );
}

function between(from: Readings, to: Readings, t: number): Readings {
  // A clock only runs forward, so an earlier time means the next day.
  const minutes = to.minutes < from.minutes ? to.minutes + 24 * 60 : to.minutes;
  return {
    minutes: from.minutes + (minutes - from.minutes) * t,
    knots: from.knots + (to.knots - from.knots) * t,
    metres: from.metres + (to.metres - from.metres) * t,
  };
}

function clock(minutes: number): string {
  const whole = Math.floor(minutes) % (24 * 60);
  return `${String(Math.floor(whole / 60)).padStart(2, "0")}:${String(whole % 60).padStart(2, "0")}`;
}
