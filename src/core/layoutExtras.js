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
  emergencySign: { position: [3.4, 1.9, 6.155] },                     // outside, right of the door
  wallTv: { position: [-3.3, 1.9, 5.995], rotationY: Math.PI }, // waiting area
  exitSign: { position: [0, 2.7, 5.995], rotationY: Math.PI },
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