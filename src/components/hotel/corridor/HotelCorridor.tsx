
import CorridorStructure from "./CorridorStructure";
import CorridorDoors from "./CorridorDoors";
import WallPanels from "./WallPanels";
import WallSconces from "./WallSconces";
import CeilingDetails from "./CeilingDetails";
import CorridorCarpet from "./CorridorCarpet";
import SceneArchiveDoor from "./SceneArchiveDoor";

export default function HotelCorridor() {
  return (
    <group>
      <CorridorStructure />
      <CorridorCarpet />
      <WallPanels />
      <CorridorDoors />
      <SceneArchiveDoor />
      <WallSconces />
      <CeilingDetails />
    </group>
  );
}
