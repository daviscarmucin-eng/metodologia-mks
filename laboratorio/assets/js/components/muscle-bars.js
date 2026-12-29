export function updateMuscleBars(root, demand) {
  demand.forEach(item => {
    const row = root.querySelector(`[data-muscle="${item.id}"]`);
    if (!row) return;
    row.querySelector(".muscle-fill").style.setProperty("--value", `${item.value}%`);
    row.querySelector(".muscle-level").textContent = item.level;
  });
}
