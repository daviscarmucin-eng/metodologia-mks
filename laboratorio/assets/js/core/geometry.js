export const clamp = (value, min = 0, max = 100) => Math.min(max, Math.max(min, value));
export const lerp = (start, end, amount) => start + (end - start) * amount;
export const interpolatePoint = (start, end, amount) => ({
  x: lerp(start.x, end.x, amount),
  y: lerp(start.y, end.y, amount)
});
