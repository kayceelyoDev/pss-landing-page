import type { Metadata } from "next";
import Link from "@/components/link";
import { SafePicture } from "@/components/safe-picture";
import { formatMoment } from "@/lib/parse-report";
import { toNumber } from "@/lib/report-address";
import { countReceipts, DAYS_KEPT, forgetOldReceipts, getReceipt, listReceipts, type Receipt } from "@/lib/receipts";
import { markReceipt } from "../actions";
import styles from "../admin.module.css";
import { ActionButton, LinkBusy } from "../busy";
import { openAdmin } from "../open-admin";
import { CopyButton } from "../reports/copy-button";
import { Shell } from "../shell";
import { DeleteReceipt } from "./delete-receipt";
import own from "./receipts.module.css";

export const metadata: Metadata = { title: "Donation receipts" };

/** A notification opens one receipt with ?receipt=. Without it, the page shows a list. */
export default async function ReceiptsPage({ searchParams }: PageProps<"/admin/receipts">) {
  const sent = await searchParams;
  const read = (name: string) => toNumber(typeof sent[name] === "string" ? sent[name] : undefined);
  const id = read("receipt");
  const page = read("page") ?? 1;
  const done = sent.show === "done";
  const address = (to: number) => `/admin/receipts?show=${done ? "done" : "new"}&page=${to}`;
  const badges = await openAdmin(id ? `/admin/receipts?receipt=${id}` : address(page));
  await forgetOldReceipts();
  const [counts, one, list] = await Promise.all([countReceipts(), id ? getReceipt(id) : null, id ? null : listReceipts(done, page)]);
  const receipts = list?.receipts ?? (one ? [one] : []);

  return (
    <Shell title="Donation receipts" badges={badges}>
      <nav className={styles.tabs} aria-label="Show">
        {[
          { show: "new", label: "New", count: counts.waiting, here: !id && !done },
          { show: "done", label: "Done", count: counts.done, here: !id && done },
        ].map(({ show, label, count, here }) => (
          <Link key={show} href={`/admin/receipts?show=${show}`} aria-current={here ? "page" : undefined}>
            {label} <span>{count}</span>
            <LinkBusy />
          </Link>
        ))}
      </nav>
      <p className={styles.hint}>
        A picture can be made up. Look in your GCash or Maya app to be sure that the money arrived. A receipt is deleted {DAYS_KEPT}{" "}
        days after you mark it as done.
      </p>

      {receipts.length === 0 ? (
        <p className={styles.empty}>
          {id ? "This receipt no longer exists." : done ? "Nothing here." : "No new receipts. They show up here as soon as somebody sends one."}
        </p>
      ) : (
        <ul className={own.receipts}>
          {receipts.map((receipt) => (
            <Item key={receipt.id} receipt={receipt} />
          ))}
        </ul>
      )}

      {(page > 1 || list?.more) && (
        <nav className={styles.pages} aria-label="Pages">
          {page > 1 && <Link href={address(page - 1)}>Newer<LinkBusy /></Link>}
          {list?.more && <Link href={address(page + 1)}>Older<LinkBusy /></Link>}
        </nav>
      )}
    </Shell>
  );
}

function Item({ receipt: { id, createdAt, words, email, done } }: { receipt: Receipt }) {
  const picture = `/admin/receipts/picture/${id}`;
  const subject = encodeURIComponent("Thank you for your donation to Philippines Ship Simulator");
  const body = encodeURIComponent("Hi,\n\nThank you for your donation. It helps me to keep working on the game.\n\nkayceelyodev");
  return (
    <li>
      {/* Private and already small, so it does not go through the picture service of Next.js. */}
      <SafePicture src={picture} href={picture} className={own.picture} alt={`Receipt ${id}, opens in full size`} failed="The receipt did not load." />
      <div className={own.words}>
        <h2>Receipt {id}</h2>
        <p className={styles.hint}>{formatMoment(createdAt)}</p>
        {words && <p className={styles.words}>{words}</p>}
        {email ? (
          <>
            <p className={own.email}>{email}</p>
            <div className={own.answer}>
              <a href={`mailto:${encodeURIComponent(email)}?subject=${subject}&body=${body}`} className={styles.strong}>
                Write an email
              </a>
              <CopyButton text={email} label="Copy address" />
            </div>
          </>
        ) : (
          <p className={styles.hint}>No email address, so there is nothing to answer.</p>
        )}
        <div className={styles.buttons}>
          <ActionButton action={markReceipt.bind(null, id, !done)} className={styles.quiet} tellDone>
            {done ? "Mark as new" : "Mark as done"}
          </ActionButton>
          <DeleteReceipt id={id} />
        </div>
      </div>
    </li>
  );
}
