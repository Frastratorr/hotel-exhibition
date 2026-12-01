
import CorridorStructure from "./CorridorStructure";
import CorridorDoors from "./CorridorDoors";
import WallPanels from "./WallPanels";
import WallSconces from "./WallSconces";
import CeilingDetails from "./CeilingDetails";
import CorridorCarpet from "./CorridorCarpet";

export default function HotelCorridor() {
  return (
    <group>
      <CorridorStructure />
      <CorridorCarpet />
      <WallPanels />
      <CorridorDoors />
      <WallSconces />
      <CeilingDetails />
    </group>
  );
}
