
"use client";

import type { CSSProperties } from "react";
import type { RegisteredScene } from "../../../scene-system/SceneRegistry";
import ScenePreview from "../ScenePreview";

type ExhibitionCardProps = {
  scene: RegisteredScene;
  index: number;
  isSelected: boolean;
  onView: (sceneId: string) => void;
  onSelect: (scene: RegisteredScene) => void;
};

export default function ExhibitionCard({
  scene,
  index,
  isSelected,
  onView,
  onSelect,
}: ExhibitionCardProps) {
  const tags = Array.isArray(scene.tags) ? scene.tags : [];

  return (
    <div
      className="exhibition-card"
      style={{
        ...sceneCardStyle,
        borderColor: isSelected ? "#b58a4d" : "#493326",
        background: isSelected
          ? "linear-gradient(110deg, rgba(91, 65, 36, 0.32), rgba(38, 29, 21, 0.85))"
          : "linear-gradient(110deg, rgba(48, 36, 26, 0.85), rgba(25, 20, 16, 0.9))",
      }}
    >
      <button
        onClick={() => onView(scene.id)}
        style={previewButtonStyle}
        aria-label={`View ${scene.title}`}
      >
        {scene.modelUrl ? (
          <ScenePreview url={scene.modelUrl} />
        ) : (
          <div style={previewPlaceholderStyle}>
            PREVIEW UNAVAILABLE
          </div>
        )}
        <span style={previewHintStyle}>VIEW EXHIBITION ↗</span>
      </button>

      <div style={sceneInfoStyle}>
        <div style={cardEyebrowStyle}>
          <span>
            EXHIBITION / {String(index + 1).padStart(2, "0")}
          </span>

          {isSelected && (
            <span style={selectedLabelStyle}>CURRENT SELECTION</span>
          )}
        </div>

        <h4 style={sceneTitleStyle}>{scene.title}</h4>

        <div style={tagsSectionStyle}>
          <span style={tagsLabelStyle}>TAGS</span>

          {tags.length > 0 ? (
            <div style={tagsContainerStyle}>
              {tags.map((tag) => (
                <span key={tag} style={tagStyle}>
                  {tag}
                </span>
              ))}
            </div>
          ) : (
            <span style={emptyTagsStyle}>NO TAGS</span>
          )}
        </div>

        <div style={metadataContainerStyle}>
          <div style={metadataItemStyle}>
            <span style={metadataLabelStyle}>CREATOR</span>
            <span style={metadataValueStyle}>{scene.creatorId}</span>
          </div>

          <div style={metadataItemStyle}>
            <span style={metadataLabelStyle}>REFERENCE ID</span>
            <span style={metadataValueStyle}>{scene.id}</span>
          </div>
        </div>

        <button
          onClick={() => onSelect(scene)}
          style={{
            ...selectButtonStyle,
            borderColor: isSelected ? "#c19a5c" : "#80603a",
            background: isSelected
              ? "#493a25"
              : "rgba(0,0,0,0.12)",
            color: isSelected ? "#e0bd79" : "#c19a5c",
          }}
        >
          {isSelected ? "SELECTED ✓" : "SELECT"}
        </button>
      </div>
    </div>
  );
}

const sceneCardStyle: CSSProperties = {
  display: "flex",
  alignItems: "stretch",
  gap: "16px",
  padding: "12px",
  border: "1px solid #493326",
  transition: "border-color 180ms ease, background 180ms ease",
  boxSizing: "border-box",
  minWidth: 0,
};

const previewButtonStyle: CSSProperties = {
  width: "180px",
  flexShrink: 0,
  padding: 0,
  border: "none",
  background: "transparent",
  cursor: "pointer",
  textAlign: "left",
  color: "#b58a4d",
  display: "flex",
  flexDirection: "column",
  gap: "7px",
};

const previewPlaceholderStyle: CSSProperties = {
  width: "100%",
  height: "170px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  background: "#211a14",
  border: "1px solid #493326",
  color: "#80603a",
  fontSize: "8px",
  letterSpacing: "1px",
  boxSizing: "border-box",
};

const previewHintStyle: CSSProperties = {
  fontSize: "8px",
  letterSpacing: "1.4px",
  color: "#a17b49",
};

const sceneInfoStyle: CSSProperties = {
  flex: 1,
  minWidth: 0,
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-start",
  justifyContent: "center",
};

const cardEyebrowStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  flexWrap: "wrap",
  gap: "9px",
  color: "#a17b49",
  fontSize: "8px",
  letterSpacing: "1.5px",
  marginBottom: "9px",
};

const selectedLabelStyle: CSSProperties = {
  color: "#e0bd79",
  fontSize: "8px",
};

const sceneTitleStyle: CSSProperties = {
  fontSize: "16px",
  fontWeight: 400,
  margin: "0 0 12px",
  color: "#eee5d7",
  overflowWrap: "anywhere",
};

const tagsSectionStyle: CSSProperties = {
  marginBottom: "14px",
};

const tagsLabelStyle: CSSProperties = {
  display: "block",
  color: "#80603a",
  fontSize: "8px",
  letterSpacing: "1.2px",
  marginBottom: "7px",
};

const tagsContainerStyle: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  gap: "6px",
};

const tagStyle: CSSProperties = {
  padding: "5px 8px",
  border: "1px solid #60472e",
  background: "rgba(181, 138, 77, 0.08)",
  color: "#c19a5c",
  fontSize: "8px",
  letterSpacing: "0.8px",
  textTransform: "uppercase",
  overflowWrap: "anywhere",
};

const emptyTagsStyle: CSSProperties = {
  color: "#8f8171",
  fontSize: "9px",
  letterSpacing: "1px",
};

const metadataContainerStyle: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  gap: "10px 20px",
};

const metadataItemStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "4px",
  minWidth: 0,
};

const metadataLabelStyle: CSSProperties = {
  color: "#80603a",
  fontSize: "8px",
  letterSpacing: "1px",
};

const metadataValueStyle: CSSProperties = {
  color: "#a99a88",
  fontSize: "10px",
  overflowWrap: "anywhere",
};

const selectButtonStyle: CSSProperties = {
  border: "1px solid #80603a",
  padding: "10px 14px",
  cursor: "pointer",
  fontSize: "9px",
  letterSpacing: "1px",
  minWidth: "91px",
  marginTop: "16px",
};
