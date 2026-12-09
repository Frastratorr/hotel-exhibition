
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { CORRIDOR_CONFIG } from "./corridor.config";
import { INITIAL_DOOR_REGISTRY } from "../scene-system/DoorRegistry";
import type { RegisteredScene } from "../scene-system/SceneRegistry";

type CorridorDoorsProps = {
  scenes: RegisteredScene[];
};

export default function CorridorDoors({ scenes }: CorridorDoorsProps) {
  const { camera } = useThree();

  const { width } = CORRIDOR_CONFIG.dimensions;
  const {
    width: doorWidth,
    height,
    frame,
    panels,
    handle,
  } = CORRIDOR_CONFIG.doors;

  const [selectedDoor, setSelectedDoor] = useState<string | null>(null);
  const [openedDoors, setOpenedDoors] = useState<Record<string, boolean>>({});

  const selectedDoorRef = useRef<string | null>(null);
  const openedDoorsRef = useRef(openedDoors);
  const doorRefs = useRef<Record<string, THREE.Group | null>>({});
  const promptRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const promptScales = useRef<Record<string, number>>({});

  const outlineGeometry = useMemo(
    () =>
      new THREE.EdgesGeometry(
        new THREE.BoxGeometry(0.16, height + 0.04, doorWidth + 0.04)
      ),
    [height, doorWidth]
  );

  const doorAssignments = useMemo(
    () =>
      INITIAL_DOOR_REGISTRY.map((door) => ({
        ...door,
        scene: scenes.find(
          (scene) =>
            scene.doorId === door.id &&
            scene.status === "published"
        ),
      })),
    [scenes]
  );

  useEffect(() => {
    openedDoorsRef.current = openedDoors;

    doorAssignments.forEach((door) => {
      window.dispatchEvent(
        new CustomEvent("hotel-door-state", {
          detail: {
            id: door.id,
            doorId: door.id,
            sceneId: door.scene?.id ?? null,
            open: openedDoors[door.id] ?? false,
          },
        })
      );
    });
  }, [openedDoors, doorAssignments]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code !== "KeyE" || event.repeat) return;

      const id = selectedDoorRef.current;

      if (!id) return;

      const door = doorAssignments.find((item) => item.id === id);

      if (!door?.scene) return;

      setOpenedDoors((current) => ({
        ...current,
        [id]: !(current[id] ?? false),
      }));
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [doorAssignments]);

  useFrame((_, delta) => {
    let closestId: string | null = null;
    let closestDistance = 1.8;

    const cameraWorldPosition = new THREE.Vector3();
    camera.getWorldPosition(cameraWorldPosition);

    doorAssignments.forEach((door) => {
      const side = door.side === "left" ? -1 : 1;
      const position = door.position[2];
      const id = door.id;
      const doorX = side * (width / 2 - 0.18);

      const distance = Math.hypot(
        cameraWorldPosition.x - doorX,
        cameraWorldPosition.z - position
      );

      if (door.scene && distance < closestDistance) {
        closestDistance = distance;
        closestId = id;
      }

      const doorGroup = doorRefs.current[id];

      if (doorGroup) {
        const targetAngle = openedDoorsRef.current[id]
          ? -side * Math.PI / 2
          : 0;

        doorGroup.rotation.y = THREE.MathUtils.damp(
          doorGroup.rotation.y,
          targetAngle,
          6,
          delta
        );
      }

      const prompt = promptRefs.current[id];

      if (prompt) {
        const targetScale =
          selectedDoorRef.current === id
            ? THREE.MathUtils.clamp(1.8 - distance * 0.45, 0.65, 1)
            : 0;

        const currentScale = promptScales.current[id] ?? 0;

        const nextScale = THREE.MathUtils.damp(
          currentScale,
          targetScale,
          10,
          delta
        );

        promptScales.current[id] = nextScale;
        prompt.style.transform = `scale(${nextScale})`;
        prompt.style.opacity = String(nextScale);
      }
    });

    if (selectedDoorRef.current !== closestId) {
      selectedDoorRef.current = closestId;
      setSelectedDoor(closestId);
    }
  });

  return (
    <group>
      {doorAssignments.map((door) => {
        const side = door.side === "left" ? -1 : 1;
        const position = door.position[2];
        const id = door.id;
        const scene = door.scene;
        const doorX = side * (width / 2 - 0.18);
        const isSelected = selectedDoor === id;

        return (
          <group key={id}>
            <group position={[doorX, 0, position]}>
              <mesh
                position={[
                  -side * 0.01,
                  height / 2,
                  -doorWidth / 2 - 0.085,
                ]}
              >
                <boxGeometry args={[frame.width, height + 0.2, frame.width]} />
                <meshStandardMaterial color={frame.color} roughness={0.5} />
              </mesh>

              <mesh
                position={[
                  -side * 0.01,
                  height / 2,
                  doorWidth / 2 + 0.085,
                ]}
              >
                <boxGeometry args={[frame.width, height + 0.2, frame.width]} />
                <meshStandardMaterial color={frame.color} roughness={0.5} />
              </mesh>

              <mesh position={[-side * 0.01, height + 0.14, 0]}>
                <boxGeometry args={[frame.width, frame.width, doorWidth + 0.29]} />
                <meshStandardMaterial color={frame.color} roughness={0.5} />
              </mesh>

              <mesh position={[-side * 0.01, -0.04, 0]}>
                <boxGeometry args={[frame.width, frame.width, doorWidth + 0.29]} />
                <meshStandardMaterial color={frame.color} roughness={0.5} />
              </mesh>

              <group
                ref={(element) => {
                  doorRefs.current[id] = element;
                }}
                position={[0, 0, -doorWidth / 2]}
              >
                <mesh position={[0, height / 2, doorWidth / 2]}>
                  <boxGeometry args={[0.12, height, doorWidth]} />
                  <meshStandardMaterial
                    color={CORRIDOR_CONFIG.materials.door}
                    roughness={0.65}
                  />
                </mesh>

                {panels.positions.map((y) => (
                  <mesh
                    key={y}
                    position={[-side * 0.075, y, doorWidth / 2]}
                  >
                    <boxGeometry args={[0.035, panels.height, panels.width]} />
                    <meshStandardMaterial
                      color={CORRIDOR_CONFIG.materials.doorPanel}
                      roughness={0.55}
                    />
                  </mesh>
                ))}

                <mesh
                  position={[
                    -side * 0.15,
                    handle.height,
                    doorWidth / 2 + handle.offset,
                  ]}
                >
                  <sphereGeometry args={[handle.radius, 16, 16]} />
                  <meshStandardMaterial
                    color={CORRIDOR_CONFIG.materials.handle}
                    metalness={0.8}
                    roughness={0.25}
                  />
                </mesh>

                {isSelected && (
                  <lineSegments
                    geometry={outlineGeometry}
                    position={[
                      -side * 0.075,
                      height / 2,
                      doorWidth / 2,
                    ]}
                  >
                    <lineBasicMaterial
                      color="white"
                      transparent
                      opacity={0.95}
                    />
                  </lineSegments>
                )}
              </group>
            </group>

            <Html
              position={[doorX - side * 0.3, 2.05, position]}
              center
              distanceFactor={5}
              style={{
                pointerEvents: "none",
                width: "max-content",
              }}
            >
              <div
                ref={(element) => {
                  promptRefs.current[id] = element;
                }}
                style={{
                  padding: "7px 11px",
                  background: "rgba(15, 12, 10, 0.88)",
                  border: "1px solid rgba(255,255,255,0.65)",
                  borderRadius: "2px",
                  color: "#fff",
                  fontSize: "9px",
                  letterSpacing: "1.5px",
                  whiteSpace: "nowrap",
                  fontFamily: "Arial, sans-serif",
                  opacity: 0,
                  transform: "scale(0)",
                  transformOrigin: "center center",
                  willChange: "transform, opacity",
                  textAlign: "center",
                }}
              >
                {scene && (
                  <>
                    <div>
                      PRESS E TO {openedDoors[id] ? "CLOSE" : "OPEN"}
                    </div>

                    <div
                      style={{
                        marginTop: "5px",
                        color: "#d5b47a",
                        fontSize: "8px",
                      }}
                    >
                      {scene.title.toUpperCase()}
                    </div>
                  </>
                )}
              </div>
            </Html>
          </group>
        );
      })}
    </group>
  );
}
