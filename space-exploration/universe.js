const TAU = Math.PI * 2;
const RAD = Math.PI / 180;
export const FLIGHT_SECONDS = 120;
export const SAVE_KEY = "spaceExploration:v1";

export const GROUPS = ["たいようけい", "ちかくの こうせい", "せいうん・せいだん・ぎんがの まんなか"];
const points = { planet: 10, moon: 10, star: 20, nebula: 35, cluster: 35, center: 50 };

function body(id, name, kind, region, position, radius, tint, options = {}) {
  const solid = kind === "planet" || kind === "moon" || kind === "star";
  const defaultScan = solid ? radius + Math.max(7, radius * .55) : radius * 1.35;
  return {
    id, name, kind, region, position, radius, tint, solid,
    scanRadius: options.scanRadius ?? defaultScan,
    appearance: options.appearance,
    points: id === "earth" ? 0 : points[kind]
  };
}

function orbit(au, phase) {
  // Preserve the order of orbital radii while compressing the outer solar system.
  const distance = 102 * Math.sqrt(au);
  return [distance * Math.cos(phase), 0, distance * Math.sin(phase)];
}

export function skyDirection(rightAscensionHours, declinationDegrees) {
  const ra = rightAscensionHours * 15 * RAD;
  const dec = declinationDegrees * RAD;
  const tilt = 23.44 * RAD;
  const x = Math.cos(dec) * Math.cos(ra);
  const equatorialY = Math.cos(dec) * Math.sin(ra);
  const equatorialZ = Math.sin(dec);
  return [x, equatorialZ * Math.cos(tilt) - equatorialY * Math.sin(tilt),
    equatorialY * Math.cos(tilt) + equatorialZ * Math.sin(tilt)];
}

function sky(ra, dec, lightYears) {
  // Catalog directions are retained. Radial distance is compressed in light-year space.
  const radius = 610 + 185 * Math.log10(lightYears + 1) ** 1.35;
  return skyDirection(ra, dec).map(value => value * radius);
}

const earthPosition = orbit(1, .44);
const moonPosition = earthPosition.map((value, index) => value + [12, 6, -40][index]);
export const BODIES = [
  body("sun", "たいよう", "star", 0, [0, 0, 0], 22, 0xffbb62),
  body("mercury", "すいせい", "planet", 0, orbit(.39, -.94), 4, 0xa59793),
  body("venus", "きんせい", "planet", 0, orbit(.72, .04), 7.5, 0xe3bc81),
  body("earth", "ちきゅう", "planet", 0, earthPosition, 10, 0x6fb5ff),
  body("moon", "つき", "moon", 0, moonPosition, 3.5, 0xbfc3d0),
  body("mars", "かせい", "planet", 0, orbit(1.52, -.52), 6, 0xc26a4b),
  body("jupiter", "もくせい", "planet", 0, orbit(5.2, -.83), 19, 0xd5ab84),
  body("saturn", "どせい", "planet", 0, orbit(9.58, -1.58), 16, 0xe4c78d),
  body("uranus", "てんのうせい", "planet", 0, orbit(19.2, -2.06), 10, 0x9cdae0),
  body("neptune", "かいおうせい", "planet", 0, orbit(30.05, -2.65), 10, 0x4d75ef),
  body("pluto", "めいおうせい", "planet", 0, orbit(39.5, -2.99), 3.8, 0xc4a694),
  body("proxima", "ぷろきしま・けんたうり", "star", 1, sky(14.495, -62.68, 4.25), 9, 0xff8065),
  body("sirius", "しりうす", "star", 1, sky(6.752, -16.72, 8.6), 15, 0xb2d8ff),
  body("vega", "べが", "star", 1, sky(18.616, 38.78, 25), 16, 0xd0e5ff),
  body("betelgeuse", "べてるぎうす", "star", 1, sky(5.919, 7.41, 550), 34, 0xff7854),
  body("orion", "おりおんだいせいうん", "nebula", 2, sky(5.588, -5.39, 1500), 68, 0xf19ae0, { scanRadius: 55 }),
  body("horsehead", "ばとうせいうん", "nebula", 2, sky(5.683, -2.458, 1600), 29, 0xf08796,
    { appearance: "horsehead", scanRadius: 25 }),
  body("heart", "はーとせいうん", "nebula", 2, sky(2.556, 61.44, 7500), 71, 0xff8198, { appearance: "heart" }),
  body("veil", "もうじょうせいうん", "nebula", 2, sky(20.76, 30.73, 2100), 80, 0x8bdcff, { appearance: "veil" }),
  body("rosette", "ばらせいうん", "nebula", 2, sky(6.541, 4.794, 5200), 70, 0xff969a, { appearance: "rosette" }),
  body("north-america", "きたあめりかせいうん", "nebula", 2, sky(20.988, 44.529, 2590), 77, 0xf77e86),
  body("ring", "かんじょうせいうん（えむ57）", "nebula", 2, sky(18.893, 33.03, 2000), 29, 0x80e2de, { appearance: "ring" }),
  body("lagoon", "ひがたせいうん（えむ8）", "nebula", 2, sky(18.063, -24.383, 5200), 63, 0xe895b3),
  body("pleiades", "すばる（ぷれあですせいだん）", "cluster", 2, sky(3.773, 24.12, 445), 52, 0x92c7ff),
  body("crab", "かにせいうん", "nebula", 2, sky(5.575, 22.01, 6500), 56, 0x8fb8ff),
  body("eagle", "わしせいうん", "nebula", 2, sky(18.314, -13.79, 7000), 75, 0xe0a078),
  body("galactic-core", "あまのがわぎんがの まんなか", "center", 2, sky(17.761, -29.01, 26000), 100, 0xffd1a0)
];
const bodyById = new Map(BODIES.map(item => [item.id, item]));
export const HOME = { position: earthPosition.map((value, index) => value + [0, 12.5, 0][index]), yaw: .29, pitch: -.16 };
export const discoveryScore = discovered => discovered.reduce((total, id) => total + bodyById.get(id).points, 0);

export function readFlight(storage) {
  const initial = { ...HOME, discovered: ["earth"], resumed: false };
  try {
    const saved = JSON.parse(storage.getItem(SAVE_KEY));
    if (!saved || !Array.isArray(saved.position) || saved.position.length !== 3 ||
        !saved.position.every(Number.isFinite) || !Number.isFinite(saved.yaw) ||
        !Number.isFinite(saved.pitch) || !Array.isArray(saved.discovered)) return initial;
    const discovered = [...new Set(["earth", ...saved.discovered.filter(id => bodyById.has(id))])];
    return { position: saved.position, yaw: saved.yaw % TAU,
      pitch: Math.max(-1.48, Math.min(1.48, saved.pitch)), discovered, resumed: true };
  } catch {
    return initial;
  }
}

export function saveFlight(storage, position, yaw, pitch, discovered) {
  try {
    storage.setItem(SAVE_KEY, JSON.stringify({ position, yaw, pitch, discovered }));
    return true;
  } catch {
    return false;
  }
}

// Segment-to-center distance keeps a warp frame from skipping a discovery.
export function crossedBody(start, end, center, radius) {
  const dx = end.x - start.x, dy = end.y - start.y, dz = end.z - start.z;
  const lengthSquared = dx * dx + dy * dy + dz * dz;
  const x = center.x - start.x, y = center.y - start.y, z = center.z - start.z;
  const along = lengthSquared > 0 ? Math.max(0, Math.min(1, (x * dx + y * dy + z * dz) / lengthSquared)) : 0;
  return (x - dx * along) ** 2 + (y - dy * along) ** 2 + (z - dz * along) ** 2 <= radius ** 2;
}
