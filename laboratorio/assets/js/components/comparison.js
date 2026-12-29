export function bindComparison(button, panel) {
  if (!button || !panel) return;
  button.addEventListener("click", () => {
    const willOpen = panel.hidden;
    panel.hidden = !willOpen;
    button.setAttribute("aria-expanded", String(willOpen));
    if (willOpen) panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
}
