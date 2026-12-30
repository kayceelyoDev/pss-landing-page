import Link from "@/components/link";
import type { ReactNode } from "react";
import { androidComes } from "./android";
import { tiktok } from "./contact";

export type Question = { ask: string; answer: ReactNode };

type Now = { /** The newest version has an APK */ android: boolean; /** Donations are open */ donations: boolean };

/** The questions on the home page. Some answers change by themselves when the Android version is out. */
export function questions({ android, donations }: Now): Question[] {
  const list: (Question | false)[] = [
    {
      ask: "When does the mobile version come out?",
      answer: android ? (
        <p>
          It is out. <Link href="/download">Download it for Android</Link>.
        </p>
      ) : (
        <p>The Android version comes {androidComes()}. You can download it on this website, not in the Play Store.</p>
      ),
    },
    {
      ask: "Can my phone run it?",
      answer: (
        <p>
          You need Android 7 or newer, on a 32-bit or 64-bit phone or tablet, and 4 GB of memory or more. The game picks the
          graphics setting that suits it.{" "}
          <Link href="/download#phone-specs">Look for your phone or its chip in the list</Link>.
        </p>
      ),
    },
    {
      ask: "Is my phone 32-bit or 64-bit?",
      answer: (
        <p>
          You do not need to know. One file is for both, and your phone picks the right part by itself. Versions before 1.1.2 were
          only for 64-bit. If your phone said that the app was not installed, try again with the newest version.
        </p>
      ),
    },
    {
      ask: "Is there a version for iPhone or iPad?",
      answer: <p>No. The game is for Windows and Android.</p>,
    },
    {
      ask: "How do I install the game?",
      answer: (
        <p>
          On a PC you unzip the file and open PSS.exe. On Android you open the APK file and allow your browser to install apps.{" "}
          <Link href="/download#install">Read every step</Link>.
        </p>
      ),
    },
    {
      ask: "Is it really free?",
      answer: <p>Yes. There is nothing to buy in the game, and there are no ads.</p>,
    },
    {
      ask: "How do I get a new version?",
      answer: (
        <p>
          The game looks for one when it starts. It downloads a small update by itself and uses it the next time you open the
          game. For a big update, the main menu takes you to the download page.
        </p>
      ),
    },
    {
      ask: "Do I keep my saved games?",
      answer: (
        <p>
          Yes, an update keeps them. On Android, do not remove the game before you install a new version, because that deletes
          them. The PC and the phone each have their own saved games.
        </p>
      ),
    },
    {
      ask: "Can I play without internet?",
      answer: <p>Yes. You only need internet to download the game and its updates.</p>,
    },
    {
      ask: "Is there a Discord channel?",
      answer: (
        <p>
          No, there is no Discord. To ask or suggest something, write a comment under my posts on{" "}
          {tiktok ? <a href={tiktok}>TikTok</a> : "TikTok"}. For a bug, use the form on this website.
        </p>
      ),
    },
    {
      ask: "How do I report a bug?",
      answer: (
        <p>
          Fill in the <Link href="/report">bug report form</Link>. Say what went wrong and what you did just before, and add a
          screenshot if you can. You do not need an account.
        </p>
      ),
    },
    donations && {
      ask: "How can I help the game?",
      answer: (
        <p>
          Report bugs and tell your friends. If you want to give something, <Link href="/donate">you can donate</Link> with GCash
          or Maya.
        </p>
      ),
    },
  ];
  return list.filter((question) => question !== false);
}
