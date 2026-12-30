"use client";

import Link from "@/components/link";
import { HeaderBar } from "@/components/header-bar";
import { Problem } from "@/components/problem";

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <>
      <HeaderBar donate={false} plain />
      <Problem
        title="This page did not load"
        retry={retry}
        links={
          <>
            <Link href="/">Go to the home page</Link>
            <Link href="/report">Report a bug</Link>
          </>
        }
      >
        <p>The website could not get everything it needs for this page. Wait a minute, then try again.</p>
      </Problem>
    </>
  );
}
