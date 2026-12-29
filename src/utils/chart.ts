// Chart geometry without a UI runtime. Coordinates are in SVG user units.

/** Round axis values that cover min and max. */
export function niceTicks(min: number, max: number, count = 5): number[] {
  if (!Number.isFinite(min) || !Number.isFinite(max)) return [];
  if (min > max) [min, max] = [max, min];
  if (min === max) {
    if (min === 0) max = 1;
    else if (min > 0) min = 0;
    else max = 0;
  }
  const raw = (max - min) / Math.max(1, count - 1);
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((n) => n * power).find((n) => n >= raw * (1 - 1e-10))!;
  const first = Math.floor(min / step + 1e-10);
  const last = Math.ceil(max / step - 1e-10);
  return Array.from({ length: last - first + 1 }, (_, i) =>
    Number(((first + i) * step).toPrecision(12)),
  );
}

export function linearScale(domain: readonly [number, number], range: readonly [number, number]) {
  const span = domain[1] - domain[0];
  return (value: number) =>
    span ? range[0] + ((value - domain[0]) / span) * (range[1] - range[0]) : range[0];
}

export type Point = { x: number; y: number };

const round = (n: number) => Number(n.toFixed(2));

/** Null points break the line unless spanGaps is set. */
export function linePath(points: readonly (Point | null)[], spanGaps = false): string {
  let path = "";
  let open = false;
  for (const point of points) {
    if (!point) {
      if (!spanGaps) open = false;
      continue;
    }
    path += (open ? "L" : "M") + round(point.x) + " " + round(point.y);
    open = true;
  }
  return path;
}

/** Close each unbroken run of points down to the baseline. */
export function areaPath(points: readonly (Point | null)[], baseline: number): string {
  let path = "";
  let run: Point[] = [];
  for (const point of [...points, null]) {
    if (point) run.push(point);
    else {
      if (run.length > 1)
        path +=
          linePath(run) +
          `L${round(run[run.length - 1].x)} ${round(baseline)}L${round(run[0].x)} ${round(baseline)}Z`;
      run = [];
    }
  }
  return path;
}

/** A column that is square at its base and rounded at its data end. */
export function columnPath(x: number, base: number, end: number, width: number, radius = 4) {
  const r = Math.min(radius, width / 2, Math.abs(end - base));
  const inner = end + (end < base ? r : -r);
  return (
    `M${round(x)} ${round(base)}V${round(inner)}` +
    `Q${round(x)} ${round(end)} ${round(x + r)} ${round(end)}` +
    `H${round(x + width - r)}` +
    `Q${round(x + width)} ${round(end)} ${round(x + width)} ${round(inner)}V${round(base)}Z`
  );
}

/** Index of the evenly spaced position closest to x. */
export function nearestIndex(x: number, first: number, step: number, count: number) {
  if (count < 1) return -1;
  return Math.min(count - 1, Math.max(0, step ? Math.round((x - first) / step) : 0));
}
