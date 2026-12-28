import Image from "next/image";
import type { Ship } from "@/content/ships";
import styles from "./ship-list.module.css";

export function ShipList({ ships }: { ships: Ship[] }) {
  return (
    <ul className={styles.list}>
      {ships.map((ship) => (
        <li key={ship.name}>
          <div className={styles.picture}>
            <div className={styles.ship}>
              <Image src={ship.image} alt={`${ship.name}, seen from the side`} sizes="(max-width: 760px) 100vw, 420px" />
            </div>
          </div>
          <h3>{ship.name}</h3>
          <p>
            {ship.kind}
            <br />
            {ship.metres} m, {ship.knots} knots, {ship.passengers.toLocaleString("en")} passengers
          </p>
        </li>
      ))}
    </ul>
  );
}
