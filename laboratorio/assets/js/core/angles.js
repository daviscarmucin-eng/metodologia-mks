const degrees = radians => radians * 180 / Math.PI;

export function angleBetween(a, b) {
  const dot = a.x * b.x + a.y * b.y;
  const lengths = Math.hypot(a.x, a.y) * Math.hypot(b.x, b.y);
  return degrees(Math.acos(Math.min(1, Math.max(-1, dot / lengths))));
}

export function seatedRowAngles({ shoulder, elbow, hand, hip }) {
  const trunk = { x: hip.x - shoulder.x, y: hip.y - shoulder.y };
  const upperArm = { x: elbow.x - shoulder.x, y: elbow.y - shoulder.y };
  const forearm = { x: hand.x - elbow.x, y: hand.y - elbow.y };
  const shoulderAngle = angleBetween(trunk, upperArm);
  const internalElbowAngle = angleBetween(
    { x: shoulder.x - elbow.x, y: shoulder.y - elbow.y },
    forearm
  );
  return {
    shoulder: Math.round(shoulderAngle),
    elbowFlexion: Math.round(180 - internalElbowAngle)
  };
}
