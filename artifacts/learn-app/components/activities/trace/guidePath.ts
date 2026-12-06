import type { GuideMask, Point } from "./validate";

/**
 * The guide's centre line as one stroke in pad coordinates, for the demo hand: it starts at
 * the right top, as Arabic is written from right to left (at an end of the line there when it
 * has one), and always moves to the nearest cell not yet passed. Fits letters drawn in one
 * stroke without branches, such as د.
 */
export function guidePath(guide: GuideMask, pad: number): Point[] {
  const { grid, spine } = guide;
  if (spine.length === 0) return [];
  const row = (i: number) => Math.floor(i / grid);
  const col = (i: number) => i % grid;
  const on = new Set(spine);
  const neighbours = (i: number) => {
    let n = 0;
    for (let dr = -1; dr <= 1; dr++)
      for (let dc = -1; dc <= 1; dc++)
        if ((dr || dc) && on.has((row(i) + dr) * grid + col(i) + dc)) n++;
    return n;
  };
  const ends = spine.filter((i) => neighbours(i) === 1);
  // Arabic is written from right to left: start at the end nearest the top right corner.
  const corner = (i: number) => col(i) - row(i);
  // A loop letter (مـ, ه) may have its only end on the left, where the pen arrives: an end
  // counts only near the right top; otherwise the stroke starts at the right top of the spine.
  const top = spine.reduce((best, i) => (corner(i) > corner(best) ? i : best));
  const startEnds = ends.filter((i) => corner(i) >= corner(top) - grid / 10);
  const start = (startEnds.length > 0 ? startEnds : [top]).reduce((best, i) =>
    corner(i) > corner(best) || (corner(i) === corner(best) && row(i) < row(best)) ? i : best,
  );
  const left = new Set(spine);
  left.delete(start);
  const order = [start];
  let current = start;
  while (left.size > 0) {
    let next = -1;
    let nearest = Infinity;
    for (const i of left) {
      const d = (row(i) - row(current)) ** 2 + (col(i) - col(current)) ** 2;
      if (d < nearest) {
        nearest = d;
        next = i;
      }
    }
    left.delete(next);
    order.push(next);
    current = next;
  }
  const scale = pad / grid;
  return order.map((i) => ({ x: (col(i) + 0.5) * scale, y: (row(i) + 0.5) * scale }));
}

/** `points` with extra points every `step` along each segment, as a finger would report them. */
export function densify(points: Point[], step: number): Point[] {
  if (points.length === 0) return [];
  const out = [points[0]];
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / step));
    for (let k = 1; k <= n; k++)
      out.push({ x: a.x + ((b.x - a.x) * k) / n, y: a.y + ((b.y - a.y) * k) / n });
  }
  return out;
}

/**
 * A hand-like line through `points`: corners rounded (a moving average over `radius` points on
 * each side, twice, the ends kept) and the points spread evenly every `step`, so the demo hand
 * moves at an even pace instead of jumping from grid cell to grid cell.
 */
export function smoothPath(points: Point[], radius = 3, step = 3): Point[] {
  if (points.length < 3) return densify(points, step);
  let line = densify(points, step);
  for (let pass = 0; pass < 2; pass++) {
    line = line.map((p, i) => {
      if (i === 0 || i === line.length - 1) return p;
      const r = Math.min(radius * 2, i, line.length - 1 - i);
      let x = 0;
      let y = 0;
      for (let k = i - r; k <= i + r; k++) {
        x += line[k].x;
        y += line[k].y;
      }
      return { x: x / (2 * r + 1), y: y / (2 * r + 1) };
    });
  }
  return resample(line, step);
}

/** Points every `step` along the line through `points`. */
function resample(points: Point[], step: number): Point[] {
  const out = [points[0]];
  let carried = 0;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const length = Math.hypot(b.x - a.x, b.y - a.y);
    let at = step - carried;
    while (at <= length) {
      out.push({ x: a.x + ((b.x - a.x) * at) / length, y: a.y + ((b.y - a.y) * at) / length });
      at += step;
    }
    carried = length - (at - step);
  }
  const last = points[points.length - 1];
  if (out[out.length - 1] !== last) out.push(last);
  return out;
}

/**
 * The centre line stops short of the letter's tips (thinning eats its ends): each end of
 * `line` goes on in its own direction while it stays on the letter, at most `reach` of the pad,
 * so the hand writes the whole letter.
 */
export function extendEnds(line: Point[], guide: GuideMask, pad: number, reach = 0.08): Point[] {
  if (line.length < 2) return line;
  const { grid, cells } = guide;
  const onLetter = (p: Point) => {
    const r = Math.floor((p.y / pad) * grid);
    const c = Math.floor((p.x / pad) * grid);
    return r >= 0 && c >= 0 && r < grid && c < grid && cells[r * grid + c] === 1;
  };
  const grow = (end: Point, before: Point): Point[] => {
    const length = Math.hypot(end.x - before.x, end.y - before.y);
    if (length === 0) return [];
    const dx = (end.x - before.x) / length;
    const dy = (end.y - before.y) / length;
    const added: Point[] = [];
    for (let d = 2; d <= reach * pad; d += 2) {
      const p = { x: end.x + dx * d, y: end.y + dy * d };
      if (!onLetter(p)) break;
      added.push(p);
    }
    return added;
  };
  // The direction over a few points, not the last tiny step.
  const k = Math.min(4, line.length - 1);
  const head = grow(line[0], line[k]).reverse();
  const tail = grow(line[line.length - 1], line[line.length - 1 - k]);
  return [...head, ...line, ...tail];
}
