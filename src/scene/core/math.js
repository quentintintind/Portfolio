export const AXES = ['x', 'y', 'z'];

export function normalizeAngle(angle) {
  let a = angle;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export function lerpAngle(current, target, smooth) {
  return current + normalizeAngle(target - current) * smooth;
}

export function lerpEuler(obj, targetEuler, smooth) {
  if (!obj) return;
  for (const axis of AXES) {
    obj.rotation[axis] = lerpAngle(obj.rotation[axis], targetEuler[axis], smooth);
  }
}

export function easeInOutCubic(x) {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}