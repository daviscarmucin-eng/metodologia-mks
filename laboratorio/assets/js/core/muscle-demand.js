import { clamp } from "./geometry.js";

/**
 * Modelo didático de demanda muscular relativa estimada.
 * Entradas: trajetória dos cotovelos, fase da puxada e flexão do cotovelo.
 * Não representa ativação eletromiográfica nem medição individual.
 * Critérios e limitações: docs/modelo-biomecanico.md.
 */
export function estimatedMuscleDemand({ elbowTrajectory, phase, elbowFlexion }) {
  const open = clamp(elbowTrajectory) / 100;
  const close = 1 - open;
  const pull = clamp(phase) / 100;
  const elbow = clamp(elbowFlexion, 0, 130) / 130;

  const scores = [
    ["latissimus", 30 + 50 * close + 12 * pull * close],
    ["posterior-deltoid", 34 + 42 * open + 10 * pull],
    ["middle-trapezius", 43 + 31 * open + 15 * pull],
    ["rhomboids", 36 + 36 * open + 15 * pull],
    ["biceps-brachii", 42 + 38 * elbow + 7 * pull]
  ];

  return scores.map(([id, raw]) => {
    const value = clamp(raw, 18, 96);
    return {
      id,
      value,
      level: value >= 72 ? "Alta" : value >= 48 ? "Moderada" : "Baixa"
    };
  });
}
