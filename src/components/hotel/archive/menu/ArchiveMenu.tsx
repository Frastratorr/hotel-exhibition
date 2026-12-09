
"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

export default function ArchiveMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"explore" | "create">("explore");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    const handleOpen = () => {
      if (document.pointerLockElement) {
        document.exitPointerLock();
      }

      setIsOpen(true);

      window.dispatchEvent(
        new CustomEvent("archive-menu-state", {
          detail: { open: true },
        })
      );
    };

    window.addEventListener("archive-desk-interact", handleOpen);

    return () => {
      window.removeEventListener("archive-desk-interact", handleOpen);
    };
  }, []);

  const keepCursorFree = () => {
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }
  };

  const closeMenu = () => {
    keepCursorFree();
    setIsOpen(false);

    window.dispatchEvent(
      new CustomEvent("archive-menu-state", {
        detail: { open: false },
      })
    );
  };

  if (!mounted || !isOpen) return null;

  return createPortal(
    <div
      onPointerDown={(event) => {
        event.stopPropagation();
        keepCursorFree();
      }}
      onClick={(event) => {
        event.stopPropagation();
        keepCursorFree();
      }}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 999999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
        boxSizing: "border-box",
        overflowY: "auto",
        pointerEvents: "auto",
        fontFamily: "Arial, sans-serif",
        color: "#eee5d7",
        background: "rgba(0,0,0,0.35)",
      }}
    >
      <div
        style={{
          position: "relative",
          transform: "translateY(-120px)",
          width: "min(680px, 90vw)",
          minHeight: "360px",
          maxHeight: "calc(100vh - 40px)",
          overflowY: "auto",
          background: "rgba(16, 13, 10, 0.98)",
          border: "1px solid #80603a",
          padding: "32px",
          boxShadow: "0 20px 80px rgba(0,0,0,0.65)",
          boxSizing: "border-box",
          flexShrink: 0,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <div>
            <div style={{ color: "#b58a4d", fontSize: "11px", letterSpacing: "3px" }}>
              HOTEL EXHIBITION
            </div>

            <h2 style={{ fontSize: "27px", fontWeight: 400, margin: "10px 0" }}>
              ARCHIVE
            </h2>
          </div>

          <button onClick={closeMenu} style={buttonStyle}>
            CLOSE ×
          </button>
        </div>

        <div
          style={{
            display: "flex",
            gap: "28px",
            borderBottom: "1px solid #493326",
            marginTop: "24px",
          }}
        >
          <button
            onClick={() => {
              keepCursorFree();
              setActiveTab("explore");
            }}
            style={tabStyle(activeTab === "explore")}
          >
            EXPLORE
          </button>

          <button
            onClick={() => {
              keepCursorFree();
              setActiveTab("create");
            }}
            style={tabStyle(activeTab === "create")}
          >
            CREATE
          </button>
        </div>

        {activeTab === "explore" ? (
          <div style={{ padding: "35px 0" }}>
            <h3 style={{ fontSize: "18px", fontWeight: 400 }}>
              Explore exhibitions
            </h3>

            <p style={{ color: "#a99a88", fontSize: "13px", lineHeight: 1.7 }}>
              Discover rooms and exhibitions created by the community.
            </p>

            <p style={{ color: "#80603a", fontSize: "11px", letterSpacing: "1px", marginTop: "35px" }}>
              EXHIBITION CATALOGUE WILL APPEAR HERE
            </p>
          </div>
        ) : (
          <div style={{ padding: "35px 0" }}>
            <h3 style={{ fontSize: "18px", fontWeight: 400 }}>
              Create an exhibition
            </h3>

            <p style={{ color: "#a99a88", fontSize: "13px", lineHeight: 1.7 }}>
              Prepare your own space and add it to the hotel archive.
            </p>

            <button
              onClick={() => {
                keepCursorFree();
                window.location.assign("/create");
              }}
              style={{
                marginTop: "20px",
                background: "#80603a",
                border: "1px solid #c19a5c",
                color: "#fff1d8",
                padding: "12px 20px",
                cursor: "pointer",
                letterSpacing: "1px",
              }}
            >
              CREATE PROJECT →
            </button>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}

const buttonStyle: React.CSSProperties = {
  background: "transparent",
  border: "1px solid #80603a",
  color: "#eee5d7",
  padding: "8px 13px",
  cursor: "pointer",
  height: "36px",
};

function tabStyle(active: boolean): React.CSSProperties {
  return {
    background: "transparent",
    border: "none",
    borderBottom: active ? "2px solid #c19a5c" : "2px solid transparent",
    color: active ? "#e0bd79" : "#9b8a78",
    padding: "12px 0",
    cursor: "pointer",
    letterSpacing: "1.5px",
  };
}
