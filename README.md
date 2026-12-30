# PSS website

> **This branch is the old address, philippineshipsim.vercel.app.** The website moved to https://philippineshipsim.site on
> 2026-12-30 (branch `cloudflare`). Vercel now only hands out `moved/index.html`, which sends people to the same page there, and
> passes on what games up to 1.1.5 send to `/api/game` and `/api/reports`: see `vercel.json`. Keep the project online as long as
> such games are played. Do not merge the branch `cloudflare` into this one. All below describes the website as it was.

The website for Philippines Ship Simulator: a home page, a Download page for Windows and Android, a Versions page,
a Report a bug page, a Donate page, and a private admin with the reports, the numbers and the settings.
Next.js and TypeScript. It is separate from the game project, so Godot never imports these files.

## Run it on your PC

```powershell
npm install
npm run dev
```

Then open http://localhost:3000.

| Command | What it does |
|---|---|
| `npm run dev` | Runs the site while you change it |
| `npm run build` | Builds the finished site and checks the types |
| `npm test` | Tests the releases, bug reports, numbers, notifications, donations, settings and login |

## Put out a new version of the game

The game files live on GitHub Releases. The website reads them, so you never edit code for a new version.
As soon as a release has an APK, the site offers it and every "Android comes on ..." text changes by itself. Until then it shows
the day in `src/content/android.ts`, or "soon" when that day has passed.

**Easiest:** open Claude in the game project and say "Publish version 0.5". By hand:

1. On GitHub, open the releases repository, then **Releases**, then **Draft a new release**.
2. Make a tag such as `v0.5`. The site shows it as "Version 0.5".
3. Write what changed, using these headings. Leave out a heading you do not need.

   ```markdown
   ## New
   - Night market at Tagbilaran

   ## Better
   - Ropes tighten more smoothly

   ## Fixed
   - The anchor no longer slips in Cebu
   ```

4. Drop in the files. The ending decides the button: `.apk` is Android, `.zip` is Windows. Each file must be under 2 GB.
5. Tick **Set as a pre-release** if it is a test build. The site then says "Test build".
6. Press **Publish release**.

The site checks GitHub again after 5 minutes. The first visitor after that starts the update, and the next one sees it.
Drafts are never shown. Other headings, such as "Known problems", stay on GitHub only.

The newest version is the one published last. If GitHub is down, visitors keep seeing the last good page.

## The admin

Open `/admin` on a computer or a phone. It has seven pages:

| Page | What you see there |
|---|---|
| Overview | Today's players and visitors, the latest reports, and what still needs to be done |
| Bug reports | Every report, with search, status and priority. Tick several to change or delete them together, or save the list as a file for Excel. |
| Donations | The receipts that players send after a donation, with a button to write them an email |
| Numbers | How many people download and play |
| Versions | How many players already have the newest version, and every version with its files, downloads, automatic updates, players and open bugs |
| Notifications | New bug reports, donation receipts, new versions, round numbers of players, and logins |
| Settings | A notice on the website, bug reports on or off, counting visits on or off, your donation page, which notifications you want, and a check of the system |

An open admin page updates by itself: it looks for something new every 10 seconds and shows it without a refresh. It stops
while the tab is in the background, and after 30 minutes without a touch of the mouse or keyboard, because the free
database has only so many hours a month. It goes on as soon as you come back.

Notifications are only in the admin. Nothing is sent to your phone or email.

Every change tells you whether it worked, beside the button or at the bottom of the screen. When you are logged out in
the middle of something, log in on a new tab and press the button again. A page asks before you leave it with changes
that are not saved.

## Take donations

Open **Settings** on the admin page and go to **Donations**.

1. In GCash or Maya, open your QR code and save it as a picture. Cut off what is around it, so the code is large.
2. Choose the picture, write the name as the app shows it, and press **Save donations**. Everyone can see both.
3. Scan the code on `/donate` with another phone, to be sure that it is yours and that it works.

The Donate page and its links in the menu, on the home page, on the Download page and in the download window appear
with the first QR code. They go away when you turn off **Accept donations**. The website never handles money: players
pay in their own app, so you see the money only in GCash or Maya.

**Receipts.** Under the QR codes a player can send a picture of the receipt, with an email address and a message if they want.
You find it in the admin under **Donations**. **Write an email** opens your own email program with a short thank-you that
you can change. **Mark as done** when you have answered: 30 days later the receipt is deleted by itself, as the terms promise.
A picture can be made up, so look in your app to be sure that the money arrived. The limit is 10 receipts an hour from one
internet address and 100 a day in all.

**Check the sounds first.** The ship sounds and voices were made on the free ElevenLabs plan, which does not allow
commercial use. It is not clear if donations count as that. Ask ElevenLabs, or make the sounds again on a paid plan.

## Read the bug reports

Players write on `/report`, and you read it on the page Bug reports.

- **Password:** on your PC it is in the file `.env.local`. You can change it to any password of at least 12 letters.
  A new password logs out every device. Without a password, the admin page stays closed.
- **Status:** a report starts as New. Set it to Working on it, Fixed or Not a bug. Your note is private.
- **Where reports are kept:** on your PC in the folder `.data`, online in the Neon database. The two are separate.
  Only one program can use `.data` at a time. If the website runs twice on your PC, reports work only in the first one.
- **Limits against spam:** 20 reports an hour from one internet address, 200 a day in all, and 10 wrong passwords an hour.
  They are at the top of `src/lib/limits.ts`.

A report that a player did not send yet is kept in their own browser for seven days, without the email address and the
screenshot. It is gone as soon as the report is sent.

## See how many people download and play

Open **Numbers** on the admin page.

| Number | What it means |
|---|---|
| Games opened for the first time | The real downloads: the game was downloaded, installed and started. The game itself tells this. |
| Download clicks | Somebody agreed to the terms and started a download, once a day for each person and file |
| GitHub downloads | GitHub's own count of the files it handed out. GitHub does not say if stopped downloads are left out. |
| Website visitors | Each person counts once a day. Phones that share one internet address and look the same count as one. |
| Players | How many games were opened that day, each one once |
| Who has the newest version (on **Versions**) | Of the players of each day, how many were on the newest version. New players who downloaded it are in it too. |
| Automatic updates (on **Versions**) | GitHub's count of the small update file, which only the game fetches. A second try counts again. |

**Connect the game.** Until you do this, the game sends nothing.

1. `WEBSITE` in `scripts/net/play_count.gd` of both games holds the address of this site. Change it there when you change the address in Vercel.
   Games that people already have keep using the old address, so decide on the address before the first release.
2. For every new version, the number in the game is the same as the GitHub tag. `tools/make_release.py` in the PC project takes care of it.

Games that are already on somebody's phone or PC from before this do not count. Playing from Godot does not count either,
but your own exported game does.

**What is stored:** only totals for each day. There are no cookies, names or internet addresses. Players can turn off the
game's part in its settings, under "Count me as a player".

**If the free database runs out of hours:** Neon's free plan has a monthly limit, and every visit wakes the database up.
A site with visitors all day long can reach it, and then bug reports fail too. Turn off **Count visits**
on the Settings page to stop counting website visits only; the game and the bug reports go on. If the database is already
out of hours, that page cannot save. Then set `COUNT_VISITS` to `off` in Vercel.

## Put the site online

1. Make a **public** GitHub repository for the game files, for example `pss-releases`. It can be empty apart from a readme.
2. Put this folder in its own GitHub repository.
3. On Vercel, choose **Add New Project** and pick that repository. The standard settings are right.
4. Under **Environment Variables**, add `GITHUB_RELEASES_REPO` with the name of the first repository, such as `yourname/pss-releases`.
5. In the same place, add `ADMIN_PASSWORD` with a new password of at least 12 letters. Do not reuse the one from your PC.
6. Press **Deploy**.
7. In the Vercel project, open **Storage** and add a free **Neon** database. Vercel fills in `DATABASE_URL` by itself.
   The website makes its own tables.
8. Deploy again. Do this after every change to a setting.

Until step 4 is done, the site shows the versions in `src/content/releases.ts` and says "coming soon".
Until step 7 is done, the Report a bug page says that reports are not open yet.

## Before the first public release

- Build the updater first (`docs/specs/updater-plan.md` in the PC project), or players download the whole game again for the next version.
- Keep the line "made with elevenlabs.io" in the footer, and put it in the game's credits too. The free ElevenLabs plan asks for it, and does not allow earning money with the game.

## What moves

The scenes play short silent loops from the game over the same still pictures. They download only when they come on
the screen. If a visitor asks their system for less motion, or has data saving on, the still pictures stay.
Everyone can also stop the movement with the button at the bottom of the page.

## Where things are

| Path | What |
|---|---|
| `src/content/scenes.ts` | The words and readings of the four night scenes |
| `src/content/ships.ts` | The ships. One with `since` shows from that version on. |
| `src/content/faq.tsx` | The questions and answers on the home page |
| `src/content/contact.ts` | The address of the TikTok page, for the answer about Discord |
| `src/content/android.ts` | The day the Android version is planned for |
| `src/content/install.ts` | What the game needs and how to install it |
| `src/content/specs.ts` | What a PC and a phone need for each graphics setting. Change it when the settings in the game change. |
| `src/app/(site)/terms/page.tsx` | The terms and conditions, with the privacy part. Change the date in it when you change the words. |
| `src/content/godot-license.ts` | The license of the game engine, shown at the end of the terms |
| `src/content/releases.ts` | Versions shown before GitHub is connected |
| `src/images/` | Pictures from the game |
| `src/fonts/` | Hanken Grotesk, the same font as the game (SIL Open Font License) |
| `public/episode-1.mp4` | The film |
| `public/scenes/` | The silent moving pictures behind the scenes, one size for computers and one for phones |
| `scripts/make-loops.py` | Makes those moving pictures again from the film clips in the game project |
| `src/lib/` | Reading GitHub Releases, saving bug reports, notifications, donations, settings, the admin login |
| `src/app/admin/` | The private admin, one folder for each page |
| `src/app/api/game/` | Where the game tells that it was opened |
| `src/components/download-window.tsx` | The window that opens when somebody presses a download button. The file downloads only after the box about the terms is ticked |
| `src/components/`, `src/app/` | The parts and the pages |
