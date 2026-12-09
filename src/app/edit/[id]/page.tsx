
"use client";

import { useEffect, useState, Suspense } from "react";
import { useSession } from "next-auth/react";
import { useParams, useRouter } from "next/navigation";
import { Canvas } from "@react-three/fiber";
import { Center, OrbitControls } from "@react-three/drei";
import { useHotelGLTF } from "@/lib/useHotelGLTF";
import { upload } from "@vercel/blob/client";
import styles from "@/app/create/create.module.css";

const MAX_FILE_SIZE = 50 * 1024 * 1024;

type Scene = {
  id: string;
  title: string;
  description: string;
  modelUrl: string;
};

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

export default function EditPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const sceneId = params.id;

  const [scene, setScene] = useState<Scene | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loadingScene, setLoadingScene] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login");
    }
  }, [status, router]);

  useEffect(() => {
    if (status !== "authenticated" || !sceneId) return;

    let cancelled = false;

    async function loadScene() {
      setLoadingScene(true);
      setError("");

      try {
        const response = await fetch("/api/scenes");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Unable to load exhibition.");
        }

        const foundScene = data.scenes?.find(
          (item: Scene) => item.id === sceneId
        );

        if (!foundScene) {
          throw new Error("Exhibition not found.");
        }

        if (cancelled) return;

        setScene(foundScene);
        setTitle(foundScene.title);
        setDescription(foundScene.description);
        setPreviewUrl(foundScene.modelUrl);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong."
          );
        }
      } finally {
        if (!cancelled) {
          setLoadingScene(false);
        }
      }
    }

    loadScene();

    return () => {
      cancelled = true;
    };
  }, [status, sceneId]);

  useEffect(() => {
    return () => {
      if (previewUrl?.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const selectedFile = event.target.files?.[0];

    setError("");
    setFile(null);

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

    if (!session?.user?.id || !scene) {
      setError("Please sign in first.");
      return;
    }

    if (title.trim().length < 2 || title.trim().length > 60) {
      setError("Title must contain between 2 and 60 characters.");
      return;
    }

    if (description.trim().length > 500) {
      setError("Description is too long.");
      return;
    }

    setLoading(true);

    try {
      let modelUrl = scene.modelUrl;

      if (file) {
        const blob = await upload(
          `scenes/${session.user.id}/${file.name}`,
          file,
          {
            access: "public",
            handleUploadUrl: "/api/scenes/upload",
          }
        );

        modelUrl = blob.url;
      }

      const response = await fetch(`/api/scenes/${scene.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          modelUrl,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to update exhibition.");
      }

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

  if (status === "loading" || status === "unauthenticated" || loadingScene) {
    return <main className={styles.loading}>Loading...</main>;
  }

  if (!scene) {
    return (
      <main className={styles.loading}>
        {error || "Exhibition not found."}
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <span className={styles.eyebrow}>HOTEL EXHIBITION / CREATOR</span>
          <h1>Edit exhibition</h1>
          <p>
            Update your exhibition details and 3D model.
          </p>
        </header>

        <form className={styles.form} onSubmit={handleSubmit}>
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <span className={styles.number}>01</span>
              <div>
                <h2>Exhibition details</h2>
                <p>Update your space identity.</p>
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
              maxLength={500}
              rows={4}
            />
            <span className={styles.counter}>
              {description.length}/500
            </span>
          </section>

          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <span className={styles.number}>02</span>
              <div>
                <h2>3D model</h2>
                <p>
                  Keep your current model or upload a replacement.
                </p>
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
                {file ? file.name : "Choose a replacement model"}
              </strong>
              <span>
                {file
                  ? `${(file.size / (1024 * 1024)).toFixed(2)} MB`
                  : "Current model will be kept if no file is selected"}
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

          <footer className={styles.footer}>
            <span>Your publication status will remain unchanged.</span>
            <button
              className={styles.submit}
              type="submit"
              disabled={loading}
            >
              {loading ? "Saving..." : "Save changes"}
              <span>→</span>
            </button>
          </footer>
        </form>
      </div>
    </main>
  );
}
