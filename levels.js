// Level definitions for G0094: Road Planner
// Canvas logical resolution: 960 x 540

const LEVELS = [
  {
    id: 1,
    name: "Valley Crossing",
    difficulty: "Easy",
    description: "Low-hazard introduction. Connect all settlements within budget using the shortest possible roads.",
    budget: 900,
    timeLimit: null,
    costPerPixel: 1.0,
    settlements: [
      { id: "A", label: "Oakton", x: 170, y: 270 },
      { id: "B", label: "Briar", x: 350, y: 140 },
      { id: "C", label: "Cedars", x: 370, y: 395 },
      { id: "D", label: "Millbrook", x: 610, y: 175 },
      { id: "E", label: "Pineford", x: 620, y: 370 },
      { id: "F", label: "Harbor", x: 800, y: 270 }
    ],
    obstacles: [
      { x: 465, y: 225, w: 60, h: 90, label: "Rock", dynamic: false }
    ]
  },
  {
    id: 2,
    name: "Shifting Ridge",
    difficulty: "Medium",
    description: "Shifting stage geometry and a countdown timer! Adapt your routes before time runs out.",
    budget: 1050,
    timeLimit: 75,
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
      {
        x: 260, y: 120, w: 44, h: 120, label: "Slide",
        dynamic: true, axis: "y", min: 80, max: 340, speed: 55, dir: 1
      },
      {
        x: 495, y: 300, w: 44, h: 110, label: "Fault",
        dynamic: true, axis: "y", min: 80, max: 350, speed: 65, dir: -1
      },
      {
        x: 705, y: 185, w: 40, h: 140, label: "Ridge",
        dynamic: true, axis: "y", min: 95, max: 315, speed: 48, dir: 1
      }
    ]
  },
  {
    id: 3,
    name: "Twin Canyons",
    difficulty: "Hard",
    description: "Tight canyons and faster hazards demand careful cost planning under pressure.",
    budget: 1180,
    timeLimit: 65,
    costPerPixel: 1.05,
    settlements: [
      { id: "A", label: "Westport", x: 125, y: 265 },
      { id: "B", label: "Cliffside", x: 280, y: 110 },
      { id: "C", label: "Drycreek", x: 285, y: 430 },
      { id: "D", label: "Bridgewatch", x: 485, y: 265 },
      { id: "E", label: "Sunspire", x: 685, y: 115 },
      { id: "F", label: "Deepwell", x: 690, y: 425 },
      { id: "G", label: "Eastgate", x: 845, y: 265 }
    ],
    obstacles: [
      { x: 365, y: 80, w: 44, h: 120, label: "Canyon", dynamic: false },
      { x: 365, y: 335, w: 44, h: 120, label: "Canyon", dynamic: false },
      {
        x: 565, y: 160, w: 44, h: 115, label: "Quake",
        dynamic: true, axis: "y", min: 85, max: 340, speed: 78, dir: 1
      },
      {
        x: 745, y: 220, w: 38, h: 125, label: "Drift",
        dynamic: true, axis: "y", min: 85, max: 335, speed: 68, dir: -1
      }
    ]
  },
  {
    id: 4,
    name: "Grand Nexus",
    difficulty: "Expert",
    description: "Connect all eight settlements through shifting terrain with a razor-thin budget and timer.",
    budget: 1320,
    timeLimit: 60,
    costPerPixel: 1.1,
    settlements: [
      { id: "A", label: "Alpha", x: 120, y: 120 },
      { id: "B", label: "Beacon", x: 120, y: 410 },
      { id: "C", label: "Crest", x: 315, y: 265 },
      { id: "D", label: "Delta", x: 480, y: 105 },
      { id: "E", label: "Echo", x: 480, y: 430 },
      { id: "F", label: "Forge", x: 645, y: 265 },
      { id: "G", label: "Grove", x: 835, y: 120 },
      { id: "H", label: "Haven", x: 835, y: 410 }
    ],
    obstacles: [
      {
        x: 205, y: 150, w: 42, h: 130, label: "Shift",
        dynamic: true, axis: "y", min: 70, max: 330, speed: 82, dir: 1
      },
      {
        x: 385, y: 250, w: 40, h: 120, label: "Rift",
        dynamic: true, axis: "y", min: 80, max: 340, speed: 90, dir: -1
      },
      { x: 460, y: 230, w: 46, h: 75, label: "Core", dynamic: false },
      {
        x: 540, y: 120, w: 40, h: 120, label: "Rift",
        dynamic: true, axis: "y", min: 80, max: 340, speed: 85, dir: 1
      },
      {
        x: 720, y: 220, w: 42, h: 130, label: "Shift",
        dynamic: true, axis: "y", min: 70, max: 330, speed: 88, dir: -1
      }
    ]
  }
];
