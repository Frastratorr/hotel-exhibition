
import CorridorStructure from "./CorridorStructure";
import CorridorDoors from "./CorridorDoors";
import WallPanels from "./WallPanels";
import WallSconces from "./WallSconces";
import CeilingDetails from "./CeilingDetails";
import CorridorCarpet from "./CorridorCarpet";
import SceneArchiveDoor from "./SceneArchiveDoor";
import type { RegisteredScene } from "../scene-system/SceneRegistry";

type HotelCorridorProps = {
  scenes: RegisteredScene[];
};

export default function HotelCorridor({ scenes }: HotelCorridorProps) {
  return (
    <group>
      <CorridorStructure />
      <CorridorCarpet />
      <WallPanels />
      <CorridorDoors scenes={scenes} />
      <SceneArchiveDoor />
      <WallSconces />
      <CeilingDetails />
    </group>
  );
}
