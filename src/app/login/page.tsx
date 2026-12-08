
"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import styles from "./login.module.css";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (!result || result.error) {
        setError("Invalid email or password");
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className={styles.page}>
      <div className={styles.background} />

      <Link href="/" className={styles.brand}>
        <span className={styles.brandMark}>H</span>
        <span>HOTEL EXHIBITION</span>
      </Link>

      <section className={styles.card}>
        <div className={styles.eyebrow}>
          <span />
          WELCOME BACK
          <span />
        </div>

        <h1 className={styles.title}>Your place awaits.</h1>

        <p className={styles.description}>
          Sign in to return to your creative space.
        </p>

        <form className={styles.form} onSubmit={handleSubmit}>
          <label className={styles.label}>
            EMAIL
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="your@email.com"
              required
              autoComplete="email"
            />
          </label>

          <label className={styles.label}>
            PASSWORD
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Your password"
              required
              autoComplete="current-password"
            />
          </label>

          {error && <p className={styles.error}>{error}</p>}

          <button
            className={styles.submit}
            type="submit"
            disabled={loading}
          >
            {loading ? "SIGNING IN..." : "SIGN IN"}
          </button>
        </form>

        <div className={styles.footer}>
          Don't have an account?{" "}
          <Link href="/register">Create account</Link>
        </div>
      </section>

      <div className={styles.bottom}>
        AN INDEPENDENT VIRTUAL EXHIBITION SPACE
      </div>
    </main>
  );
}
