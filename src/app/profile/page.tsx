"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Cropper from "react-easy-crop";
import { signOut, useSession } from "next-auth/react";
import styles from "./profile.module.css";

type User = {
  id: string;
  name: string | null;
  email: string;
  image: string | null;
  bio: string;
  createdAt: string;
};

type Scene = {
  id: string;
  title: string;
  description: string;
  tags: string[];
  modelUrl: string;
  doorId: string | null;
  status: "draft" | "published" | "disabled";
  createdAt: string;
  updatedAt: string;
};

type SceneFilter = "all" | "published" | "draft" | "disabled";

type SceneSort = "newest" | "oldest" | "az" | "za";

type CropArea = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export default function ProfilePage() {
  const router = useRouter();
  const { update } = useSession();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [editingBio, setEditingBio] = useState(false);
  const [bio, setBio] = useState("");
  const [savingBio, setSavingBio] = useState(false);
  const [bioError, setBioError] = useState("");
  const [bioSuccess, setBioSuccess] = useState("");

  const [scenes, setScenes] = useState<Scene[]>([]);
  const [scenesLoading, setScenesLoading] = useState(true);
  const [sceneError, setSceneError] = useState("");
  const [sceneSuccess, setSceneSuccess] = useState("");
  const [busySceneId, setBusySceneId] = useState<string | null>(null);
  const [sceneFilter, setSceneFilter] = useState<SceneFilter>("all");
  const [sceneSort, setSceneSort] = useState<SceneSort>("newest");
  const [sceneSearch, setSceneSearch] = useState("");

  const [cropImage, setCropImage] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] =
    useState<CropArea | null>(null);

  const loadScenes = useCallback(async () => {
    setScenesLoading(true);
    setSceneError("");

    try {
      const response = await fetch("/api/scenes", {
        cache: "no-store",
      });

      if (response.status === 401) {
        router.replace("/login");
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to load exhibitions.");
      }

      setScenes(
        (data.scenes || []).map((scene: Scene) => ({
          ...scene,
          tags: Array.isArray(scene.tags) ? scene.tags : [],
        }))
      );
    } catch (err) {
      setSceneError(
        err instanceof Error
          ? err.message
          : "Unable to load exhibitions."
      );
    } finally {
      setScenesLoading(false);
    }
  }, [router]);

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        const response = await fetch("/api/me", {
          cache: "no-store",
        });

        if (response.status === 401) {
          router.replace("/login");
          return;
        }

        if (!response.ok) {
          throw new Error("Failed to load profile");
        }

        const data = await response.json();

        if (active) {
          setUser({
            ...data.user,
            bio: data.user.bio ?? "",
          });
          setName(data.user.name || "");
          setBio(data.user.bio || "");
        }
      } catch {
        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, [router]);

  useEffect(() => {
    loadScenes();
  }, [loadScenes]);

  const onCropComplete = useCallback(
    (_: CropArea, croppedArea: CropArea) => {
      setCroppedAreaPixels(croppedArea);
    },
    []
  );

  async function handleAvatarSelection(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    setError("");
    setSuccess("");

    if (file.size === 0 || file.size > 12 * 1024 * 1024) {
      setError("Image must be smaller than 12 MB.");
      event.target.value = "";
      return;
    }

    setUploadingAvatar(true);

    try {
      const formData = new FormData();
      formData.append("mode", "prepare");
      formData.append("avatar", file);

      const response = await fetch("/api/me/avatar", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to process image.");
      }

      setCropImage(data.preview);
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setCroppedAreaPixels(null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to process image."
      );
    } finally {
      setUploadingAvatar(false);
      event.target.value = "";
    }
  }

  async function saveAvatar() {
    if (!cropImage || !croppedAreaPixels) {
      setError("Please select an area of the image.");
      return;
    }

    setError("");
    setSuccess("");
    setUploadingAvatar(true);

    try {
      const response = await fetch("/api/me/avatar", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          image: cropImage,
          crop: croppedAreaPixels,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to save avatar.");
      }

      setUser((current) =>
        current
          ? {
              ...current,
              ...data.user,
            }
          : current
      );

      setCropImage(null);

      await update();

      window.dispatchEvent(
        new CustomEvent("profile-updated", {
          detail: data.user,
        })
      );

      setSuccess("Your avatar has been updated.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save avatar."
      );
    } finally {
      setUploadingAvatar(false);
    }
  }

  async function saveName() {
    setError("");
    setSuccess("");

    const trimmedName = name.trim();

    if (trimmedName.length < 2 || trimmedName.length > 40) {
      setError("Name must contain between 2 and 40 characters.");
      return;
    }

    if (trimmedName === user?.name) {
      setEditing(false);
      return;
    }

    setSaving(true);

    try {
      const response = await fetch("/api/me", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: trimmedName,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to update name.");
      }

      setUser(data.user);
      setName(data.user.name || "");

      await update();

      window.dispatchEvent(
        new CustomEvent("profile-updated", {
          detail: data.user,
        })
      );

      setEditing(false);
      setSuccess("Your name has been updated.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  async function saveBio() {
    setBioError("");
    setBioSuccess("");

    const trimmedBio = bio.trim();

    if (trimmedBio.length > 500) {
      setBioError("Biography must be 500 characters or less.");
      return;
    }

    if (trimmedBio === (user?.bio || "")) {
      setEditingBio(false);
      return;
    }

    setSavingBio(true);

    try {
      const response = await fetch("/api/me", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          bio: trimmedBio,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to update biography.");
      }

      setUser((current) =>
        current
          ? {
              ...current,
              bio: data.user.bio ?? "",
            }
          : current
      );

      setBio(data.user.bio || "");
      setEditingBio(false);
      setBioSuccess("Your biography has been updated.");
    } catch (err) {
      setBioError(
        err instanceof Error
          ? err.message
          : "Unable to update biography."
      );
    } finally {
      setSavingBio(false);
    }
  }

  async function changeSceneStatus(scene: Scene) {
    const action =
      scene.status === "published" ? "unpublish" : "publish";

    setBusySceneId(scene.id);
    setSceneError("");
    setSceneSuccess("");

    try {
      const response = await fetch(
        `/api/scenes/${scene.id}/${action}`,
        {
          method: "POST",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to update exhibition.");
      }

      setSceneSuccess(
        action === "publish"
          ? "Exhibition published successfully."
          : "Exhibition unpublished successfully."
      );

      await loadScenes();
    } catch (err) {
      setSceneError(
        err instanceof Error
          ? err.message
          : "Unable to update exhibition."
      );
    } finally {
      setBusySceneId(null);
    }
  }

  function cancelEditing() {
    setName(user?.name || "");
    setEditing(false);
    setError("");
    setSuccess("");
  }

  function cancelBioEditing() {
    setBio(user?.bio || "");
    setEditingBio(false);
    setBioError("");
    setBioSuccess("");
  }

  function closeCropper() {
    if (uploadingAvatar) return;

    setCropImage(null);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedAreaPixels(null);
  }

  const registrationDate = user
    ? new Date(user.createdAt).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })
    : "";

  const publishedCount = scenes.filter(
    (scene) => scene.status === "published"
  ).length;

  const filterCounts: Record<SceneFilter, number> = {
    all: scenes.length,
    published: scenes.filter((scene) => scene.status === "published").length,
    draft: scenes.filter((scene) => scene.status === "draft").length,
    disabled: scenes.filter((scene) => scene.status === "disabled").length,
  };

  const filteredScenes = useMemo(() => {
    const query = sceneSearch.trim().toLowerCase();

    let result = scenes.filter((scene) => {
      const matchesStatus =
        sceneFilter === "all" || scene.status === sceneFilter;

      const matchesSearch = scene.title
        .toLowerCase()
        .includes(query);

      return matchesStatus && matchesSearch;
    });

    result = [...result];

    if (sceneSort === "newest") {
      result.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      );
    }

    if (sceneSort === "oldest") {
      result.sort(
        (a, b) =>
          new Date(a.createdAt).getTime() -
          new Date(b.createdAt).getTime()
      );
    }

    if (sceneSort === "az") {
      result.sort((a, b) =>
        a.title.localeCompare(b.title, "en", {
          sensitivity: "base",
        })
      );
    }

    if (sceneSort === "za") {
      result.sort((a, b) =>
        b.title.localeCompare(a.title, "en", {
          sensitivity: "base",
        })
      );
    }

    return result;
  }, [scenes, sceneFilter, sceneSearch, sceneSort]);

  if (loading) {
    return (
      <main className={styles.page}>
        <p className={styles.loading}>LOADING PROFILE...</p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className={styles.page}>
        <p className={styles.error}>Unable to load profile.</p>
        <Link href="/login" className={styles.backLink}>
          RETURN TO SIGN IN
        </Link>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <div className={styles.background} />

      <Link href="/" className={styles.brand}>
        <span className={styles.brandMark}>H</span>
        <span>HOTEL EXHIBITION</span>
      </Link>

      <div className={styles.container}>
        <div className={styles.heading}>
          <span className={styles.eyebrow}>YOUR PERSONAL SPACE</span>
          <h1>My Profile</h1>
          <p>Manage your identity and exhibition activity.</p>
        </div>

        <section className={styles.profileCard}>
          <div className={styles.avatar}>
            {user.image ? (
              <img src={user.image} alt="Profile avatar" />
            ) : (
              <span>
                {(user.name || user.email).charAt(0).toUpperCase()}
              </span>
            )}
          </div>

          <div className={styles.identity}>
            <span className={styles.label}>ACCOUNT HOLDER</span>
            <h2>{user.name || "Unnamed User"}</h2>
            <p>{user.email}</p>
          </div>

          <span className={styles.status}>ACTIVE ACCOUNT</span>

          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarSelection}
              disabled={uploadingAvatar}
              hidden
            />

            <button
              type="button"
              className={styles.editButton}
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadingAvatar}
            >
              {uploadingAvatar ? "PROCESSING..." : "CHANGE AVATAR"}
            </button>
          </div>
        </section>

        <section className={styles.details}>
          <div className={styles.sectionHeading}>
            <span className={styles.eyebrow}>ACCOUNT DETAILS</span>
            <span className={styles.line} />
          </div>

          <div className={styles.detailGrid}>
            <div className={styles.detailItem}>
              <span>FULL NAME</span>

              {editing ? (
                <input
                  className={styles.nameInput}
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  maxLength={40}
                  autoFocus
                  disabled={saving}
                />
              ) : (
                <strong>{user.name || "Not provided"}</strong>
              )}
            </div>

            <div className={styles.detailItem}>
              <span>EMAIL ADDRESS</span>
              <strong>{user.email}</strong>
            </div>

            <div className={styles.detailItem}>
              <span>MEMBER SINCE</span>
              <strong>{registrationDate}</strong>
            </div>

            <div className={styles.detailItem}>
              <span>ACCOUNT ID</span>
              <strong>{user.id}</strong>
            </div>
          </div>

          {editing ? (
            <div className={styles.editActions}>
              <button
                type="button"
                className={styles.saveButton}
                onClick={saveName}
                disabled={saving}
              >
                {saving ? "SAVING..." : "SAVE CHANGES"}
              </button>

              <button
                type="button"
                className={styles.cancelButton}
                onClick={cancelEditing}
                disabled={saving}
              >
                CANCEL
              </button>
            </div>
          ) : (
            <button
              type="button"
              className={styles.editButton}
              onClick={() => {
                setName(user.name || "");
                setEditing(true);
                setError("");
                setSuccess("");
              }}
            >
              EDIT PROFILE
            </button>
          )}

          {error && <p className={styles.formError}>{error}</p>}
          {success && <p className={styles.formSuccess}>{success}</p>}
        </section>

        <section className={styles.bioSection}>
          <div className={styles.bioHeading}>
            <div>
              <span className={styles.eyebrow}>ABOUT YOU</span>
              <h2>Biography</h2>
            </div>

            {!editingBio && (
              <button
                type="button"
                className={styles.editButton}
                onClick={() => {
                  setBio(user.bio || "");
                  setEditingBio(true);
                  setBioError("");
                  setBioSuccess("");
                }}
              >
                EDIT BIO
              </button>
            )}
          </div>

          {editingBio ? (
            <>
              <textarea
                className={styles.bioInput}
                value={bio}
                onChange={(event) => setBio(event.target.value)}
                maxLength={500}
                placeholder="Tell something about yourself..."
                disabled={savingBio}
              />

              <div className={styles.bioFooter}>
                <span className={styles.bioCounter}>
                  {bio.length}/500
                </span>

                <div className={styles.editActions}>
                  <button
                    type="button"
                    className={styles.saveButton}
                    onClick={saveBio}
                    disabled={savingBio}
                  >
                    {savingBio ? "SAVING..." : "SAVE BIO"}
                  </button>

                  <button
                    type="button"
                    className={styles.cancelButton}
                    onClick={cancelBioEditing}
                    disabled={savingBio}
                  >
                    CANCEL
                  </button>
                </div>
              </div>
            </>
          ) : (
            <p className={styles.bioText}>
              {user.bio || "No biography added yet."}
            </p>
          )}

          {bioError && <p className={styles.formError}>{bioError}</p>}
          {bioSuccess && <p className={styles.formSuccess}>{bioSuccess}</p>}
        </section>

        <section className={styles.exhibitions}>
          <div className={styles.exhibitionsHeading}>
            <div>
              <span className={styles.eyebrow}>YOUR COLLECTION</span>
              <h2>My Exhibitions</h2>
              <p>
                {scenes.length} exhibitions · {publishedCount} published
              </p>
            </div>

            <Link href="/create" className={styles.createButton}>
              CREATE EXHIBITION
            </Link>
          </div>

          {sceneError && (
            <p className={styles.formError}>{sceneError}</p>
          )}

          {sceneSuccess && (
            <p className={styles.formSuccess}>{sceneSuccess}</p>
          )}

          {!scenesLoading && scenes.length > 0 && (
            <>
              <div className={styles.sceneFilters}>
                {(
                  [
                    ["all", "ALL"],
                    ["published", "PUBLISHED"],
                    ["draft", "DRAFT"],
                    ["disabled", "DISABLED"],
                  ] as const
                ).map(([filter, label]) => (
                  <button
                    key={filter}
                    type="button"
                    className={
                      sceneFilter === filter
                        ? styles.sceneFilterActive
                        : styles.sceneFilter
                    }
                    onClick={() => setSceneFilter(filter)}
                  >
                    {label}
                    <span>{filterCounts[filter]}</span>
                  </button>
                ))}
              </div>

              <div className={styles.sceneTools}>
                <div className={styles.sceneSearchWrap}>
                  <span className={styles.sceneSearchIcon}>⌕</span>
                  <input
                    className={styles.sceneSearch}
                    type="search"
                    value={sceneSearch}
                    onChange={(event) => setSceneSearch(event.target.value)}
                    placeholder="Search by exhibition title..."
                    aria-label="Search exhibitions by title"
                  />
                  {sceneSearch && (
                    <button
                      type="button"
                      className={styles.clearSearch}
                      onClick={() => setSceneSearch("")}
                      aria-label="Clear search"
                    >
                      ×
                    </button>
                  )}
                </div>

                <div className={styles.sceneSortWrap}>
                  <label htmlFor="scene-sort">SORT BY</label>
                  <select
                    id="scene-sort"
                    className={styles.sceneSort}
                    value={sceneSort}
                    onChange={(event) =>
                      setSceneSort(event.target.value as SceneSort)
                    }
                  >
                    <option value="newest">NEWEST</option>
                    <option value="oldest">OLDEST</option>
                    <option value="az">A–Z</option>
                    <option value="za">Z–A</option>
                  </select>
                </div>
              </div>
            </>
          )}

          {scenesLoading ? (
            <p className={styles.collectionMessage}>
              LOADING EXHIBITIONS...
            </p>
          ) : scenes.length === 0 ? (
            <div className={styles.emptyCollection}>
              <span className={styles.emptyMark}>H</span>
              <h3>Your collection is empty</h3>
              <p>
                Create your first exhibition and it will appear here.
              </p>
              <Link href="/create" className={styles.createButton}>
                CREATE YOUR FIRST EXHIBITION
              </Link>
            </div>
          ) : filteredScenes.length === 0 ? (
            <div className={styles.emptyCollection}>
              <h3>No exhibitions found</h3>
              <p>
                Try another search term or change the selected status.
              </p>
            </div>
          ) : (
            <div className={styles.sceneList}>
              {filteredScenes.map((scene) => (
                <article className={styles.sceneCard} key={scene.id}>
                  <div className={styles.sceneInfo}>
                    <div className={styles.sceneTitleRow}>
                      <h3>{scene.title}</h3>
                      <span
                        className={
                          scene.status === "published"
                            ? styles.publishedStatus
                            : styles.draftStatus
                        }
                      >
                        {scene.status.toUpperCase()}
                      </span>
                    </div>

                    <p>
                      {scene.description || "No description provided."}
                    </p>

                    <div className={styles.sceneTags}>
                      <span className={styles.sceneTagsLabel}>TAGS</span>

                      {scene.tags.length > 0 ? (
                        <div className={styles.sceneTagsList}>
                          {scene.tags.map((tag) => (
                            <span
                              className={styles.sceneTag}
                              key={tag}
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className={styles.noSceneTags}>
                          NO TAGS
                        </span>
                      )}
                    </div>

                    <span className={styles.sceneMeta}>
                      ID: {scene.id}
                    </span>

                    {scene.status === "published" && scene.doorId && (
                      <span className={styles.sceneMeta}>
                        ASSIGNED DOOR: {scene.doorId}
                      </span>
                    )}
                  </div>

                  <div className={styles.sceneActions}>
                    <Link
                      href={`/edit/${scene.id}`}
                      className={styles.editSceneButton}
                    >
                      EDIT
                    </Link>

                    <button
                      type="button"
                      className={
                        scene.status === "published"
                          ? styles.unpublishButton
                          : styles.publishButton
                      }
                      onClick={() => changeSceneStatus(scene)}
                      disabled={busySceneId !== null}
                    >
                      {busySceneId === scene.id
                        ? "PLEASE WAIT..."
                        : scene.status === "published"
                          ? "UNPUBLISH"
                          : "PUBLISH"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <div className={styles.actions}>
          <Link href="/" className={styles.backLink}>
            BACK TO HOTEL
          </Link>

          <button
            className={styles.signOut}
            onClick={() => signOut({ callbackUrl: "/" })}
          >
            SIGN OUT
          </button>
        </div>
      </div>

      <span className={styles.bottom}>
        HOTEL EXHIBITION — MEMBER AREA
      </span>

      {cropImage && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 100,
            display: "grid",
            placeItems: "center",
            padding: "20px",
            background: "rgba(0, 0, 0, 0.82)",
            backdropFilter: "blur(10px)",
          }}
        >
          <div
            style={{
              width: "min(520px, 100%)",
              padding: "30px",
              border: "1px solid rgba(185, 146, 87, 0.4)",
              background: "#17110d",
              boxShadow: "0 25px 100px rgba(0,0,0,0.6)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "24px",
              }}
            >
              <div>
                <span className={styles.eyebrow}>IMAGE EDITOR</span>
                <h2
                  style={{
                    margin: "9px 0 0",
                    fontFamily: "Georgia, serif",
                    fontWeight: 400,
                    fontSize: "28px",
                    color: "#eee5d7",
                  }}
                >
                  Adjust your avatar
                </h2>
              </div>

              <button
                type="button"
                onClick={closeCropper}
                disabled={uploadingAvatar}
                aria-label="Close editor"
                style={{
                  border: "none",
                  background: "transparent",
                  color: "#c3a477",
                  fontSize: "25px",
                  cursor: "pointer",
                }}
              >
                ×
              </button>
            </div>

            <div
              style={{
                position: "relative",
                width: "100%",
                height: "340px",
                background: "#080706",
                overflow: "hidden",
              }}
            >
              <Cropper
                image={cropImage}
                crop={crop}
                zoom={zoom}
                aspect={1}
                cropShape="round"
                showGrid={false}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={onCropComplete}
                objectFit="contain"
                restrictPosition
              />
            </div>

            <div style={{ marginTop: "27px" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "12px",
                  color: "#b89a68",
                  fontSize: "9px",
                  letterSpacing: "0.18em",
                }}
              >
                <span>ZOOM</span>
                <span>{zoom.toFixed(1)}×</span>
              </div>

              <input
                type="range"
                min={1}
                max={3}
                step={0.05}
                value={zoom}
                onChange={(event) =>
                  setZoom(Number(event.target.value))
                }
                disabled={uploadingAvatar}
                style={{
                  width: "100%",
                  accentColor: "#d7b783",
                  cursor: "pointer",
                }}
              />
            </div>

            <p
              style={{
                margin: "18px 0 24px",
                color: "#a99b89",
                fontSize: "11px",
                lineHeight: 1.7,
                textAlign: "center",
              }}
            >
              Move the image to choose which part appears in your
              profile avatar.
            </p>

            <div
              style={{
                display: "flex",
                gap: "12px",
              }}
            >
              <button
                type="button"
                className={styles.cancelButton}
                onClick={closeCropper}
                disabled={uploadingAvatar}
                style={{ flex: 1 }}
              >
                CANCEL
              </button>

              <button
                type="button"
                className={styles.saveButton}
                onClick={saveAvatar}
                disabled={uploadingAvatar || !croppedAreaPixels}
                style={{ flex: 1 }}
              >
                {uploadingAvatar ? "SAVING..." : "SAVE AVATAR"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}