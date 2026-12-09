
"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Center, Html, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { useHotelGLTF } from "@/lib/useHotelGLTF";

function PreviewModel({ url }: { url: string }) {
  const { scene } = useHotelGLTF(url);

  const model = useMemo(() => {
    const clone = scene.clone(true);

    clone.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.castShadow = true;
        object.receiveShadow = true;
      }
    });

    const bounds = new THREE.Box3().setFromObject(clone);
    const size = bounds.getSize(new THREE.Vector3());
    const maxDimension = Math.max(size.x, size.y, size.z);

    if (maxDimension > 0) {
      clone.scale.setScalar(3 / maxDimension);
    }

    return clone;
  }, [scene]);

  return (
    <Center>
      <primitive object={model} />
    </Center>
  );
}

function PreviewFallback() {
  return (
    <Html center>
      <span
        style={{
          color: "#b58a4d",
          fontSize: "9px",
          letterSpacing: "2px",
          whiteSpace: "nowrap",
        }}
      >
        LOADING PREVIEW
      </span>
    </Html>
  );
}

type ScenePreviewProps = {
  url: string;
  height?: number;
  autoRotate?: boolean;
};

export default function ScenePreview({
  url,
  height = 170,
  autoRotate = false,
}: ScenePreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const element = containerRef.current;

    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      {
        rootMargin: "200px",
        threshold: 0,
      }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{
        width: "100%",
        height: `${height}px`,
        overflow: "hidden",
        background:
          "radial-gradient(circle at 50% 40%, #38291c 0%, #17110d 75%)",
        border: "1px solid #493326",
        boxSizing: "border-box",
      }}
    >
      {isVisible && (
        <Canvas
          camera={{ position: [0, 1.5, 5], fov: 40 }}
          dpr={autoRotate ? [1, 1.5] : 1}
          gl={{ antialias: true, alpha: true }}
          frameloop={autoRotate ? "always" : "demand"}
        >
          <ambientLight intensity={1.2} />
          <directionalLight position={[3, 5, 4]} intensity={2} />
          <directionalLight position={[-3, 2, -3]} intensity={0.8} />

          <Suspense fallback={<PreviewFallback />}>
            <PreviewModel url={url} />
          </Suspense>

          {autoRotate && (
            <OrbitControls
              enablePan={false}
              enableZoom={false}
              autoRotate
              autoRotateSpeed={1.2}
            />
          )}
        </Canvas>
      )}
    </div>
  );
}
