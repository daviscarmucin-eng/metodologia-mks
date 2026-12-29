import { clamp, lerp } from "../core/geometry.js";
import { seatedRowAngles } from "../core/angles.js";

const UPPER_ARM = 118;
const FOREARM = 126;
const PULLEY = { x: 690, y: 282 };

function solveElbow(shoulder, hand, open) {
  const dx = hand.x - shoulder.x;
  const dy = hand.y - shoulder.y;
  const distance = Math.min(Math.hypot(dx, dy), UPPER_ARM + FOREARM - 1);
  const ux = dx / Math.hypot(dx, dy);
  const uy = dy / Math.hypot(dx, dy);
  const along = (UPPER_ARM ** 2 - FOREARM ** 2 + distance ** 2) / (2 * distance);
  const height = Math.sqrt(Math.max(0, UPPER_ARM ** 2 - along ** 2));

  // A direção do "polo" do cotovelo gira de baixo/perto do tronco
  // para uma posição visualmente mais elevada na execução aberta.
  const pole = {
    x: lerp(-0.15, -0.48, open),
    y: lerp(0.30, 0.02, open)
  };
  const poleLength = Math.hypot(pole.x, pole.y);
  const px = pole.x / poleLength;
  const py = pole.y / poleLength;

  return {
    x: shoulder.x + ux * along + px * height,
    y: shoulder.y + uy * along + py * height
  };
}

export function updateSeatedRowStage(root, { elbowTrajectory, phase }) {
  const open = clamp(elbowTrajectory) / 100;
  const pull = clamp(phase) / 100;

  const shoulder = { x: lerp(346, 334, pull), y: 205 };
  const hip = { x: 330, y: 335 };
  const hand = {
    x: lerp(568, 452, pull),
    y: lerp(lerp(298, 274, open), lerp(286, 270, open), pull)
  };
  const elbow = solveElbow(shoulder, hand, open);
  const angles = seatedRowAngles({ shoulder, elbow, hand, hip });

  const setLine = (selector, x1, y1, x2, y2) => {
    const el = root.querySelector(selector);
    if (!el) return;
    el.setAttribute("x1", x1); el.setAttribute("y1", y1);
    el.setAttribute("x2", x2); el.setAttribute("y2", y2);
  };
  const setPoint = (selector, point) => {
    const el = root.querySelector(selector);
    if (!el) return;
    el.setAttribute("cx", point.x); el.setAttribute("cy", point.y);
  };

  setLine("[data-trunk]", shoulder.x - 4, 155, hip.x, hip.y);
  setLine("[data-upper-arm]", shoulder.x, shoulder.y, elbow.x, elbow.y);
  setLine("[data-forearm]", elbow.x, elbow.y, hand.x, hand.y);
  setLine("[data-cable]", hand.x, hand.y, PULLEY.x, PULLEY.y);
  setPoint("[data-shoulder-joint]", shoulder);
  setPoint("[data-elbow-joint]", elbow);
  setPoint("[data-hand-joint]", hand);

  const handle = root.querySelector("[data-handle]");
  if (handle) handle.setAttribute("d", `M${hand.x} ${hand.y - 22}v44`);

  const forceY = hand.y - 72;
  const force = root.querySelector("[data-force-arrow]");
  const head = root.querySelector("[data-force-head]");
  if (force) force.setAttribute("d", `M${hand.x + 96} ${forceY}H${hand.x + 18}`);
  if (head) head.setAttribute("d", `M${hand.x + 18} ${forceY}l34-20v40Z`);

  const shoulderLabel = root.querySelector("[data-shoulder-angle]");
  const elbowLabel = root.querySelector("[data-elbow-angle]");
  if (shoulderLabel) shoulderLabel.textContent = `${angles.shoulder}°`;
  if (elbowLabel) elbowLabel.textContent = `${angles.elbowFlexion}°`;

  return { shoulder, elbow, hand, angles };
}
