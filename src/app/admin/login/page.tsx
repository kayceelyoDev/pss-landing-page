import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { adminPassword, isAdmin, MIN_PASSWORD } from "@/lib/admin";
import { databaseReady } from "@/lib/database";
import styles from "../admin.module.css";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Log in" };
export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const ready = databaseReady() && adminPassword() !== null;
  if (ready && (await isAdmin())) redirect("/admin");

  return (
    <main id="main" className={styles.middle}>
      {ready ? (
        <LoginForm />
      ) : (
        <div className={styles.login}>
          <h1>Finish the setup first</h1>
          {!adminPassword() && (
            <p>
              Set ADMIN_PASSWORD to a password of at least {MIN_PASSWORD} letters. On your PC it goes in the file .env.local. Online, set
              it in Vercel under Environment Variables, then deploy again.
            </p>
          )}
          {!databaseReady() && <p>Connect a Neon database to this project in Vercel, under Storage. Then deploy again.</p>}
        </div>
      )}
    </main>
  );
}
