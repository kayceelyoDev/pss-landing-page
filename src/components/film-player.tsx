"use client";

import Image from "next/image";
import { useState } from "react";
import poster from "@/images/film.jpg";
import { PlayIcon } from "./icons";
import styles from "./film-player.module.css";

/** Shows a picture first, so the film (18 MB) is only loaded by people who want to see it. */
export function FilmPlayer() {
  const [playing, setPlaying] = useState(false);

  if (playing) {
    return (
      <video
        className={styles.film}
        src="/episode-1.mp4"
        controls
        autoPlay
        playsInline
        ref={(video) => video?.focus()}
        aria-label="Episode 1: Docking at Cebu"
      />
    );
  }

  return (
    <button type="button" className={styles.poster} onClick={() => setPlaying(true)}>
      <Image
        src={poster}
        alt="A blue ferry passing under the Cebu-Cordova bridge"
        fill
        quality={85}
        sizes="(max-width: 760px) 200vw, 1320px"
        placeholder="blur"
      />
      <span className={`glass ${styles.label}`}>
        <PlayIcon />
        Play Episode 1: Docking at Cebu
      </span>
    </button>
  );
}
