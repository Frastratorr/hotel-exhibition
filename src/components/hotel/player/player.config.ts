
export const PLAYER_CONFIG = {
  movement: {
    speed: 4,
    radius: 0.25,
  },

  spawn: {
    x: 0,
    y: 1,
    z: 12,
  },

  corridor: {
    minX: -1.65,
    maxX: 1.65,
    minZ: -14.65,
    maxZ: 14.65,
  },

  interaction: {
    galleryDoorId: "DR-R-003",
    gallerySceneId: "gallery-001",
    entryThreshold: 2.8,

    returnPosition: {
      x: 1.3,
      y: 1,
      z: 0,
    },

    archive: {
      entryPosition: {
        x: 0,
        y: 1,
        z: -17.5,
      },

      exitPosition: {
        x: 0,
        y: 1,
        z: -14.35,
      },

      exitThresholdOffset: 0.8,
      doorwayHalfWidth: 1,
    },
  },
};
