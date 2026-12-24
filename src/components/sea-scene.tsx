import Image from "next/image";
import type { CSSProperties } from "react";
import type { Readings, Scene } from "@/content/scenes";
import { SceneFilm } from "./scene-film";
import { ShipReadings } from "./ship-readings";
import styles from "./sea-scene.module.css";

export function SeaScene({ scene, before }: { scene: Scene; before: Readings }) {
  const focus = { "--focus": scene.focus, "--phone-focus": scene.phoneFocus } as CSSProperties;
  return (
    <section className={styles.scene} data-side={scene.side} aria-labelledby={`${scene.id}-title`}>
      <div className={styles.picture} style={focus}>
        <Image src={scene.image} alt={scene.alt} fill quality={85} sizes="(max-width: 760px) 260vw, 140vw" placeholder="blur" />
        <SceneFilm name={scene.id} />
      </div>
      <div className={`wrap ${styles.inner}`}>
        <div className={styles.words}>
          <h2 id={`${scene.id}-title`}>{scene.title}</h2>
          <p>{scene.text}</p>
          <ShipReadings from={before} to={scene.readings} />
        </div>
      </div>
    </section>
  );
}
