
export type DoorSide = "left" | "right";

export type RegisteredDoor = {
  id: string;
  side: DoorSide;
  index: number;
  position: [number, number, number];
};

export const INITIAL_DOOR_REGISTRY: RegisteredDoor[] = [
  ...[-12, -6, 0, 6, 12].map((z, index) => ({
    id: `DR-L-${String(index + 1).padStart(3, "0")}`,
    side: "left" as const,
    index: index + 1,
    position: [-2, 0, z] as [number, number, number],
  })),
  ...[-12, -6, 0, 6, 12].map((z, index) => ({
    id: `DR-R-${String(index + 1).padStart(3, "0")}`,
    side: "right" as const,
    index: index + 1,
    position: [2, 0, z] as [number, number, number],
  })),
];

export function getDoorById(
  doors: RegisteredDoor[],
  doorId: string
): RegisteredDoor | undefined {
  return doors.find((door) => door.id === doorId);
}
