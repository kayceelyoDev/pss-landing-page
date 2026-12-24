"use client";

import Image from "next/image";
import { useState } from "react";
import poster from "@/images/film.jpg";
import { useOnline } from "@/lib/use-online";
import { PlayIcon } from "./icons";
import styles from "./film-player.module.css";

type State = "poster" | "loading" | "playing" | "failed";

/** Shows a picture first, so the film (18 MB) is only loaded by people who want to see it. */
export function FilmPlayer() {
  const [state, setState] = useState<State>("poster");
  const online = useOnline();

  if (state === "loading" || state === "playing") {
    return (
      <div className={styles.player}>
        <video
          className={styles.film}
          src="/episode-1.mp4"
          controls
          autoPlay
          playsInline
          // Only when it appears: a new function on every drawing would take the focus again and again.
          ref={focusFirst}
          aria-label="Episode 1: Docking at Cebu"
          onWaiting={() => setState("loading")}
          onCanPlay={() => setState("playing")}
          onPlaying={() => setState("playing")}
          onError={() => setState("failed")}
        />
        <p role="status" className={`glass ${styles.loading}`} data-shown={state === "loading"}>
          {state === "loading" && (online ? "Loading the film…" : "You are offline. The film goes on when you are back.")}
        </p>
      </div>
    );
  }

  return (
    <button type="button" className={styles.poster} autoFocus={state === "failed"} onClick={() => setState("loading")}>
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
        {state === "failed" ? "The film did not load. Press to try again." : "Play Episode 1: Docking at Cebu"}
      </span>
    </button>
  );
}

function focusFirst(video: HTMLVideoElement | null): void {
  video?.focus();
}
