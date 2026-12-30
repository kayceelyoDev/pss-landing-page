"use client";

import Link from "@/components/link";
import { Problem } from "@/components/problem";

export default function AdminError({ error, retry }: { error: unknown; retry: () => void }) {
  const code = error instanceof Error && "digest" in error ? String(error.digest) : "";
  return (
    <Problem
      title="This admin page did not load"
      retry={retry}
      links={
        <>
          <Link href="/admin">Overview</Link>
          <Link href="/">View website</Link>
        </>
      }
    >
      <p>
        Most of the time the database did not answer. Wait a minute, then try again. On your PC, make sure the website is not running twice.
        Online, check the database in Vercel.
      </p>
      {code && <p>In the Vercel logs you find this problem under the number {code}.</p>}
    </Problem>
  );
}
