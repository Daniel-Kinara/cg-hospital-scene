// Owner: Team leader. Members should not need to edit this file.
import * as THREE from 'three';
import './style.css';
import { createContext } from './core/context.js';
import { buildRoom } from './scene/room.js';
import { buildReception } from './models/reception.js';
import { buildClinical } from './models/clinical.js';
import { buildFixtures } from './models/fixtures.js';
import { buildWard } from './models/ward.js';
import { buildWallCeiling } from './models/wallCeiling.js';
// Added departments (team leader)
import { buildEmergency } from './models/emergency.js';
import { buildRadiology } from './models/radiology.js';
import { buildNursesStation } from './models/nursesStation.js';
import { buildSignage } from './models/signage.js';
import { buildSafety } from './models/safety.js';
import { buildWardExtras } from './models/wardExtras.js';
import { buildAnnex, openMainBuildingWalls } from './scene/annex.js';
import { buildPharmacy } from './models/pharmacy.js';
import { buildTheatre } from './models/theatre.js';
import { buildLaboratory } from './models/laboratory.js';
import { buildSterileSupply } from './models/sterileSupply.js';
import { buildMaternity } from './models/maternity.js';
import { buildAmbulanceBay } from './models/ambulanceBay.js';
import { buildSite } from './scene/site.js';
import { buildClinicalRooms } from './scene/clinicalRooms.js';
import { setupNavigation } from './camera/navigation.js';
import { setupProjection } from './camera/projection.js';
import { setupLighting } from './lighting/lighting.js';
import { setupInterface } from './ui/interface.js';
import { setupAnimations } from './animation/animations.js';
import { setupStats } from './ui/stats.js';
import { setupExtrasAnimation } from './animation/extrasAnimation.js';
import { setupViewTools } from './ui/viewTools.js';

const ctx = createContext(document.getElementById('app'));

// Scene hierarchy: hospital > zone > object > parts
ctx.world.add(
  buildRoom(),
  buildReception(),
  buildClinical(),
  buildFixtures(),
  buildWard(),
  buildWallCeiling(),
  buildEmergency(),
  buildRadiology(),
  buildNursesStation(),
  buildSignage(),
  buildSafety(),
  buildWardExtras(),
  buildAnnex(),
  buildPharmacy(),
  buildTheatre(),
  buildLaboratory(),
  buildSterileSupply(),
  buildMaternity(),
  buildAmbulanceBay(),
  buildSite(),
  buildClinicalRooms(),
);
// Member 7's board says RECEPTION but is mounted above the radiology scanner: remove it
// (signage.js adds a proper RECEPTION sign over the desk). Delete createSignboard() from fixtures.js later.
ctx.world.getObjectByName('Signboard')?.removeFromParent();
openMainBuildingWalls(ctx.world); // doorways: back wall to the corridor, front wall to the emergency entrance

[setupNavigation, setupProjection, setupLighting, setupInterface, setupAnimations,
  setupExtrasAnimation, setupViewTools, setupStats]
  .forEach((setup) => setup(ctx));

const timer = new THREE.Timer();
ctx.renderer.setAnimationLoop((time) => {
  timer.update(time);
  const delta = timer.getDelta();
  const elapsed = timer.getElapsed();
  ctx.updates.forEach((update) => update(delta, elapsed));
  ctx.renderer.render(ctx.scene, ctx.camera);
});
