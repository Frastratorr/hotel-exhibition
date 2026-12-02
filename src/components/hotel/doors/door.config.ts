export type DoorConfig = {
  id: string;
  position: [number, number, number];
  width: number;
  height: number;
  thickness: number;
  openRotation: number;
  openDirection: 1 | -1;
};

export const DOOR_CONFIG = {
  animation: {
    duration: 0.8,
  },

  interaction: {
    distance: 3,
    key: "KeyE",
  },

  dimensions: {
    width: 1.55,
    height: 2.7,
    thickness: 0.12,
  },
};