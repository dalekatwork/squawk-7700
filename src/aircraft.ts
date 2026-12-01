// Very simple aircraft model. No performance tables, no wind, no wake categories yet.
// Positions are in nautical miles from the airport, altitude in feet, speed in knots.

export interface Aircraft {
  callsign: string;
  x: number;
  y: number;
  heading: number; // degrees, 0 = north
  altitude: number;
  speed: number;
  targetHeading: number;
  targetAltitude: number;
  targetSpeed: number;
  trail: { x: number; y: number }[];
}

const AIRLINES = ["EST", "FIN", "BAW", "DLH", "SAS", "RYR"];

// Uses Math.random, so traffic is different every load (not seeded yet).
export function spawnAircraft(): Aircraft {
  const angle = Math.random() * Math.PI * 2;
  const dist = 35 + Math.random() * 10;
  const x = Math.sin(angle) * dist;
  const y = Math.cos(angle) * dist;
  const toAirport = (Math.atan2(-x, -y) * 180) / Math.PI;
  const heading = (toAirport + 360) % 360;
  const altitude = 6000 + Math.round(Math.random() * 8) * 1000;
  const speed = 220 + Math.round(Math.random() * 6) * 10;
  return {
    callsign: AIRLINES[Math.floor(Math.random() * AIRLINES.length)] + (100 + Math.floor(Math.random() * 900)),
    x,
    y,
    heading,
    altitude,
    speed,
    targetHeading: heading,
    targetAltitude: altitude,
    targetSpeed: speed,
    trail: [],
  };
}

function approach(current: number, target: number, step: number) {
  if (Math.abs(target - current) <= step) return target;
  return current + Math.sign(target - current) * step;
}

// Advances one aircraft by dt seconds. Fixed turn, climb and speed rates for every type.
export function stepAircraft(a: Aircraft, dt: number): Aircraft {
  let diff = ((a.targetHeading - a.heading + 540) % 360) - 180;
  const turn = 3 * dt; // standard rate turn, 3 degrees per second
  const heading = (a.heading + (Math.abs(diff) <= turn ? diff : Math.sign(diff) * turn) + 360) % 360;
  const altitude = approach(a.altitude, a.targetAltitude, (2000 / 60) * dt);
  const speed = approach(a.speed, a.targetSpeed, 1 * dt);
  const nm = (speed / 3600) * dt;
  const rad = (heading * Math.PI) / 180;
  const trail = [...a.trail, { x: a.x, y: a.y }].slice(-8);
  return { ...a, heading, altitude, speed, x: a.x + Math.sin(rad) * nm, y: a.y + Math.cos(rad) * nm, trail };
}

// Parses commands like "H 270", "A 4000", "S 210". Anything else is rejected.
export function applyCommand(a: Aircraft, text: string): Aircraft | string {
  const m = text.trim().toUpperCase().match(/^([HAS])\s*(\d+)$/);
  if (!m) return "Unknown command. Use H 270, A 4000 or S 210.";
  const value = Number(m[2]);
  if (m[1] === "H") return value > 360 ? "Heading must be 0 to 360." : { ...a, targetHeading: value % 360 };
  if (m[1] === "A") return { ...a, targetAltitude: value };
  return { ...a, targetSpeed: value };
}
