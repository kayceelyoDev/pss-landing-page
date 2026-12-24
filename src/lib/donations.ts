import { createHash } from "node:crypto";
import { query } from "./database.ts";
import { STANDARD_WORDS, wayNames, type DonationCode, type Donations, type Way } from "./parse-donations.ts";
import { readStored, writeStored } from "./settings.ts";

export async function readDonations(): Promise<Donations> {
  const [stored, codes] = await Promise.all([
    readStored(),
    query<DonationCode>("select way, holder, mark from donation_codes where way = any($1::text[]) order by way", [wayNames]),
  ]);
  const { donationsOn, donationWords } = stored;
  return {
    on: typeof donationsOn === "boolean" ? donationsOn : true,
    words: typeof donationWords === "string" ? donationWords : STANDARD_WORDS,
    codes,
  };
}

export async function saveDonationPage(on: boolean, words: string): Promise<void> {
  await writeStored({ donationsOn: on, donationWords: words });
}

export async function saveCode(way: Way, holder: string, jpeg: Uint8Array): Promise<void> {
  const mark = createHash("sha256").update(jpeg).digest("hex").slice(0, 16);
  await query(
    `insert into donation_codes (way, holder, mark, jpeg) values ($1, $2, $3, decode($4, 'base64'))
    on conflict (way) do update set holder = excluded.holder, mark = excluded.mark, jpeg = excluded.jpeg`,
    [way, holder, mark, Buffer.from(jpeg).toString("base64")],
  );
}

/** Changes the name beside a code that is already there. */
export async function renameCode(way: Way, holder: string): Promise<void> {
  await query("update donation_codes set holder = $2 where way = $1", [way, holder]);
}

export async function removeCode(way: Way): Promise<void> {
  await query("delete from donation_codes where way = $1", [way]);
}

export async function getCodePicture(way: Way): Promise<Buffer<ArrayBuffer> | null> {
  const rows = await query<{ jpeg: string }>("select encode(jpeg, 'base64') as jpeg from donation_codes where way = $1", [way]);
  return rows[0] ? Buffer.from(rows[0].jpeg, "base64") : null;
}
