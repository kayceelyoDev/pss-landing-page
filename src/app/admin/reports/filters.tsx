"use client";

import { useRouter } from "next/navigation";
import { useTransition, type FormEvent } from "react";
import { writeAddress, type ReportAddress } from "@/lib/report-address";
import styles from "../admin.module.css";
import { BusyLine } from "../busy";
import { mayLeave } from "../unsaved";

type Group = { name: "platform" | "version" | "sort"; label: string; /** The choice that means all */ empty?: string; options: [string, string][] };

/** Search and choices. A choice works at once, the search after Enter or the button. */
export function Filters({ here, groups }: { here: ReportAddress; groups: Group[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();

  function show(form: HTMLFormElement) {
    if (!mayLeave()) return form.reset();
    const chosen = Object.fromEntries(new FormData(form)) as Partial<ReportAddress>;
    start(() => router.push(writeAddress({ ...here, ...chosen, page: undefined, status: here.status }), { scroll: false }));
  }

  return (
    <form
      className={styles.filters}
      role="search"
      aria-busy={pending}
      onSubmit={(event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        show(event.currentTarget);
      }}
    >
      <input type="search" name="q" defaultValue={here.q} aria-label="Search the reports" placeholder="Search words or number" />
      <button type="submit" className={styles.strong}>
        {pending ? "Searching…" : "Search"}
      </button>
      {groups.map(({ name, label, empty, options }) => (
        <select key={name} name={name} defaultValue={here[name] ?? ""} aria-label={label} onChange={(event) => event.target.form && show(event.target.form)}>
          {empty && <option value="">{empty}</option>}
          {options.map(([value, text]) => (
            <option key={value} value={value}>
              {text}
            </option>
          ))}
        </select>
      ))}
      <BusyLine on={pending} />
    </form>
  );
}
