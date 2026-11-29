// Mission layouts: stations, planets, asteroids and the parts budget.
export const MISSIONS = [
  {
    name: 'First Delivery',
    budget: 4,
    par: 20,
    home: { x: 130, y: 360 },
    target: { x: 1140, y: 360 },
    planets: [{ x: 640, y: 360, r: 52, mu: 2400000, hue: '#ffb86b' }],
    asteroids: [],
    tip: 'One well above the planet bends the flight home.',
  },
  {
    name: 'Slingshot Alley',
    budget: 6,
    par: 26,
    home: { x: 120, y: 540 },
    target: { x: 1150, y: 180 },
    planets: [
      { x: 430, y: 330, r: 44, mu: 2000000, hue: '#7ee0ff' },
      { x: 820, y: 430, r: 58, mu: 2600000, hue: '#ff9de2' },
    ],
    asteroids: [
      { x: 640, y: 210, r: 20 },
      { x: 980, y: 330, r: 16 },
    ],
    tip: 'Chain two slingshots, then boost for the dock.',
  },
  {
    name: 'Tight Orbit',
    budget: 7,
    par: 30,
    home: { x: 140, y: 180 },
    target: { x: 1130, y: 540 },
    planets: [
      { x: 520, y: 470, r: 62, mu: 3000000, hue: '#9dffb0' },
      { x: 900, y: 240, r: 40, mu: 1800000, hue: '#ffd166' },
    ],
    asteroids: [
      { x: 700, y: 330, r: 18 },
      { x: 350, y: 300, r: 14 },
      { x: 1030, y: 420, r: 15 },
    ],
    tip: 'A shield ring turns a crash course into a bounce.',
  },
  {
    name: 'Free Play',
    budget: 24,
    par: 0,
    home: { x: 130, y: 360 },
    target: { x: 1140, y: 360 },
    planets: [{ x: 640, y: 360, r: 48, mu: 2200000, hue: '#c3a6ff' }],
    asteroids: [{ x: 430, y: 180, r: 16 }, { x: 860, y: 540, r: 18 }],
    tip: 'No timer pressure: build the wildest route you can.',
  },
];
export function missionAt(index) {
  return MISSIONS[Math.max(0, Math.min(MISSIONS.length - 1, index))];
}
