// Owner: Team leader. Floor plan for the added departments (emergency, radiology, nurses'
// station, signage, safety and ward extras). It lives in its own file so the shared
// core/layout.js (Member 2) stays untouched and nobody gets a merge conflict.
// Same conventions as layout.js: 1 unit = 1 metre, +Y up, +Z towards the entrance.
//
// Wall-mounted objects: the origin is ON the wall surface and local +Z points into the room,
//   so rotationY = 0 on the back wall, PI on the front wall, PI/2 on the left wall and
//   -PI/2 on the right wall. Inner wall faces: x = -7 / +7, z = -6 / +6.
export const EXTRA_LAYOUT = {
  // ---- Emergency / triage bay (front right: x 2.2 to 6.0, z 1.7 to 4.8) --------------------
  stretcher: { position: [4.3, 0, 3.3] },
  crashCart: { position: [5.35, 0, 2.55], rotationY: -Math.PI / 2 },
  oxygenCylinder: { position: [3.45, 0, 2.35] },
  triageCurtains: { position: [4.2, 0, 3.2] },

  // ---- Radiology / imaging (back left: x -6.2 to 0.2, z -5.9 to -2.3) ----------------------
  ctScanner: { position: [-4.2, 0, -5.0] },
  boothPartition: { position: [-1.0, 0, -4.55] },
  controlConsole: { position: [-0.5, 0, -4.55], rotationY: Math.PI / 2 },
  xrayViewer: { position: [-0.55, 1.75, -5.995] },

  // ---- Nurses' station (centre left) ---------------------------------------------------------
  nursesStation: { position: [-0.6, 0, 1.3] },
  stationSign: { position: [-0.6, 2.5, 1.3] },

  // ---- Signage and wayfinding ------------------------------------------------------------------
  hospitalSign: { position: [0, 2.72, 6.155] },                       // outside, above the door
  crossEmblem: { position: [-3.4, 1.9, 6.155] },                     // outside, left of the door
  emergencySign: { position: [3.0, 1.9, 6.155] },                     // outside, left of the emergency doors
  wallTv: { position: [-3.3, 1.9, 5.995], rotationY: Math.PI }, // waiting area
  exitSign: { position: [0, 2.7, 5.995], rotationY: Math.PI },
  receptionSign: { position: [-4.0, 2.5, 2.0] },                       // hangs over the reception desk
  directionA: { position: [0, 2.62, 3.9] },                         // hanging, faces the entrance
  directionB: { position: [0, 2.62, -0.3] },
  wayfinding: { position: [0, 0, 0] },                              // floor lines, built in world coordinates

  // ---- Safety ------------------------------------------------------------------------------------
  sanitizerDoor: { position: [1.35, 1.25, 5.995], rotationY: Math.PI },
  sanitizerWard: { position: [0.9, 1.25, -5.995] },
  sanitizerLobby: { position: [-6.995, 1.25, 2.7], rotationY: Math.PI / 2 },
  sharps: { position: [6.995, 1.2, 1.2], rotationY: -Math.PI / 2 },
  extinguisher: { position: [-1.6, 0, 5.995], rotationY: Math.PI },
  alarmPoint: { position: [-2.1, 1.3, 5.995], rotationY: Math.PI },
  aedCabinet: { position: [2.2, 1.35, 5.995], rotationY: Math.PI },
  bioBinEmergency: { position: [5.55, 0, 4.35] },
  bioBinWard: { position: [6.45, 0, -2.0] },

  // ---- Inpatient ward extras (around the bed of Member 6) ---------------------------------------
  overbedTable: { position: [4.4, 0, -3.8] },
  patientMonitor: { position: [2.55, 0, -3.4] },
  bedHeadPanel: { position: [3.5, 1.5, -5.995] },
};

export function placeExtra(object, key) {
  const { position, rotationY = 0 } = EXTRA_LAYOUT[key];
  object.position.set(...position);
  object.rotation.y = rotationY;
  return object;
}

// ---- Site: the whole hospital including the annex and the grounds -------------------------------
// Camera targets may roam inside these bounds (see the 3-line patch for camera/navigation.js).
export const SITE = { minX: -17, maxX: 17, minZ: -17, maxZ: 19 };

// ---- Annex (north wing): a corridor along the back of the main building and five rooms -------------
// The corridor is x -13..13, z -6.15..-8.325. The rooms sit behind it, z -8.475..-14.425.
// Every room is built in its own local frame: origin = middle of the floor, +Z = towards the
// corridor door (south), +X = east. world position = roomOrigin + local position.
export const ANNEX = {
  height: 3.2,
  wall: 0.15,
  xLines: [-13, -8.5, -3.5, 2.5, 7, 13],  // centre lines of the walls between the rooms
  zCorridorWall: -6.075,                  // same line as the back wall of the main building
  zDivider: -8.4,                         // wall between corridor and rooms
  zNorth: -14.5,                          // north outer wall
  roomCentreZ: -11.45,
  rooms: {
    maternity: { x0: -13, x1: -8.5, doorAt: -10.75, doorWidth: 1.2, label: 'MATERNITY', colour: 0xf8bbd0, sign: '#ad1457' },
    pharmacy: { x0: -8.5, x1: -3.5, doorAt: -6.0, doorWidth: 1.2, label: 'PHARMACY', colour: 0xc8e6c9, sign: '#2e7d32' },
    theatre: { x0: -3.5, x1: 2.5, doorAt: -0.5, doorWidth: 1.8, label: 'OPERATING THEATRE', colour: 0xb2dfdb, sign: '#00695c' },
    sterile: { x0: 2.5, x1: 7, doorAt: 4.75, doorWidth: 1.2, label: 'STERILE SUPPLY', colour: 0xcfd8dc, sign: '#455a64' },
    lab: { x0: 7, x1: 13, doorAt: 10.0, doorWidth: 1.2, label: 'LABORATORY', colour: 0xd1c4e9, sign: '#4527a0' },
  },
};

export const roomOrigin = (key) => {
  const { x0, x1 } = ANNEX.rooms[key];
  return [(x0 + x1) / 2, 0, ANNEX.roomCentreZ];
};

// Puts a room group where its room is
export function placeRoom(group, key) {
  group.position.set(...roomOrigin(key));
  return group;
}

// Door from the main building into the corridor (cut into its back wall) and the emergency entrance
// (cut into its front wall).
export const MAIN_DOORS = {
  toCorridor: { wall: 'wall-back', at: 6.0, width: 1.4, top: 2.3 },
  emergency: { wall: 'wall-front', at: 5.0, width: 1.8, top: 2.3 },
};