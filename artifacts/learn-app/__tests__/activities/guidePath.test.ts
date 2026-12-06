import { TRACE_GRID, traceGuides } from "@/content/generated/traceGuides";
import { guidePath, smoothPath } from "@/components/activities/trace/guidePath";
import {
  decodeMask,
  validateOnGuide,
  validateTracing,
} from "@/components/activities/trace/validate";

const PAD = 300;

test.each(["ه", "ح", "م"])("the demo stroke along %s passes the real tracing check", (guide) => {
  const path = guidePath(decodeMask(traceGuides[guide].mask, TRACE_GRID), PAD);
  const pad = { width: PAD, height: PAD };
  expect(path.length).toBeGreaterThan(10);
  expect(validateTracing([path], pad, 1)).toEqual({ valid: true });
  expect(validateOnGuide([path], pad, decodeMask(traceGuides[guide].mask, TRACE_GRID))).toEqual({
    valid: true,
  });
});

test("the stroke starts at the letter's top end", () => {
  const path = guidePath(decodeMask(traceGuides["ح"].mask, TRACE_GRID), PAD);
  const cell = PAD / TRACE_GRID;
  expect(path[0].y - Math.min(...path.map((p) => p.y))).toBeLessThanOrEqual(2 * cell);
});

test.each(["ه", "مـ", "ح", "ل", "ن"])(
  "the demo writes %s from the right, as Arabic is written",
  (guide) => {
    const path = guidePath(decodeMask(traceGuides[guide].mask, TRACE_GRID), PAD);
    const xs = path.map((p) => p.x);
    // The stroke begins in the right half of the letter.
    expect(path[0].x).toBeGreaterThan((Math.min(...xs) + Math.max(...xs)) / 2);
  },
);

describe("smoothPath", () => {
  it("keeps the ends and spreads the points evenly", () => {
    const corner = [
      { x: 0, y: 0 },
      { x: 30, y: 0 },
      { x: 30, y: 30 },
    ];
    const line = smoothPath(corner, 3, 3);
    expect(line[0]).toEqual(corner[0]);
    expect(line[line.length - 1]).toEqual(corner[2]);
    const gaps = line.slice(1, -1).map((p, i) => Math.hypot(p.x - line[i].x, p.y - line[i].y));
    for (const gap of gaps) {
      expect(gap).toBeGreaterThan(2.5);
      expect(gap).toBeLessThanOrEqual(3.0001);
    }
    // The corner is rounded: no point sits on it.
    expect(line.some((p) => p.x === 30 && p.y === 0)).toBe(false);
  });
});
