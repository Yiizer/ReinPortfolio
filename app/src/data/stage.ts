import { ALL_PROJECTS, type Project } from "./projects";

/** A numbered pin on a project's stage screenshot. x/y are percentages of the image. */
export interface StagePin {
  x: number;
  y: number;
  title: string;
  text: string;
}

export interface StageProject {
  project: Project;
  /** Short silkscreen label printed on the project's chip in the hero board. */
  chip: string;
  /** The screenshot that stands on the stage and carries the pins. */
  shot: string;
  shotAlt: string;
  /** Pixel size of `shot`, so the stage can reserve its box before it loads. */
  width: number;
  height: number;
  pins: StagePin[];
}

function find(slug: string): Project {
  const p = ALL_PROJECTS.find((x) => x.slug === slug);
  if (!p) throw new Error(`Unknown project ${slug}`);
  return p;
}

// Feature captions (x/y mark where the stage camera zooms in) are drafts written from the screenshots.
export const STAGE: StageProject[] = [
  {
    project: find("artisan-pos"),
    chip: "POS",
    shot: "/projects/artisan/order-taking.png",
    shotAlt: "Artisan counter POS: menu grid on the left, current order and payment panel on the right",
    width: 1915,
    height: 963,
    pins: [
      {
        x: 39.5,
        y: 33,
        title: "Menu by category",
        text: "Baristas tap drinks and pastries from a grid filtered by All, Espresso or Pastry.",
      },
      {
        x: 66,
        y: 31,
        title: "Order ticket",
        text: "Each order can carry the customer's name, so the counter knows who to call.",
      },
      {
        x: 66,
        y: 54.5,
        title: "Cash or GCash",
        text: "The payment method is chosen at the till, before the order is confirmed.",
      },
      {
        x: 68.5,
        y: 12,
        title: "Live queue",
        text: "One switch takes staff from order entry to the kitchen queue: Received, Preparing, Ready.",
      },
    ],
  },
  {
    project: find("salo-sa-antipolo"),
    chip: "SALO",
    shot: "/projects/salo/table-management.png",
    shotAlt: "Salo sa Antipolo waiter portal: a grid of thirteen tables with their states, and order slips on the right",
    width: 1920,
    height: 960,
    pins: [
      {
        x: 26,
        y: 29,
        title: "Live table states",
        text: "Every table shows whether it is free, seated, has an active order or has paid.",
      },
      {
        x: 16,
        y: 31,
        title: "Walk-ins",
        text: "A waiter can mark a table occupied for walk-in guests before any order is taken.",
      },
      {
        x: 91,
        y: 31,
        title: "Order slips",
        text: "Each order gets a short code and its kitchen status in the waiter's sidebar.",
      },
      {
        x: 49.5,
        y: 4,
        title: "Three steps",
        text: "Select table, take order, submit: the whole waiter flow sits in one header.",
      },
    ],
  },
  {
    project: find("ar-arduino-thesis"),
    chip: "AR·UNO",
    shot: "/projects/arduino/rc-car-wiring-builder.jpg",
    shotAlt: "AR simulation: a 3D RC car with an Arduino UNO and L298N driver, next to a wiring checklist",
    width: 2400,
    height: 1080,
    pins: [
      {
        x: 10.5,
        y: 46,
        title: "Step-by-step wiring",
        text: "A checklist walks students through all nine connections and ticks each one off.",
      },
      {
        x: 44,
        y: 35,
        title: "Arduino UNO",
        text: "A 3D Arduino UNO the student wires up pin by pin.",
      },
      {
        x: 54,
        y: 41,
        title: "L298N motor driver",
        text: "The driver board between the Arduino and the motors, heatsink and terminals included.",
      },
      {
        x: 50,
        y: 10.5,
        title: "Instant check",
        text: "Each correct connection is confirmed on screen as soon as it is made.",
      },
    ],
  },
  {
    project: find("grindon"),
    chip: "GRIND",
    shot: "/projects/grindon/admin-orders.png",
    shotAlt: "GrindOn admin portal: the pending orders table with ship and decline actions",
    width: 1875,
    height: 973,
    pins: [
      {
        x: 6.5,
        y: 25.5,
        title: "Order alerts",
        text: "A badge on View Orders counts the orders waiting to be handled.",
      },
      {
        x: 66,
        y: 30,
        title: "Payment and receipt",
        text: "Cash on delivery or an uploaded receipt, shown beside each order.",
      },
      {
        x: 88,
        y: 29.5,
        title: "Ship or decline",
        text: "One click ships an order or declines it, and its status badge follows.",
      },
    ],
  },
];

export const ALSO_BUILT = ALL_PROJECTS.filter(
  (p) => !STAGE.some((s) => s.project.slug === p.slug)
);

/** Event the hero board fires to put a project in front on the stage. */
export const STAGE_SELECT_EVENT = "stage:select";
