
"use client";

import { signOut, useSession } from "next-auth/react";
import Link from "next/link";

export default function AuthControls() {
  const { data: session, status } = useSession();

  const containerStyle = {
    display: "flex",
    alignItems: "center",
    gap: "24px",
    whiteSpace: "nowrap" as const,
  };

  const linkStyle = {
    color: "#e8dfd0",
    textDecoration: "none",
    fontSize: "14px",
    letterSpacing: "1px",
  };

  if (status === "loading") {
    return null;
  }

  if (!session?.user) {
    return (
      <div style={containerStyle}>
        <Link href="/login" style={linkStyle}>
          SIGN IN
        </Link>
        <Link href="/register" style={linkStyle}>
          CREATE ACCOUNT
        </Link>
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      <Link
        href="/profile"
        style={{
          ...linkStyle,
          fontSize: "18px",
          color: "#d7b783",
          letterSpacing: "1.2px",
          transition: "color 0.25s ease",
        }}
      >
        {session.user.name || session.user.email}
      </Link>

      <button
        type="button"
        onClick={() => signOut({ callbackUrl: "/" })}
        style={linkStyle}
      >
        SIGN OUT
      </button>
    </div>
  );
}
