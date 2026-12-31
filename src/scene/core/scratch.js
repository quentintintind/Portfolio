import * as THREE from 'three';
import { OBB } from 'three/examples/jsm/math/OBB.js';

export function createAnimatorScratch() {
  return {
    worldCasePos: new THREE.Vector3(),
    slideTargetLocal: new THREE.Vector3(),
    p1: new THREE.Vector3(),
    p2: new THREE.Vector3(),
    p3: new THREE.Vector3(),
    bezierPoint: new THREE.Vector3(),
    boomboxCdTargetLocal: new THREE.Vector3(),
    obbHalfSize: new THREE.Vector3(),
    obbWorldCenter: new THREE.Vector3(),
    cdCenter: new THREE.Vector3(),
    cdSize: new THREE.Vector3(),

    chassisObb: new OBB(),

    frontTargetRot: new THREE.Euler(),
    cdTargetEuler: new THREE.Euler(),
    startQuat: new THREE.Quaternion(),
    targetQuat: new THREE.Quaternion(),
    zeroRot: new THREE.Euler(0, 0, 0),
  };
}