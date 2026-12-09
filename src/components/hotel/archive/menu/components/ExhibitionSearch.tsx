
"use client";

import type { CSSProperties } from "react";

type ExhibitionSearchProps = {
  value: string;
  onChange: (value: string) => void;
};

export default function ExhibitionSearch({
  value,
  onChange,
}: ExhibitionSearchProps) {
  return (
    <div style={searchContainerStyle}>
      <span style={searchIconStyle}>⌕</span>

      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search exhibitions, creators or IDs..."
        aria-label="Search exhibitions"
        style={searchStyle}
      />

      {value && (
        <button
          onClick={() => onChange("")}
          style={clearButtonStyle}
          aria-label="Clear search"
        >
          ×
        </button>
      )}
    </div>
  );
}

const searchContainerStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "11px",
  width: "100%",
  boxSizing: "border-box",
  background: "#211a14",
  border: "1px solid #60452e",
  padding: "0 13px",
  marginBottom: "25px",
};

const searchIconStyle: CSSProperties = {
  color: "#b58a4d",
  fontSize: "24px",
  lineHeight: 1,
};

const searchStyle: CSSProperties = {
  flex: 1,
  minWidth: 0,
  background: "transparent",
  border: "none",
  color: "#eee5d7",
  padding: "14px 0",
  outline: "none",
  fontSize: "12px",
};

const clearButtonStyle: CSSProperties = {
  background: "transparent",
  border: "none",
  color: "#b58a4d",
  fontSize: "20px",
  cursor: "pointer",
  padding: "3px 5px",
};
