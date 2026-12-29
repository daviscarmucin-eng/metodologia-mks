import { estimatedMuscleDemand } from "./core/muscle-demand.js";
import { bindComparison } from "./components/comparison.js";
import { updateMuscleBars } from "./components/muscle-bars.js";
import { updateSeatedRowStage } from "./components/exercise-stage.js";

const page = document.body.dataset.exercise;

if (page === "remada-sentada") {
  const trajectory = document.querySelector("#elbow-trajectory");
  const phase = document.querySelector("#movement-phase");
  const playButton = document.querySelector("#play-movement");
  const explanation = document.querySelector("[data-explanation]");
  const practical = document.querySelector("[data-practical]");
  const executionButtons = [...document.querySelectorAll("[data-execution]")];

  const state = {
    elbowTrajectory: Number(trajectory.value),
    phase: Number(phase.value),
    playing: false,
    direction: 1,
    animationFrame: null,
    lastTime: null
  };

  function describe() {
    const open = state.elbowTrajectory / 100;
    if (open < 0.34) {
      explanation.textContent = "Execução A: cotovelos próximos ao tronco, maior componente de extensão do ombro e maior demanda relativa estimada do latíssimo do dorso. O bíceps braquial participa pela flexão do cotovelo.";
      practical.textContent = "Para enfatizar o latíssimo, conduza os cotovelos próximos ao tronco sem transformar a remada apenas em flexão de cotovelo.";
    } else if (open > 0.66) {
      explanation.textContent = "Execução B: cotovelos mais abertos e braço visualmente mais elevado, com maior componente representado de abdução horizontal e retração escapular. Aumenta a demanda relativa estimada de deltoide posterior, trapézio médio e romboides; o bíceps continua participando pela flexão do cotovelo.";
      practical.textContent = "Para enfatizar deltoide posterior, trapézio médio e romboides, abra mais a trajetória dos cotovelos mantendo controle escapular e do tronco.";
    } else {
      explanation.textContent = "Trajetória intermediária: extensão do ombro, abdução horizontal representada e retração escapular dividem a demanda entre latíssimo, deltoide posterior, trapézio médio, romboides e bíceps braquial.";
      practical.textContent = "Ajuste a trajetória dos cotovelos conforme o músculo que deseja enfatizar, sem perder a conexão entre mão, alça e cabo.";
    }
  }

  function render() {
    trajectory.value = state.elbowTrajectory;
    phase.value = state.phase;
    const result = updateSeatedRowStage(document, state);
    updateMuscleBars(document, estimatedMuscleDemand({
      elbowTrajectory: state.elbowTrajectory,
      phase: state.phase,
      elbowFlexion: result.angles.elbowFlexion
    }));
    executionButtons.forEach(button => {
      const target = button.dataset.execution === "open" ? 100 : 0;
      button.classList.toggle("is-active", Math.abs(state.elbowTrajectory - target) < 2);
    });
    describe();
  }

  function animateTrajectory(target) {
    const start = state.elbowTrajectory;
    const started = performance.now();
    const duration = 650;
    const step = now => {
      const progress = Math.min(1, (now - started) / duration);
      const eased = 1 - (1 - progress) ** 3;
      state.elbowTrajectory = start + (target - start) * eased;
      render();
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  trajectory.addEventListener("input", () => {
    state.elbowTrajectory = Number(trajectory.value);
    render();
  });
  phase.addEventListener("input", () => {
    state.phase = Number(phase.value);
    render();
  });
  executionButtons.forEach(button => {
    button.addEventListener("click", () => {
      animateTrajectory(button.dataset.execution === "open" ? 100 : 0);
    });
  });

  function playStep(now) {
    if (!state.playing) return;
    if (state.lastTime === null) state.lastTime = now;
    const elapsed = now - state.lastTime;
    state.lastTime = now;
    state.phase += state.direction * elapsed * 0.045;
    if (state.phase >= 100) { state.phase = 100; state.direction = -1; }
    if (state.phase <= 0) { state.phase = 0; state.direction = 1; }
    render();
    state.animationFrame = requestAnimationFrame(playStep);
  }

  playButton.addEventListener("click", () => {
    state.playing = !state.playing;
    state.lastTime = null;
    playButton.textContent = state.playing ? "❚❚ Pausar movimento" : "▶ Reproduzir movimento";
    playButton.setAttribute("aria-pressed", String(state.playing));
    if (state.playing) state.animationFrame = requestAnimationFrame(playStep);
    else cancelAnimationFrame(state.animationFrame);
  });

  bindComparison(
    document.querySelector("#compare-execution"),
    document.querySelector("#comparison-panel")
  );
  render();
}
