
export const CORRIDOR_CONFIG = {
  dimensions: {
    width: 4,
    length: 30,
    wallHeight: 3.5,
    ceilingHeight: 3.7,
  },

  doors: {
    positions: [-12, -6, 0, 6, 12],
    width: 1.55,
    height: 2.7,
    frame: {
      width: 0.12,
      color: "#a17a4f",
    },
    panels: {
      positions: [0.85, 2.0],
      width: 1.15,
      height: 0.8,
    },
    handle: {
      height: 1.35,
      offset: 0.52,
      radius: 0.065,
    },
  },

  wallPanels: {
    positions: [-14, -9, -3, 3, 9, 14],
    width: 1.35,
    height: 1.15,
    centerHeight: 0.85,
    railHeight: 1.62,
  },

  sconces: {
    positions: [-9, -3, 3, 9],
    height: 2.65,
    intensity: 12,
    color: "#ffca8a",
    distance: 5,
  },

  ceiling: {
    sideOffset: 1.82,
    edgeOffset: 0.3,
    crossPositions: [-12, -6, 0, 6, 12],
    crossOffset: 2.4,
    innerOffset: 1.55,
  },

  carpet: {
    width: 2.5,
    length: 26,
    color: "#4b2024",
    borderColor: "#c19a5b",
    borderWidth: 0.055,
    pattern: {
      count: 19,
      start: -11.4,
      spacing: 1.25,
      diamondSize: 0.28,
      centerSize: 0.12,
    },
  },

  materials: {
    floor: "#34251d",
    ceiling: "#8b7259",
    walls: "#80644d",
    wood: "#302016",
    door: "#3b2418",
    brass: "#a17a4f",
    doorPanel: "#24160f",
    handle: "#c5a36b",
    carpetCenter: "#e0bd7d",
    endWall: "#493326",
  },
};
