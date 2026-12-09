
"use client";

import type { CSSProperties } from "react";
import type { RegisteredScene } from "../../../scene-system/SceneRegistry";
import ScenePreview from "../ScenePreview";

type ExhibitionDetailsProps = {
  scene: RegisteredScene;
  isSelected: boolean;
  onBack: () => void;
  onSelect: (scene: RegisteredScene) => void;
};

export default function ExhibitionDetails({
  scene,
  isSelected,
  onBack,
  onSelect,
}: ExhibitionDetailsProps) {
  const tags = Array.isArray(scene.tags) ? scene.tags : [];

  return (
    <div style={containerStyle}>
      <button onClick={onBack} style={backButtonStyle}>
        ← BACK TO COLLECTION
      </button>

      <div style={headerStyle}>
        <div style={eyebrowStyle}>ARCHIVE / EXHIBITION DETAILS</div>

        <h3 style={titleStyle}>{scene.title}</h3>

        <p style={descriptionStyle}>
          {scene.description || "Community exhibition hosted in the Hotel Exhibition archive."}
        </p>

        <div style={tagsSectionStyle}>
          <span style={tagsLabelStyle}>EXHIBITION TAGS</span>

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
      </div>

      <div style={previewContainerStyle}>
        {scene.modelUrl ? (
          <ScenePreview
            url={scene.modelUrl}
            height={420}
            autoRotate
          />
        ) : (
          <div style={previewPlaceholderStyle}>
            PREVIEW UNAVAILABLE
          </div>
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

        <div style={metadataItemStyle}>
          <span style={metadataLabelStyle}>STATUS</span>
          <span style={metadataValueStyle}>PUBLISHED</span>
        </div>
      </div>

      <button
        onClick={() => onSelect(scene)}
        style={{
          ...selectButtonStyle,
          background: isSelected ? "#493a25" : "#80603a",
          borderColor: "#c19a5c",
          color: "#fff1d8",
        }}
      >
        {isSelected ? "SELECTED ✓" : "SELECT EXHIBITION →"}
      </button>

      <div style={footerStyle}>
        <span>HOTEL EXHIBITION</span>
        <span>ARCHIVE SYSTEM</span>
      </div>
    </div>
  );
}

const containerStyle: CSSProperties = {
  padding: "40px 0 4px",
};

const backButtonStyle: CSSProperties = {
  background: "transparent",
  border: "1px solid #60452e",
  color: "#c19a5c",
  padding: "10px 13px",
  cursor: "pointer",
  fontSize: "9px",
  letterSpacing: "1.2px",
  marginBottom: "25px",
};

const headerStyle: CSSProperties = {
  marginBottom: "20px",
};

const eyebrowStyle: CSSProperties = {
  color: "#b58a4d",
  fontSize: "9px",
  letterSpacing: "2.5px",
  marginBottom: "10px",
};

const titleStyle: CSSProperties = {
  color: "#eee5d7",
  fontSize: "25px",
  fontWeight: 400,
  margin: "0 0 9px",
  overflowWrap: "anywhere",
};

const descriptionStyle: CSSProperties = {
  color: "#a99a88",
  fontSize: "12px",
  lineHeight: 1.7,
  margin: 0,
};

const tagsSectionStyle: CSSProperties = {
  marginTop: "18px",
};

const tagsLabelStyle: CSSProperties = {
  display: "block",
  color: "#80603a",
  fontSize: "8px",
  letterSpacing: "1.5px",
  marginBottom: "9px",
};

const tagsContainerStyle: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  gap: "7px",
};

const tagStyle: CSSProperties = {
  padding: "6px 10px",
  border: "1px solid #60472e",
  background: "rgba(181, 138, 77, 0.08)",
  color: "#c19a5c",
  fontSize: "9px",
  letterSpacing: "0.8px",
  textTransform: "uppercase",
  overflowWrap: "anywhere",
};

const emptyTagsStyle: CSSProperties = {
  color: "#8f8171",
  fontSize: "10px",
  letterSpacing: "1px",
};

const previewContainerStyle: CSSProperties = {
  width: "100%",
  height: "420px",
  marginBottom: "20px",
};

const previewPlaceholderStyle: CSSProperties = {
  width: "100%",
  height: "420px",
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

const metadataContainerStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
  gap: "12px",
  padding: "17px 0",
  borderTop: "1px solid #493326",
  borderBottom: "1px solid #493326",
};

const metadataItemStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "7px",
  minWidth: 0,
};

const metadataLabelStyle: CSSProperties = {
  color: "#80603a",
  fontSize: "8px",
  letterSpacing: "1px",
};

const metadataValueStyle: CSSProperties = {
  color: "#eee5d7",
  fontSize: "11px",
  overflowWrap: "anywhere",
};

const selectButtonStyle: CSSProperties = {
  width: "100%",
  padding: "15px",
  border: "1px solid #c19a5c",
  cursor: "pointer",
  fontSize: "10px",
  letterSpacing: "1.5px",
  marginTop: "20px",
};

const footerStyle: CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  gap: "12px",
  borderTop: "1px solid #493326",
  marginTop: "23px",
  paddingTop: "13px",
  color: "#6f5840",
  fontSize: "8px",
  letterSpacing: "1.4px",
};
