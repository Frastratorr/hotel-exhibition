
import { CORRIDOR_CONFIG } from "./corridor.config";
import { INITIAL_DOOR_REGISTRY } from "../scene-system/DoorRegistry";

export default function CorridorStructure() {
  const { width, length, wallHeight, ceilingHeight } =
    CORRIDOR_CONFIG.dimensions;

  const openingWidth = CORRIDOR_CONFIG.doors.width;
  const openingHeight = CORRIDOR_CONFIG.doors.height;

  const archiveWidth = 2;
  const archiveHeight = 3;
  const archiveWallZ = -length / 2 + 0.1;
  const archiveWallThickness = 0.2;
  const sideWidth = (width - archiveWidth) / 2;

  const sortedDoorPositions = [...new Set(
    INITIAL_DOOR_REGISTRY.map((door) => door.position[2])
  )].sort((a, b) => a - b);

  const wallSegments: { start: number; end: number }[] = [];

  let currentStart = -length / 2;

  sortedDoorPositions.forEach((position) => {
    const openingStart = position - openingWidth / 2;
    const openingEnd = position + openingWidth / 2;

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

  return (
    <group>
      <mesh position={[0, -0.1, 0]} receiveShadow>
        <boxGeometry args={[width, 0.2, length]} />
        <meshStandardMaterial
          color={CORRIDOR_CONFIG.materials.floor}
          roughness={0.75}
        />
      </mesh>

      <mesh position={[0, ceilingHeight - 0.1, 0]}>
        <boxGeometry args={[width, 0.2, length]} />
        <meshStandardMaterial
          color={CORRIDOR_CONFIG.materials.ceiling}
          roughness={0.9}
          side={2}
        />
      </mesh>

      {[-1, 1].map((side) => (
        <group key={side}>
          {wallSegments.map((segment, index) => {
            const segmentLength = segment.end - segment.start;
            const segmentCenter = (segment.start + segment.end) / 2;

            return (
              <mesh
                key={`${side}-segment-${index}`}
                position={[
                  side * (width / 2),
                  wallHeight / 2,
                  segmentCenter,
                ]}
              >
                <boxGeometry args={[0.2, wallHeight, segmentLength]} />
                <meshStandardMaterial
                  color={CORRIDOR_CONFIG.materials.walls}
                  roughness={0.9}
                />
              </mesh>
            );
          })}

          {sortedDoorPositions.map((position) => (
            <mesh
              key={`${side}-door-${position}`}
              position={[
                side * (width / 2),
                openingHeight + (wallHeight - openingHeight) / 2,
                position,
              ]}
            >
              <boxGeometry
                args={[
                  0.2,
                  wallHeight - openingHeight,
                  openingWidth,
                ]}
              />
              <meshStandardMaterial
                color={CORRIDOR_CONFIG.materials.walls}
                roughness={0.9}
              />
            </mesh>
          ))}
        </group>
      ))}

      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[
            side * (archiveWidth / 2 + sideWidth / 2),
            wallHeight / 2,
            archiveWallZ,
          ]}
        >
          <boxGeometry
            args={[sideWidth, wallHeight, archiveWallThickness]}
          />
          <meshStandardMaterial
            color={CORRIDOR_CONFIG.materials.endWall}
            roughness={0.85}
          />
        </mesh>
      ))}

      <mesh
        position={[
          0,
          archiveHeight + (wallHeight - archiveHeight) / 2,
          archiveWallZ,
        ]}
      >
        <boxGeometry
          args={[
            archiveWidth,
            wallHeight - archiveHeight,
            archiveWallThickness,
          ]}
        />
        <meshStandardMaterial
          color={CORRIDOR_CONFIG.materials.endWall}
          roughness={0.85}
        />
      </mesh>
    </group>
  );
}
