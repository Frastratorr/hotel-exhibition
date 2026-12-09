
import { CORRIDOR_CONFIG } from "./corridor.config";
import { INITIAL_DOOR_REGISTRY } from "../scene-system/DoorRegistry";

export default function WallPanels() {
  const { width, length } = CORRIDOR_CONFIG.dimensions;
  const {
    positions,
    width: panelWidth,
    height,
    centerHeight,
    railHeight,
  } = CORRIDOR_CONFIG.wallPanels;

  const openingWidth = CORRIDOR_CONFIG.doors.width;
  const openingClearance = 0.04;
  const openingHalfWidth = openingWidth / 2 + openingClearance;

  const sortedDoorPositions = [...INITIAL_DOOR_REGISTRY]
    .map((door) => door.position[2])
    .sort((a, b) => a - b);

  const wallSegments: { start: number; end: number }[] = [];

  let currentStart = -length / 2;

  sortedDoorPositions.forEach((position) => {
    const openingStart = position - openingHalfWidth;
    const openingEnd = position + openingHalfWidth;

    if (openingStart > currentStart) {
      wallSegments.push({
        start: currentStart,
        end: openingStart,
      });
    }

    currentStart = openingEnd;
  });

  if (currentStart < length / 2) {
    wallSegments.push({
      start: currentStart,
      end: length / 2,
    });
  }

  const availablePanelPositions = positions.filter((position) =>
    sortedDoorPositions.every(
      (doorPosition) =>
        Math.abs(position - doorPosition) >=
        openingHalfWidth + panelWidth / 2
    )
  );

  return (
    <group>
      {[-1, 1].map((side) => (
        <group key={side}>
          {wallSegments.map((segment, index) => {
            const segmentLength = segment.end - segment.start;
            const segmentCenter = (segment.start + segment.end) / 2;

            return (
              <group key={index}>
                <mesh
                  position={[
                    side * (width / 2 - 0.12),
                    0.85,
                    segmentCenter,
                  ]}
                >
                  <boxGeometry args={[0.06, 1.5, segmentLength]} />
                  <meshStandardMaterial
                    color={CORRIDOR_CONFIG.materials.wood}
                    roughness={0.65}
                  />
                </mesh>

                <mesh
                  position={[
                    side * (width / 2 - 0.14),
                    railHeight,
                    segmentCenter,
                  ]}
                >
                  <boxGeometry args={[0.07, 0.09, segmentLength]} />
                  <meshStandardMaterial
                    color={CORRIDOR_CONFIG.materials.brass}
                    roughness={0.5}
                  />
                </mesh>
              </group>
            );
          })}

          {availablePanelPositions.map((position) => (
            <group key={position} position={[0, 0, position]}>
              {[-panelWidth / 2, panelWidth / 2].map((z) => (
                <mesh
                  key={z}
                  position={[
                    side * (width / 2 - 0.18),
                    centerHeight,
                    z,
                  ]}
                >
                  <boxGeometry args={[0.07, height, 0.07]} />
                  <meshStandardMaterial
                    color={CORRIDOR_CONFIG.materials.brass}
                    roughness={0.5}
                  />
                </mesh>
              ))}

              {[-height / 2, height / 2].map((y) => (
                <mesh
                  key={y}
                  position={[
                    side * (width / 2 - 0.18),
                    centerHeight + y,
                    0,
                  ]}
                >
                  <boxGeometry args={[0.07, 0.07, panelWidth]} />
                  <meshStandardMaterial
                    color={CORRIDOR_CONFIG.materials.brass}
                    roughness={0.5}
                  />
                </mesh>
              ))}
            </group>
          ))}
        </group>
      ))}
    </group>
  );
}
