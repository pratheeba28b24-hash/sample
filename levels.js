// Level definitions for G0094: Road Planner
// Canvas logical resolution: 960 x 540

const LEVELS = [
  {
    id: 1,
    name: "Valley Crossing",
    description: "Low-hazard introduction. Connect all settlements within budget using the shortest possible roads.",
    budget: 900,
    timeLimit: null, // No countdown pressure in Level 1
    costPerPixel: 1.0,
    settlements: [
      { id: "A", label: "Oakton", x: 170, y: 270 },
      { id: "B", label: "Briar", x: 350, y: 140 },
      { id: "C", label: "Cedars", x: 370, y: 395 },
      { id: "D", label: "Millbrook", x: 610, y: 175 },
      { id: "E", label: "Pineford", x: 620, y: 370 },
      { id: "F", label: "Harbor", x: 800, y: 270 }
    ],
    // Static obstacles (rivers / ridges) that roads cannot cross
    obstacles: [
      { x: 465, y: 225, w: 60, h: 90, label: "Rock", dynamic: false }
    ]
  },
  {
    id: 2,
    name: "Shifting Ridge",
    description: "Shifting stage geometry and a countdown timer! Adapt your routes before time runs out.",
    budget: 1050,
    timeLimit: 75, // Countdown in seconds
    costPerPixel: 1.0,
    settlements: [
      { id: "A", label: "Northgate", x: 140, y: 120 },
      { id: "B", label: "Redwall", x: 160, y: 410 },
      { id: "C", label: "Stonemill", x: 410, y: 265 },
      { id: "D", label: "Highpass", x: 600, y: 125 },
      { id: "E", label: "Lowmarsh", x: 600, y: 415 },
      { id: "F", label: "Citadel", x: 830, y: 265 }
    ],
    obstacles: [
      // Moving rock / landslide hazards
      {
        x: 260,
        y: 120,
        w: 44,
        h: 120,
        label: "Slide",
        dynamic: true,
        axis: "y",
        min: 80,
        max: 340,
        speed: 55,
        dir: 1
      },
      {
        x: 495,
        y: 300,
        w: 44,
        h: 110,
        label: "Fault",
        dynamic: true,
        axis: "y",
        min: 80,
        max: 350,
        speed: 65,
        dir: -1
      },
      {
        x: 705,
        y: 185,
        w: 40,
        h: 140,
        label: "Ridge",
        dynamic: true,
        axis: "y",
        min: 95,
        max: 315,
        speed: 48,
        dir: 1
      }
    ]
  }
];
