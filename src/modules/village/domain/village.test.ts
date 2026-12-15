import { describe, expect, it } from "vitest";
import { VILLAGE_LOCATIONS, findLocation } from "./locations";
import {
  STATUS_LABELS,
  VILLAGE_CHARACTERS,
  charactersAt,
  currentStatus,
} from "./characters";
import { WORLD } from "./types";

describe("village config", () => {
  it("has the ten zones of the Master Prompt, with unique ids", () => {
    expect(VILLAGE_LOCATIONS).toHaveLength(10);
    expect(new Set(VILLAGE_LOCATIONS.map((l) => l.id)).size).toBe(10);
  });

  it("places every zone inside the world with a margin", () => {
    for (const l of VILLAGE_LOCATIONS) {
      expect(l.position.x).toBeGreaterThan(150);
      expect(l.position.x).toBeLessThan(WORLD.width - 150);
      expect(l.position.y).toBeGreaterThan(150);
      expect(l.position.y).toBeLessThan(WORLD.height - 150);
    }
  });

  it("keeps zones far enough apart not to overlap", () => {
    for (const a of VILLAGE_LOCATIONS) {
      for (const b of VILLAGE_LOCATIONS) {
        if (a.id === b.id) continue;
        const d = Math.hypot(
          a.position.x - b.position.x,
          a.position.y - b.position.y,
        );
        expect(d, `${a.id} vs ${b.id}`).toBeGreaterThan(250);
      }
    }
  });

  it("has eight agents, each living in an existing zone", () => {
    expect(VILLAGE_CHARACTERS).toHaveLength(8);
    for (const c of VILLAGE_CHARACTERS) {
      expect(() => findLocation(c.home)).not.toThrow();
    }
    expect(charactersAt("plaza")).toHaveLength(0);
    expect(charactersAt("sala-reuniones")).toHaveLength(0);
  });

  it("keeps every agent inside the painted village", () => {
    for (const c of VILLAGE_CHARACTERS) {
      expect(c.spot.x).toBeGreaterThan(100);
      expect(c.spot.x).toBeLessThan(WORLD.width - 100);
      expect(c.spot.y).toBeGreaterThan(200);
      expect(c.spot.y).toBeLessThan(WORLD.height - 20);
    }
  });

  it("never shows an agent as working before the agent engine exists", () => {
    for (const c of VILLAGE_CHARACTERS) {
      expect(currentStatus(c.id)).toBe("DESCONECTADO");
    }
    expect(Object.keys(STATUS_LABELS)).toHaveLength(6);
  });
});
