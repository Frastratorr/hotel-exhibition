
import { CORRIDOR_CONFIG } from "./corridor.config";

export default function CorridorCarpet() {
  const { width, length, borderColor, borderWidth, pattern } =
    CORRIDOR_CONFIG.carpet;

  return (
    <group>
      <mesh position={[0, 0.025, 0]} receiveShadow>
        <boxGeometry args={[width, 0.04, length]} />
        <meshStandardMaterial
          color={CORRIDOR_CONFIG.carpet.color}
          roughness={1}
        />
      </mesh>

      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[side * (width / 2 - borderWidth / 2), 0.05, 0]}
        >
          <boxGeometry args={[borderWidth, 0.012, length - 0.2]} />
          <meshStandardMaterial color={borderColor} roughness={0.8} />
        </mesh>
      ))}

      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[0, 0.05, side * (length / 2 - 0.1)]}
        >
          <boxGeometry args={[width - 0.05, 0.012, borderWidth]} />
          <meshStandardMaterial color={borderColor} roughness={0.8} />
        </mesh>
      ))}

      {Array.from({ length: pattern.count }, (_, index) => {
        const z = pattern.start + index * pattern.spacing;

        return (
          <group key={index} position={[0, 0.052, z]}>
            <mesh rotation={[0, Math.PI / 4, 0]}>
              <boxGeometry
                args={[
                  pattern.diamondSize,
                  0.012,
                  pattern.diamondSize,
                ]}
              />
              <meshStandardMaterial color={borderColor} roughness={0.8} />
            </mesh>

            <mesh>
              <boxGeometry
                args={[
                  pattern.centerSize,
                  0.014,
                  pattern.centerSize,
                ]}
              />
              <meshStandardMaterial
                color={CORRIDOR_CONFIG.materials.carpetCenter}
                roughness={0.8}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
