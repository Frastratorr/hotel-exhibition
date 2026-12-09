
"use client";

import type { CSSProperties } from "react";

export default function ArchiveCreate() {
  return (
    <div style={{ padding: "35px 0" }}>
      <h3 style={{ fontSize: "18px", fontWeight: 400 }}>
        Create an exhibition
      </h3>

      <p style={descriptionStyle}>
        Prepare your own space and add it to the hotel archive.
      </p>

      <button
        onClick={() => window.location.assign("/create")}
        style={createButtonStyle}
      >
        CREATE PROJECT →
      </button>
    </div>
  );
}

const descriptionStyle: CSSProperties = {
  color: "#a99a88",
  fontSize: "13px",
  lineHeight: 1.7,
};

const createButtonStyle: CSSProperties = {
  marginTop: "20px",
  background: "#80603a",
  border: "1px solid #c19a5c",
  color: "#fff1d8",
  padding: "12px 20px",
  cursor: "pointer",
  letterSpacing: "1px",
};
