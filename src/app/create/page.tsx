
"use client";

import { useEffect, useState, Suspense } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Canvas } from "@react-three/fiber";
import { Center, OrbitControls } from "@react-three/drei";
import { useHotelGLTF } from "@/lib/useHotelGLTF";
import { upload } from "@vercel/blob/client";
import styles from "./create.module.css";

const MAX_FILE_SIZE = 50 * 1024 * 1024;
const MAX_TAGS = 8;
const MAX_TAG_LENGTH = 24;

function ModelPreview({ url }: { url: string }) {
  const { scene } = useHotelGLTF(url);

  return (
    <Center>
      <primitive object={scene.clone()} />
    </Center>
  );
}

function Preview({ url }: { url: string }) {
  return (
    <Canvas camera={{ position: [4, 3, 5], fov: 45 }}>
      <color attach="background" args={["#100d0a"]} />
      <ambientLight intensity={1.2} />
      <directionalLight position={[5, 8, 5]} intensity={2} />
      <Suspense fallback={null}>
        <ModelPreview url={url} />
      </Suspense>
      <OrbitControls makeDefault />
    </Canvas>
  );
}

export default function CreatePage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login");
    }
  }, [status, router]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function addTag() {
    const tag = tagInput.trim().toLowerCase();

    if (!tag || tag.length > MAX_TAG_LENGTH) return;
    if (tags.includes(tag) || tags.length >= MAX_TAGS) return;

    setTags((current) => [...current, tag]);
    setTagInput("");
  }

  function removeTag(tagToRemove: string) {
    setTags((current) =>
      current.filter((tag) => tag !== tagToRemove)
    );
  }

  function handleTagKeyDown(
    event: React.KeyboardEvent<HTMLInputElement>
  ) {
    if (event.key === "Enter") {
      event.preventDefault();
      addTag();
    }
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const selectedFile = event.target.files?.[0];

    setError("");
    setFile(null);
    setPreviewUrl(null);

    if (!selectedFile) return;

    if (!selectedFile.name.toLowerCase().endsWith(".glb")) {
      setError("Please select a GLB model.");
      event.target.value = "";
      return;
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      setError("The model must be smaller than 50 MB.");
      event.target.value = "";
      return;
    }

    setFile(selectedFile);
    setPreviewUrl(URL.createObjectURL(selectedFile));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess(false);

    if (!session?.user?.id) {
      setError("Please sign in first.");
      return;
    }

    if (!file) {
      setError("Please upload a GLB model.");
      return;
    }

    if (title.trim().length < 2 || title.trim().length > 60) {
      setError("Title must contain between 2 and 60 characters.");
      return;
    }

    setLoading(true);

    try {
      const blob = await upload(
        `scenes/${session.user.id}/${file.name}`,
        file,
        {
          access: "public",
          handleUploadUrl: "/api/scenes/upload",
        }
      );

      const response = await fetch("/api/scenes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          modelUrl: blob.url,
          tags,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to create exhibition.");
      }

      setSuccess(true);
      router.push("/profile");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  if (status === "loading" || status === "unauthenticated") {
    return <main className={styles.loading}>Loading...</main>;
  }

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <span className={styles.eyebrow}>HOTEL EXHIBITION / CREATOR</span>
          <h1>Create an exhibition</h1>
          <p>
            Bring your own 3D space into the hotel. Upload a model and
            prepare your exhibition.
          </p>
        </header>

        <form className={styles.form} onSubmit={handleSubmit}>
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <span className={styles.number}>01</span>
              <div>
                <h2>Exhibition details</h2>
                <p>Give your space an identity.</p>
              </div>
            </div>

            <label className={styles.label} htmlFor="title">
              Exhibition title
            </label>
            <input
              id="title"
              className={styles.input}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="My first exhibition"
              maxLength={60}
              required
            />

            <label className={styles.label} htmlFor="description">
              Description
            </label>
            <textarea
              id="description"
              className={styles.textarea}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Tell visitors about your space..."
              maxLength={500}
              rows={4}
            />
            <span className={styles.counter}>
              {description.length}/500
            </span>

            <label className={styles.label} htmlFor="tags">
              Tags
            </label>
            <div style={{ display: "flex", gap: "8px" }}>
              <input
                id="tags"
                className={styles.input}
                style={{ flex: 1, minWidth: 0 }}
                value={tagInput}
                onChange={(event) =>
                  setTagInput(event.target.value.slice(0, MAX_TAG_LENGTH))
                }
                onKeyDown={handleTagKeyDown}
                placeholder="Architecture, Sci-Fi, Interior..."
                maxLength={MAX_TAG_LENGTH}
                disabled={tags.length >= MAX_TAGS}
              />
              <button
                type="button"
                className={styles.submit}
                onClick={addTag}
                disabled={
                  !tagInput.trim() ||
                  tags.length >= MAX_TAGS
                }
              >
                Add
              </button>
            </div>

            <div style={{ marginTop: "8px", display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {tags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => removeTag(tag)}
                  style={{
                    padding: "7px 10px",
                    color: "#e8d5b5",
                    background: "#241a12",
                    border: "1px solid #80603a",
                    cursor: "pointer",
                  }}
                >
                  {tag} ×
                </button>
              ))}
            </div>

            <span className={styles.counter}>
              {tags.length}/{MAX_TAGS} tags · Click a tag to remove it
            </span>
          </section>

          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <span className={styles.number}>02</span>
              <div>
                <h2>3D model</h2>
                <p>Upload your exhibition as a GLB file.</p>
              </div>
            </div>

            <label className={styles.uploadArea}>
              <input
                type="file"
                accept=".glb,model/gltf-binary"
                onChange={handleFileChange}
                hidden
              />
              <span className={styles.uploadIcon}>↑</span>
              <strong>
                {file ? file.name : "Choose a 3D model"}
              </strong>
              <span>
                {file
                  ? `${(file.size / (1024 * 1024)).toFixed(2)} MB`
                  : "GLB format · Maximum size 50 MB"}
              </span>
            </label>

            {previewUrl && (
              <div className={styles.previewWrapper}>
                <div className={styles.previewHeader}>
                  <span>MODEL PREVIEW</span>
                  <span>DRAG TO ROTATE · SCROLL TO ZOOM</span>
                </div>
                <div className={styles.preview}>
                  <Preview url={previewUrl} />
                </div>
              </div>
            )}
          </section>

          {error && <div className={styles.error}>{error}</div>}
          {success && (
            <div className={styles.success}>
              Exhibition saved successfully.
            </div>
          )}

          <footer className={styles.footer}>
            <span>Your exhibition will be saved as a draft.</span>
            <button
              className={styles.submit}
              type="submit"
              disabled={loading}
            >
              {loading ? "Saving..." : "Save draft"}
              <span>→</span>
            </button>
          </footer>
        </form>
      </div>
    </main>
  );
}
