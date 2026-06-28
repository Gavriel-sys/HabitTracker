import { describe, it, expect } from "vitest";
import { buildHeatGrid } from "@/lib/heatmap";

const TODAY = "2026-06-25"; // Thursday

describe("buildHeatGrid", () => {
  it("marks done cells and leaves others empty", () => {
    const grid = buildHeatGrid(["2026-06-25", "2026-06-23"], 7, TODAY);
    const cells = grid.weeks.flat().filter((c) => c !== null);
    const done = cells.filter((c) => c!.done).map((c) => c!.date);
    expect(done.sort()).toEqual(["2026-06-23", "2026-06-25"]);
  });

  it("pads the first column to align weekday rows", () => {
    // range starts 06-19 (Friday=5) -> 5 leading nulls
    const grid = buildHeatGrid([], 7, TODAY);
    const firstCol = grid.weeks[0];
    const nulls = firstCol.slice(0, 5).every((c) => c === null);
    expect(nulls).toBe(true);
    expect(firstCol[5]).not.toBeNull();
  });

  it("every column has exactly 7 rows", () => {
    const grid = buildHeatGrid([], 30, TODAY);
    for (const col of grid.weeks) expect(col.length).toBe(7);
  });
});
