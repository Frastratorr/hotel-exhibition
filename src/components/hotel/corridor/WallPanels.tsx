
import { CORRIDOR_CONFIG } from "./corridor.config";

export default function WallPanels() {
  const { width, length } = CORRIDOR_CONFIG.dimensions;
  const { positions, width: panelWidth, height, centerHeight, railHeight } =
    CORRIDOR_CONFIG.wallPanels;

  return (
    <group>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * (width / 2 - 0.12), 0.85, 0]}>
            <boxGeometry args={[0.06, 1.5, length - 0.2]} />
            <meshStandardMaterial
              color={CORRIDOR_CONFIG.materials.wood}
              roughness={0.65}
            />
          </mesh>

          <mesh position={[side * (width / 2 - 0.14), railHeight, 0]}>
            <boxGeometry args={[0.07, 0.09, length - 0.2]} />
            <meshStandardMaterial
              color={CORRIDOR_CONFIG.materials.brass}
              roughness={0.5}
            />
          </mesh>

          {positions.map((position) => (
            <group key={position} position={[0, 0, position]}>
              {[-panelWidth / 2, panelWidth / 2].map((z) => (
                <mesh
                  key={z}
                  position={[side * (width / 2 - 0.18), centerHeight, z]}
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
                  position={[side * (width / 2 - 0.18), centerHeight + y, 0]}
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
