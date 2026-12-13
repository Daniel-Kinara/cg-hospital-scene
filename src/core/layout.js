// SHARED FLOOR PLAN. Units: 1 = 1 metre. Owner: Scene architect (Member 2).
// Origin = centre of the floor. +X = right, +Y = up, +Z = towards the entrance.
// Change a number only after telling the team in the group chat.
export const ROOM = { width: 14, depth: 12, height: 3.2, wallThickness: 0.15 };

// Doorway in the front wall (centred at x = 0). Used by scene/room.js and models/fixtures.js
export const DOOR = { width: 1.8, height: 2.3 };

// position = [x, y, z]; rotationY in radians (0 = object faces +Z)
export const LAYOUT = {
  // Member 5: reception (front left)
  receptionDesk: { position: [-4, 0, 2] },
  computer: { position: [-4, 1.1, 2] },
  staffChair: { position: [-4, 0, 1.1] },
  waitingSeats: { position: [-5.8, 0, 4.2], rotationY: Math.PI / 2 },
  coffeeTable: { position: [-4.4, 0, 4.2] },
  // Member 6: clinical (back right)
  hospitalBed: { position: [3.5, 0, -3.8] },
  ivStand: { position: [2.4, 0, -4.6] },
  medicalTrolley: { position: [5.4, 0, -3] },
  wheelchair: { position: [1.5, 0, -1], rotationY: -Math.PI / 4 },
  // Member 7: fixtures
  cabinet: { position: [-6.5, 0, -2], rotationY: Math.PI / 2 },
  waterDispenser: { position: [-6.5, 0, 0.3], rotationY: Math.PI / 2 },
  signboard: { position: [-4, 2.5, -5.85] },
  plant: { position: [6.3, 0, 5.2] },
  door: { position: [0, 0, 6] },
  // Member 8: ward details
  bedsideLocker: { position: [4.9, 0, -4.8] },
  curtain: { position: [1.7, 0, -3.8], rotationY: Math.PI / 2 },
  sink: { position: [6.65, 0, -0.8], rotationY: -Math.PI / 2 },
  wasteBin: { position: [6.5, 0, 0.3] },
  // Member 9: wall and ceiling details
  wallClock: { position: [0, 2.4, -5.9] },
  noticeBoard: { position: [-2, 1.6, -5.9] },
  ceilingLights: { position: [0, 3.15, 0] },
  ceilingFan: { position: [0, 3.0, -1.5] },
};

// Windows are shared by Member 2 (openings) and Member 9 (blinds)
export const WINDOWS = [
  { wall: 'right', centre: [7, 1.7, -3], width: 2, height: 1.2 },
  { wall: 'right', centre: [7, 1.7, 3], width: 2, height: 1.2 },
];