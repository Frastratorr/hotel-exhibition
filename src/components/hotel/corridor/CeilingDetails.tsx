
import { CORRIDOR_CONFIG } from "./corridor.config";

export default function CeilingDetails() {
  const { width, length, ceilingHeight } = CORRIDOR_CONFIG.dimensions;
  const {
    sideOffset,
    edgeOffset,
    crossPositions,
    crossOffset,
    innerOffset,
  } = CORRIDOR_CONFIG.ceiling;

  return (
    <group>
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[side * sideOffset, ceilingHeight - 0.23, 0]}
        >
          <boxGeometry args={[0.08, 0.045, length - 0.4]} />
          <meshStandardMaterial
            color={CORRIDOR_CONFIG.materials.brass}
            metalness={0.45}
            roughness={0.55}
          />
        </mesh>
      ))}

      {[-length / 2 + edgeOffset, length / 2 - edgeOffset].map((z) => (
        <mesh
          key={z}
          position={[0, ceilingHeight - 0.23, z]}
        >
          <boxGeometry args={[width - 0.3, 0.045, 0.08]} />
          <meshStandardMaterial
            color={CORRIDOR_CONFIG.materials.brass}
            metalness={0.45}
            roughness={0.55}
          />
        </mesh>
      ))}

      {crossPositions.map((z) => (
        <group key={z}>
          {[-1, 1].map((side) => (
            <mesh
              key={side}
              position={[side * innerOffset, ceilingHeight - 0.235, z]}
            >
              <boxGeometry args={[0.055, 0.04, 4.8]} />
              <meshStandardMaterial
                color={CORRIDOR_CONFIG.materials.brass}
                roughness={0.6}
              />
            </mesh>
          ))}

          {[-1, 1].map((side) => (
            <mesh
              key={side}
              position={[0, ceilingHeight - 0.235, z + side * crossOffset]}
            >
              <boxGeometry args={[width - 0.85, 0.04, 0.055]} />
              <meshStandardMaterial
                color={CORRIDOR_CONFIG.materials.brass}
                roughness={0.6}
              />
            </mesh>
          ))}

          <mesh position={[0, ceilingHeight - 0.245, z]}>
            <boxGeometry args={[0.18, 0.035, 0.18]} />
            <meshStandardMaterial
              color={CORRIDOR_CONFIG.materials.brass}
              metalness={0.6}
              roughness={0.4}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
