"use client";

import { Problem } from "@/components/problem";
import "./globals.css";

/** Only when the frame around all pages fails. It has to bring its own page. */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <body>
        <title>Something went wrong | Philippines Ship Simulator</title>
        <Problem title="The website did not load" retry={retry} links={<a href="/">Go to the home page</a>}>
          <p>Something went wrong on the website, not on your device. Wait a minute, then try again.</p>
        </Problem>
      </body>
    </html>
  );
}
