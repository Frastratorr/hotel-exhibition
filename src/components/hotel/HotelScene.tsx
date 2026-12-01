
import { Canvas } from "@react-three/fiber";
import { PointerLockControls } from "@react-three/drei";
import { Physics } from "@react-three/rapier";
import HotelCorridor from "./corridor/HotelCorridor";
import Room from "./rooms/Room";
import Player from "./player/Player";

function HotelLighting() {
  return (
    <>
      <ambientLight intensity={0.65} />
      <hemisphereLight args={["#ffe4c4", "#302018", 0.7]} />
      <directionalLight position={[0, 8, 8]} intensity={0.8} />
    </>
  );
}

export default function HotelScene() {
  return (
    <Canvas
      shadows
      camera={{
        position: [0, 2, 12],
        fov: 75,
        near: 0.1,
        far: 100,
      }}
    >
      <color attach="background" args={["#100b08"]} />

      <HotelLighting />

      <Physics gravity={[0, -9.81, 0]}>
        <HotelCorridor />
        <Room />
        <Player />
      </Physics>

      <PointerLockControls />
    </Canvas>
  );
}
