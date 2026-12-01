
import { CORRIDOR_CONFIG } from "./corridor.config";

export default function WallSconces() {
  const { width } = CORRIDOR_CONFIG.dimensions;
  const { positions, height, intensity, color } =
    CORRIDOR_CONFIG.sconces;

  return (
    <group>
      {[-1, 1].map((side) =>
        positions.map((position) => (
          <group
            key={`${side}-${position}`}
            position={[0, 0, position]}
          >
            <mesh
              position={[side * (width / 2 - 0.15), height - 0.1, 0]}
              rotation={[0, 0, Math.PI / 2]}
            >
              <cylinderGeometry args={[0.14, 0.14, 0.07, 24]} />
              <meshStandardMaterial
                color={CORRIDOR_CONFIG.materials.brass}
                metalness={0.8}
                roughness={0.3}
              />
            </mesh>

            <mesh
              position={[side * (width / 2 - 0.3), height - 0.1, 0]}
            >
              <boxGeometry args={[0.25, 0.045, 0.045]} />
              <meshStandardMaterial
                color={CORRIDOR_CONFIG.materials.brass}
                metalness={0.8}
                roughness={0.3}
              />
            </mesh>

            <mesh
              position={[side * (width / 2 - 0.45), height, 0]}
            >
              <sphereGeometry args={[0.13, 24, 24]} />
              <meshStandardMaterial
                color="#ffe0ad"
                emissive={color}
                emissiveIntensity={1.4}
                roughness={0.25}
              />
            </mesh>

            <pointLight
              position={[side * (width / 2 - 0.5), height, 0]}
              intensity={intensity}
              color={color}
              distance={5}
              decay={2}
            />
          </group>
        ))
      )}
    </group>
  );
}
