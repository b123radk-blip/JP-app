// DEBUG minimal
import * as THREE from 'three';
import { acts } from './timeline.js';
import { between } from './helpers.js';
import { actor } from './model-kit.js';
import { TEEN } from './q-common.js';

function blow(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group();
  const p = actor('gal2', TEEN * u);
  p.group.position.set(B.maxX + 1.00 * u, B.minY, 0.10 * u); p.group.rotation.y = -0.45;
  group.add(p.group);
  const shieldAt = new THREE.Vector3(B.maxX + 0.96 * u, B.minY + 0.60 * u, 0.16 * u);
  const up = p.node('UpperArmR'), fist = p.node('FistR');
  return {
    group,
    step(t) {
      const A = acts(ctx, t, 8.4), v = A.u < 0 ? -1 : A.v;
      p.group.position.set(B.maxX + 1.00 * u, B.minY, 0.10 * u); p.group.rotation.y = -0.45;
      group.updateWorldMatrix(true, true);
      p.pose('Idle', t);
      group.updateWorldMatrix(true, false);
      const shieldWorld = group.localToWorld(shieldAt.clone());
      p.handTo('R', shieldWorld, 1, { out: 0.4, down: 0.6 });
      // DEBUG markers: shoulder world pos that handTo reads, and the target
      if (!group.getObjectByName('dbgS')) {
        const mk = new THREE.Mesh(new THREE.SphereGeometry(0.015 * u, 8, 6), new THREE.MeshBasicMaterial({ color: 0x00ffff }));
        mk.name = 'dbgS'; group.add(mk);
        const mk2 = new THREE.Mesh(new THREE.SphereGeometry(0.015 * u, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff00ff }));
        mk2.name = 'dbgT'; mk2.position.copy(shieldAt); group.add(mk2);
      }
      const S = up.getWorldPosition(new THREE.Vector3());
      group.getObjectByName('dbgS').position.copy(group.worldToLocal(S.clone()));
      void v; void between;
    },
  };
}

export const SCENES = { 'q-blow': blow };