"use client";

import { useState } from "react";
import styles from "./safe-picture.module.css";

type Props = { src: string; alt: string; /** Shown in place of the picture when it cannot be loaded */ failed: string; /** Opens when the picture is pressed */ href?: string; className?: string };

/** A picture that says so when it does not load, and can be tried again. */
export function SafePicture({ src, alt, failed, href, className }: Props) {
  const [tries, setTries] = useState(0);
  const [broken, setBroken] = useState(false);

  if (broken) {
    return (
      <div className={styles.broken} role="alert">
        <p>{failed}</p>
        <button
          type="button"
          onClick={() => {
            setTries(tries + 1);
            setBroken(false);
          }}
        >
          Try again
        </button>
      </div>
    );
  }

  const picture = (
    <img
      // A new address makes the browser ask again.
      src={tries === 0 ? src : `${src}${src.includes("?") ? "&" : "?"}try=${tries}`}
      alt={alt}
      onError={() => setBroken(true)}
      // It can fail before React has started, and then onError is never called.
      ref={(image) => {
        if (image?.complete && image.naturalWidth === 0) setBroken(true);
      }}
    />
  );
  return href ? (
    <a href={href} target="_blank" className={className}>
      {picture}
    </a>
  ) : (
    picture
  );
}
