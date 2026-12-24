/** The rules for the donation page. The admin form and the server use the same ones. */
import { cleanText } from "./parse-report.ts";

export const ways = { gcash: "GCash", maya: "Maya" } as const;
export type Way = keyof typeof ways;
export const wayNames = Object.keys(ways) as Way[];

export const DONATION_LIMITS = { words: 1000, holder: 60 } as const;

/** Two of these must fit in the 1 MB that Next.js allows for one form. */
export const MAX_CODE_BYTES = 400_000;

/** Your message on the donation page until you write your own. */
export const STANDARD_WORDS = `The game is free, and it stays free. If you like it and want to help, a donation of any size is much appreciated. It goes into the development of the game.

Every player gets the same game, whether they give or not.`;

/** One QR code. `mark` changes with every new picture, so browsers never show an old one. */
export type DonationCode = { way: Way; holder: string; mark: string };
export type Donations = { on: boolean; words: string; codes: DonationCode[] };

export type CodeChange = { way: Way; holder: string; remove: boolean; picture: File | null };
export type DonationChange = { on: boolean; words: string; codes: CodeChange[] };

export function isWay(value: unknown): value is Way {
  return typeof value === "string" && Object.hasOwn(ways, value);
}

export function parseDonations(form: FormData): DonationChange {
  return {
    on: form.get("on") !== null,
    words: cleanText(form.get("words")).slice(0, DONATION_LIMITS.words) || STANDARD_WORDS,
    codes: wayNames.map((way) => {
      const picture = form.get(`${way}-picture`);
      return {
        way,
        holder: cleanText(form.get(`${way}-holder`)).replace(/\s+/g, " ").slice(0, DONATION_LIMITS.holder),
        remove: form.get(`${way}-remove`) !== null,
        picture: picture instanceof File && picture.size > 0 ? picture : null,
      };
    }),
  };
}
