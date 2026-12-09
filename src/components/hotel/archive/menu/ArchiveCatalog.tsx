
"use client";

import type { CSSProperties } from "react";
import { useMemo, useState } from "react";
import ExhibitionCard from "./components/ExhibitionCard";
import ExhibitionDetails from "./components/ExhibitionDetails";
import ExhibitionSearch from "./components/ExhibitionSearch";
import {
  useExhibitions,
  type ExhibitionSort,
} from "./hooks/useExhibitions";
import { useExhibitionSelection } from "./hooks/useExhibitionSelection";

export default function ArchiveCatalog() {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<ExhibitionSort>("default");
  const [activeTag, setActiveTag] = useState("");

  const {
    scenes,
    filteredScenes,
    loading,
    error,
  } = useExhibitions(search, sort);

  const availableTags = useMemo(() => {
    return Array.from(
      new Set(
        scenes.flatMap((scene) =>
          Array.isArray(scene.tags)
            ? scene.tags.map((tag) => tag.toLowerCase())
            : []
        )
      )
    ).sort((a, b) => a.localeCompare(b));
  }, [scenes]);

  const displayedScenes = useMemo(() => {
    if (!activeTag) return filteredScenes;

    return filteredScenes.filter((scene) =>
      Array.isArray(scene.tags)
        ? scene.tags.some(
            (tag) => tag.toLowerCase() === activeTag
          )
        : false
    );
  }, [filteredScenes, activeTag]);

  const {
    selectedScene,
    viewedScene,
    selectedSceneId,
    selectScene,
    viewScene,
    closeDetails,
  } = useExhibitionSelection(scenes);

  if (viewedScene) {
    return (
      <ExhibitionDetails
        scene={viewedScene}
        isSelected={selectedSceneId === viewedScene.id}
        onBack={closeDetails}
        onSelect={selectScene}
      />
    );
  }

  return (
    <div style={containerStyle}>
      <div style={introStyle}>
        <div>
          <div style={eyebrowStyle}>COLLECTION / 001</div>

          <h3 style={headingStyle}>Explore exhibitions</h3>

          <p style={descriptionStyle}>
            Discover rooms and exhibitions created by the community.
            Select an exhibition to assign it to the archive entrance.
          </p>
        </div>

        <div style={collectionCountStyle}>
          <span style={countNumberStyle}>
            {String(scenes.length).padStart(2, "0")}
          </span>
          <span style={countLabelStyle}>COLLECTED</span>
        </div>
      </div>

      <ExhibitionSearch value={search} onChange={setSearch} />

      <div style={sortContainerStyle}>
        <span style={sortLabelStyle}>SORT BY</span>

        <select
          value={sort}
          onChange={(event) =>
            setSort(event.target.value as ExhibitionSort)
          }
          style={sortSelectStyle}
        >
          <option value="default">DEFAULT</option>
          <option value="az">NAME: A–Z</option>
          <option value="za">NAME: Z–A</option>
        </select>

        {(search || activeTag) && (
          <button
            onClick={() => {
              setSearch("");
              setActiveTag("");
            }}
            style={resetButtonStyle}
          >
            RESET FILTERS
          </button>
        )}
      </div>

      {availableTags.length > 0 && (
        <div style={tagFilterContainerStyle}>
          <span style={tagFilterLabelStyle}>FILTER BY TAG</span>

          <div style={tagListStyle}>
            <button
              onClick={() => setActiveTag("")}
              style={{
                ...tagButtonStyle,
                ...(activeTag === "" ? activeTagButtonStyle : {}),
              }}
            >
              ALL
            </button>

            {availableTags.map((tag) => (
              <button
                key={tag}
                onClick={() =>
                  setActiveTag(activeTag === tag ? "" : tag)
                }
                style={{
                  ...tagButtonStyle,
                  ...(activeTag === tag ? activeTagButtonStyle : {}),
                }}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      )}

      <div style={resultsHeaderStyle}>
        <span>ARCHIVE COLLECTION</span>
        <span>
          {loading ? "LOADING" : `${displayedScenes.length} RESULTS`}
        </span>
      </div>

      {loading ? (
        <div style={emptyStateStyle}>
          <div style={emptyIconStyle}>✦</div>
          <p style={messageStyle}>LOADING EXHIBITIONS</p>
          <span style={emptyDescriptionStyle}>
            Preparing the archive collection...
          </span>
        </div>
      ) : error ? (
        <div style={emptyStateStyle}>
          <div style={emptyIconStyle}>!</div>
          <p style={errorStyle}>{error}</p>
        </div>
      ) : displayedScenes.length === 0 ? (
        <div style={emptyStateStyle}>
          <div style={emptyIconStyle}>⌕</div>
          <p style={messageStyle}>
            {scenes.length === 0
              ? "THE COLLECTION IS EMPTY"
              : "NO MATCHING EXHIBITIONS"}
          </p>
          <span style={emptyDescriptionStyle}>
            {scenes.length === 0
              ? "Published exhibitions will appear here."
              : activeTag
                ? `No exhibitions found with the tag "${activeTag}".`
                : "Try another title, creator ID or exhibition ID."}
          </span>
        </div>
      ) : (
        <div style={catalogStyle}>
          {displayedScenes.map((scene, index) => (
            <ExhibitionCard
              key={scene.id}
              scene={scene}
              index={index}
              isSelected={selectedSceneId === scene.id}
              onView={viewScene}
              onSelect={selectScene}
            />
          ))}
        </div>
      )}

      {selectedScene && (
        <div style={selectionPanelStyle}>
          <div style={selectionIndicatorStyle} />

          <div style={selectionTextStyle}>
            <span style={selectionLabelStyle}>ACTIVE SELECTION</span>
            <span style={selectionTitleStyle}>{selectedScene.title}</span>
          </div>

          <span style={selectionCheckStyle}>✓</span>
        </div>
      )}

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

const introStyle: CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "flex-start",
  gap: "20px",
  marginBottom: "25px",
};

const eyebrowStyle: CSSProperties = {
  color: "#b58a4d",
  fontSize: "9px",
  letterSpacing: "2.5px",
  marginBottom: "10px",
};

const headingStyle: CSSProperties = {
  fontSize: "21px",
  fontWeight: 400,
  letterSpacing: "0.3px",
  margin: "0 0 9px",
  color: "#eee5d7",
};

const descriptionStyle: CSSProperties = {
  color: "#a99a88",
  fontSize: "12px",
  lineHeight: 1.8,
  maxWidth: "390px",
  margin: 0,
};

const collectionCountStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-end",
  flexShrink: 0,
  paddingTop: "3px",
};

const countNumberStyle: CSSProperties = {
  color: "#c19a5c",
  fontSize: "27px",
  fontWeight: 300,
  lineHeight: 1,
};

const countLabelStyle: CSSProperties = {
  color: "#80603a",
  fontSize: "8px",
  letterSpacing: "1.5px",
  marginTop: "7px",
};

const sortContainerStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "flex-end",
  flexWrap: "wrap",
  gap: "12px",
  marginTop: "14px",
  marginBottom: "18px",
};

const sortLabelStyle: CSSProperties = {
  color: "#80603a",
  fontSize: "8px",
  letterSpacing: "1.5px",
};

const sortSelectStyle: CSSProperties = {
  background: "#211a14",
  border: "1px solid #60452e",
  color: "#c19a5c",
  padding: "9px 12px",
  fontSize: "9px",
  letterSpacing: "1px",
  outline: "none",
  cursor: "pointer",
};

const resetButtonStyle: CSSProperties = {
  background: "transparent",
  border: "1px solid #80603a",
  color: "#c19a5c",
  padding: "9px 10px",
  fontSize: "8px",
  letterSpacing: "1px",
  cursor: "pointer",
};

const tagFilterContainerStyle: CSSProperties = {
  marginBottom: "18px",
};

const tagFilterLabelStyle: CSSProperties = {
  display: "block",
  color: "#80603a",
  fontSize: "8px",
  letterSpacing: "1.5px",
  marginBottom: "10px",
};

const tagListStyle: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  gap: "7px",
};

const tagButtonStyle: CSSProperties = {
  padding: "7px 10px",
  background: "rgba(33, 26, 20, 0.8)",
  border: "1px solid #60452e",
  color: "#a99a88",
  fontSize: "9px",
  letterSpacing: "0.8px",
  textTransform: "uppercase",
  cursor: "pointer",
};

const activeTagButtonStyle: CSSProperties = {
  background: "rgba(128, 96, 58, 0.35)",
  borderColor: "#c19a5c",
  color: "#fff1d8",
};

const resultsHeaderStyle: CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  gap: "12px",
  color: "#80603a",
  fontSize: "9px",
  letterSpacing: "1.6px",
  paddingBottom: "11px",
  borderBottom: "1px solid #493326",
  marginBottom: "12px",
};

const catalogStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "12px",
};

const emptyStateStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "155px",
  textAlign: "center",
  border: "1px solid #493326",
  background: "rgba(38, 29, 21, 0.35)",
  padding: "20px",
  boxSizing: "border-box",
};

const emptyIconStyle: CSSProperties = {
  color: "#80603a",
  fontSize: "24px",
  marginBottom: "12px",
};

const messageStyle: CSSProperties = {
  color: "#c19a5c",
  fontSize: "10px",
  letterSpacing: "1.5px",
  margin: "0 0 8px",
};

const emptyDescriptionStyle: CSSProperties = {
  color: "#8f8070",
  fontSize: "11px",
  lineHeight: 1.6,
};

const errorStyle: CSSProperties = {
  color: "#c77b69",
  fontSize: "12px",
  margin: 0,
};

const selectionPanelStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "12px",
  border: "1px solid #80603a",
  background: "rgba(91, 65, 36, 0.2)",
  padding: "13px 15px",
  marginTop: "18px",
};

const selectionIndicatorStyle: CSSProperties = {
  width: "3px",
  alignSelf: "stretch",
  background: "#c19a5c",
};

const selectionTextStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "5px",
  flex: 1,
  minWidth: 0,
};

const selectionLabelStyle: CSSProperties = {
  color: "#b58a4d",
  fontSize: "8px",
  letterSpacing: "1.5px",
};

const selectionTitleStyle: CSSProperties = {
  color: "#eee5d7",
  fontSize: "12px",
  overflowWrap: "anywhere",
};

const selectionCheckStyle: CSSProperties = {
  color: "#e0bd79",
  fontSize: "16px",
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
