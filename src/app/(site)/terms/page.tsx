import type { Metadata } from "next";
import Link from "@/components/link";
import type { ReactNode } from "react";
import { SiteHeader } from "@/components/site-header";
import { godotLicense } from "@/content/godot-license";
import { formatDate } from "@/lib/parse-release";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Terms and conditions",
  description: "The rules for downloading and playing Philippines Ship Simulator, and what happens with your data.",
};

/** Change this date whenever the words below change. */
const UPDATED = "2026-12-30";

type Section = { id: string; title: string; words: ReactNode };

export default function TermsPage() {
  return (
    <>
      <div className={styles.top}>
        <SiteHeader plain />
        <div className={`wrap ${styles.topWords}`}>
          <h1>Terms and conditions</h1>
          <p>In force from {formatDate(UPDATED)}</p>
        </div>
      </div>

      <main id="main" className={`wrap ${styles.main}`}>
        <nav aria-label="On this page" className={styles.contents}>
          <h2>On this page</h2>
          <ol>
            {sections.map(({ id, title }) => (
              <li key={id}>
                <a href={`#${id}`}>{title}</a>
              </li>
            ))}
          </ol>
        </nav>

        <div className={styles.words}>
          <section className={styles.short} aria-labelledby="short">
            <h2 id="short">The short version</h2>
            <ul>
              <li>The game is free to play. Do not sell it or say that you made it.</li>
              <li>It is a game in early access. It can have bugs, and you play it at your own risk.</li>
              <li>Never use its map or charts to steer a real boat.</li>
              <li>If you are under 18, ask a parent or guardian first.</li>
              <li>
                Very little is collected about you, and the <a href="#privacy">privacy part</a> says what.
              </li>
            </ul>
            <p>This list only helps you read. The full terms are the numbered parts.</p>
          </section>

          {sections.map(({ id, title, words }, i) => (
            <section key={id} id={id}>
              <h2>
                {i + 1}. {title}
              </h2>
              {words}
            </section>
          ))}
        </div>
      </main>
    </>
  );
}

const sections: Section[] = [
  {
    id: "agreement",
    title: "The agreement",
    words: (
      <>
        <p>
          These terms are between you and the maker of Philippines Ship Simulator, who works under the name kayceelyodev. In
          these terms, “I” and “me” mean that maker. “The game” means Philippines Ship Simulator, with its updates.
        </p>
        <p>
          Before a download from this website starts, you tick a box to say that you have read these terms and agree to them.
          Also by installing or playing the game, you agree to these terms. If you do not agree, do not download or
          play it, and delete any copy that you have. You can read this website without agreeing to anything.
        </p>
        <p>
          If you are under 18, or not yet an adult where you live, a parent or guardian must read these terms and agree to
          them for you before you download the game.
        </p>
      </>
    ),
  },
  {
    id: "allowed",
    title: "What you may do",
    words: (
      <>
        <p>The game is free. As long as you follow these terms, you may:</p>
        <ul>
          <li>install it and play it on your own devices, for yourself and not to earn money</li>
          <li>keep a backup copy</li>
          <li>send other people the link to this website</li>
          <li>
            make and share screenshots, videos and streams of your play. Please name the game, and also name elevenlabs.io if
            its voices or ship sounds can be heard
          </li>
        </ul>
        <p>
          Do you want to earn money with a video or stream, for example with ads? Ask me first. The radio voices and many
          sounds were made with the free plan of ElevenLabs, which does not allow commercial use.
        </p>
        <p>The game is not sold to you. You get permission to use it, and this permission is only for you.</p>
      </>
    ),
  },
  {
    id: "not-allowed",
    title: "What you may not do",
    words: (
      <>
        <p>Without my written permission, you may not:</p>
        <ul>
          <li>sell or rent the game, or ask money for a download of it</li>
          <li>put its files on another website or app store</li>
          <li>say that you made it, or remove the names and credits in it</li>
          <li>share a changed copy of it</li>
          <li>take out its models, sounds, pictures or code and use them somewhere else</li>
        </ul>
        <p>
          You may also not use the game, its name or this website to break the law, cheat people or spread harmful software,
          and you may not attack or overload this website.
        </p>
        <p>
          These rules do not take away anything that the law allows you to do without permission. They also do not cover the
          parts that other people made, which have <a href="#credits">their own licenses</a>.
        </p>
      </>
    ),
  },
  {
    id: "ownership",
    title: "Who owns the game",
    words: (
      <>
        <p>
          The game, its name, and the ships, places, code and pictures made for it belong to me. The parts that other people
          made belong to them.
        </p>
        <p>
          The ships and shipping companies in the game are made up. The game is not made, checked or approved by any real
          shipping company, port or government office.
        </p>
      </>
    ),
  },
  {
    id: "safety",
    title: "Not for real sailing",
    words: (
      <>
        <p>
          The game is only for fun. Its map, charts, depths, buoys, weather and ship handling are simplified, and parts of
          them are wrong or made up. <strong>Never use them for real navigation, for planning a real trip, or as training
          for work on a ship.</strong>
        </p>
        <p>
          The game shows moving water, lightning and other flashes of light. If you feel sick or dizzy, stop playing. If
          flashing light has ever given you a seizure, ask a doctor before you play.
        </p>
      </>
    ),
  },
  {
    id: "updates",
    title: "Updates and changes to the game",
    words: (
      <>
        <p>
          When the game opens, it looks on GitHub for a newer version. It downloads small updates by itself and
          uses them the next time you start the game. You can turn this off in the settings of the game, under “Update
          automatically”. These terms also cover the updates.
        </p>
        <p>
          I may change the game, stop working on it, or take it or this website offline at any time. I do not promise new
          versions or help with problems.
        </p>
      </>
    ),
  },
  {
    id: "no-guarantee",
    title: "No guarantee",
    words: (
      <>
        <p>
          The game is free and still in early access. You get it as it is. As far as the law allows, I give no guarantee that
          it works on your device, that it has no bugs, that it is always available, or that your saved games keep working
          after an update.
        </p>
        <p>Download it only from this website. Copies from other places may be changed.</p>
      </>
    ),
  },
  {
    id: "responsibility",
    title: "My responsibility",
    words: (
      <>
        <p>
          As far as the law allows, I am not responsible for loss or damage that comes from downloading or playing the game,
          or from not being able to. This includes lost saved games, lost files, problems with your device and lost income.
          Keep your own backup of files that matter to you.
        </p>
        <p>
          This does not limit my responsibility for fraud, for harm done on purpose, for gross negligence, or for anything
          else where the law does not let me limit it. You also keep every consumer right that the law does not let you give
          up.
        </p>
      </>
    ),
  },
  {
    id: "donations",
    title: "Donations",
    words: (
      <>
        <p>
          You never have to pay for the game. When donations are open, a donation is a free gift to help the development. It
          buys nothing: everyone gets the same game, and it does not give you a say in what is made or when. This is not a
          charity, so do not count on a tax deduction.
        </p>
        <p>
          A donation is normally not given back, unless the law says that it must be. If you sent one by mistake,{" "}
          <Link href="/report">write to me</Link> as soon as you can. If you are under 18, ask a parent or guardian before you
          donate.
        </p>
        <p>
          After a donation you can send me your receipt, but you do not have to. I never ask for your MPIN, a password or a
          one-time code.
        </p>
      </>
    ),
  },
  {
    id: "reports",
    title: "Bug reports",
    words: (
      <p>
        When you send a bug report, I may use your words and your picture for free to find and repair problems and to make the
        game better. Send only what you are allowed to share. Do not send passwords, or names, pictures or other private things
        of other people.
      </p>
    ),
  },
  {
    id: "privacy",
    title: "Privacy",
    words: (
      <>
        <p>
          I am responsible for the data described here, and I follow the Data Privacy Act of 2012 of the Philippines (Republic
          Act 10173). You do not need an account, there are no ads, and your data is never sold.
        </p>

        <h3>When you visit this website</h3>
        <p>
          The website counts visits. It saves how many visitors came on a day, from which country and which website, with what
          kind of device, which pages they opened, and which downloads they started. These are only totals. To count
          each visitor once, it turns your internet address and browser type into scrambled codes. The address itself is not
          saved with the counts, and the codes are normally deleted within a few days.
        </p>
        <p>
          Visitors get no cookies. Your own browser remembers your choice about moving pictures, and an unsent bug report for 7
          days, without your email and picture.
        </p>

        <h3>When you send a bug report</h3>
        <p>
          I get what you write in the form: the problem, your game version, ship and device, and your picture and email address
          if you add them. I use this only to repair the game and to ask you about the bug, because I have a fair reason to do
          so and you chose to send it. The email address is always your choice. Only I read the reports. I keep a report for as
          long as it helps me repair the game, and then I delete it. To stop floods of reports, a scrambled code of your
          internet address is normally kept for about a day.
        </p>

        <h3>When you send a donation receipt</h3>
        <p>
          You never have to send one. If you do, I get the picture, and your message and email address if you add them. A receipt
          can show your name, your phone number, the amount and the date, so cover what you do not want to share. I use this only
          to know who helped and to write back to you, because you chose to send it. Only I can see it. When I have answered or
          looked at a receipt, I mark it as done, and it is normally deleted 30 days later. You can ask me to delete it sooner. To
          stop floods of receipts, a scrambled code of your internet address is normally kept for about a day.
        </p>

        <h3>When you play</h3>
        <p>
          Once a day, the game tells this website that it was opened: its version, Windows or Android, and whether it is the
          first time. It sends no name and nothing about your play. A scrambled code of your internet address is normally kept
          for about a day, so that nobody can send false numbers. You can turn this off in the settings of the game, under
          “Count me as a player”. Your saved games stay on your device.
        </p>
        <p>
          If the Android game closed by itself, it asks the next time whether you want to send a report. It shows you the whole
          report first: where it stopped, your last voyage, the game version, and the model, Android version, memory and
          graphics chip of your phone. It is sent only if you press “Send report”, and it is then kept like a bug report.
        </p>

        <h3>Who else handles data</h3>
        <p>
          <a href="https://vercel.com/legal/privacy-policy">Vercel</a> runs this website,{" "}
          <a href="https://neon.com/privacy-policy">Neon</a> stores the counts, reports and receipts, and{" "}
          <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub</a> holds
          the game files and updates. Like every internet service, they see your internet address when your device connects to
          them. They may handle data outside the Philippines, under their own privacy rules. I give data to nobody else, unless
          the law orders me to.
        </p>

        <h3>Your rights</h3>
        <p>
          You can ask what data I have about you, get a copy of it, have it corrected or deleted, or object to its use. Send
          this with the <Link href="/report">bug report form</Link>: start with the word “Privacy”, give the number of your
          report if you have one, and add your email address so that I can answer. If you are not happy with the answer, you can
          complain to the <a href="https://privacy.gov.ph">National Privacy Commission</a> of the Philippines, or to the
          privacy office where you live.
        </p>
        <p>If you are under 18, ask a parent or guardian before you send a report or a receipt, and leave the email field empty.</p>
      </>
    ),
  },
  {
    id: "ending",
    title: "When the permission ends",
    words: (
      <p>
        You can stop at any time by deleting the game. If you seriously break these terms, your permission to use the game ends,
        and you must delete your copies. The parts about ownership, no guarantee, my responsibility and the law still count
        after that.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to these terms",
    words: (
      <p>
        I may change these terms, for example when the game or the law changes. The new terms and their date will be on this page.
        They count for what you download or update after that date, and not for what happened before it. If you do not agree with
        the new terms, do not download the new version and turn off automatic updates.
      </p>
    ),
  },
  {
    id: "law",
    title: "The law",
    words: (
      <>
        <p>
          The law of the Philippines applies to these terms, and the courts of the Philippines decide about disagreements. If you
          live in another country, you keep the protection and the courts that the law there gives you as a consumer. Please{" "}
          <Link href="/report">write to me</Link> first, so that we can try to solve the problem together.
        </p>
        <p>If a court decides that one part of these terms is not valid, the other parts still count.</p>
      </>
    ),
  },
  {
    id: "credits",
    title: "Parts made by others",
    words: (
      <>
        <p>These parts have their own licenses. If a license says something else than these terms, the license counts for that part.</p>
        <ul>
          <li>
            Map data: © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, available under the{" "}
            <a href="https://opendatacommons.org/licenses/odbl/1-0/">Open Database License</a>.
          </li>
          <li>
            Land heights: produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018
            provided under COPERNICUS by the European Union and ESA; all rights reserved.
          </li>
          <li>
            Coastline: made with data from <a href="https://gadm.org">GADM</a>, for non-commercial use.
          </li>
          <li>
            Radio voices and many ship sounds: made with <a href="https://elevenlabs.io">elevenlabs.io</a>, for non-commercial
            use.
          </li>
          <li>
            Letters: Hanken Grotesk, © 2021 The Hanken Grotesk Project Authors, under the{" "}
            <a href="https://openfontlicense.org">SIL Open Font License 1.1</a>.
          </li>
          <li>
            Music and other sounds by people on OpenGameArt, Freesound and Kenney, who gave them away under{" "}
            <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a>. Thank you.
          </li>
          <li>
            Game engine: <a href="https://godotengine.org/license">Godot Engine</a>. The engine itself contains{" "}
            <a href="https://github.com/godotengine/godot/blob/master/COPYRIGHT.txt">parts by other people</a>.
          </li>
        </ul>
        <details className={styles.license}>
          <summary>Read the license of Godot Engine</summary>
          {godotLicense.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </details>
      </>
    ),
  },
  {
    id: "contact",
    title: "Contact",
    words: (
      <p>
        For questions about these terms or your data, use the <Link href="/report">bug report form</Link> and add your email
        address, or I cannot answer.
      </p>
    ),
  },
];
