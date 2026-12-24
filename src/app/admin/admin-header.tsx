import Link from "next/link";
import { logOut } from "./actions";
import styles from "./admin.module.css";
import { MyBrowser } from "./my-browser";

const pages = [
  { id: "reports", href: "/admin", label: "Bug reports" },
  { id: "numbers", href: "/admin/numbers", label: "Numbers" },
];

export function AdminHeader({ here }: { here: "reports" | "numbers" }) {
  return (
    <header className={styles.header}>
      <nav aria-label="Admin">
        {pages.map(({ id, href, label }) => (
          <Link key={id} href={href} aria-current={id === here ? "page" : undefined}>
            {label}
          </Link>
        ))}
      </nav>
      <Link href="/">Website</Link>
      <form action={logOut}>
        <button type="submit">Log out</button>
      </form>
      <MyBrowser />
    </header>
  );
}
