import { ALL_PROJECTS, type Project } from "./projects";

/** Where the stage camera looks: x/y are percentages of the screenshot, z is the zoom (1 = whole screen). */
export interface Focus {
  x: number;
  y: number;
  z: number;
}

/**
 * One beat of a project's flow: a screen, what happens on it, and a camera
 * move from one point to another while the caption is read.
 */
export interface FlowStep {
  src: string;
  width: number;
  height: number;
  title: string;
  text: string;
  from: Focus;
  to: Focus;
}

export interface StageProject {
  project: Project;
  /** The screen that stands for the project in the hero and on its thumbnail. */
  cover: string;
  coverWidth: number;
  coverHeight: number;
  steps: FlowStep[];
}

function find(slug: string): Project {
  const p = ALL_PROJECTS.find((x) => x.slug === slug);
  if (!p) throw new Error(`Unknown project ${slug}`);
  return p;
}

// Step captions are drafts written from the screenshots; confirm before launch.
export const STAGE: StageProject[] = [
  {
    project: find("artisan-pos"),
    cover: "/projects/artisan/order-taking.png",
    coverWidth: 1915,
    coverHeight: 963,
    steps: [
      {
        src: "/projects/artisan/pin-login.png",
        width: 1914,
        height: 963,
        title: "Sign in with a PIN",
        text: "Staff open the till with a four-digit PIN; managers can use a full login instead.",
        from: { x: 50, y: 45, z: 1 },
        to: { x: 50, y: 58, z: 1.7 },
      },
      {
        src: "/projects/artisan/order-taking.png",
        width: 1915,
        height: 963,
        title: "Build the order",
        text: "Drinks and pastries are tapped in from a menu filtered by category.",
        from: { x: 50, y: 50, z: 1 },
        to: { x: 39, y: 33, z: 1.9 },
      },
      {
        src: "/projects/artisan/order-taking.png",
        width: 1915,
        height: 963,
        title: "Name it, then take payment",
        text: "The ticket can carry the customer's name, and cash or GCash is chosen before confirming.",
        from: { x: 66, y: 30, z: 1.9 },
        to: { x: 66, y: 54, z: 2.1 },
      },
      {
        src: "/projects/artisan/live-queue.png",
        width: 1911,
        height: 959,
        title: "Into the live queue",
        text: "Confirmed orders go straight to the kitchen queue: Received, Preparing, Ready, Completed.",
        from: { x: 50, y: 40, z: 1 },
        to: { x: 48, y: 15, z: 1.7 },
      },
      {
        src: "/projects/artisan/menu-management.png",
        width: 1901,
        height: 962,
        title: "Stock, item by item",
        text: "Managers mark items and add-ons in or out of stock, and the till follows.",
        from: { x: 50, y: 35, z: 1.15 },
        to: { x: 62, y: 60, z: 1.8 },
      },
      {
        src: "/projects/artisan/order-history.png",
        width: 1914,
        height: 964,
        title: "Close the day",
        text: "Sales are reviewed by day, week or month, split into cash and GCash.",
        from: { x: 50, y: 50, z: 1 },
        to: { x: 50, y: 38, z: 1.5 },
      },
    ],
  },
  {
    project: find("salo-sa-antipolo"),
    cover: "/projects/salo/table-management.png",
    coverWidth: 1920,
    coverHeight: 960,
    steps: [
      {
        src: "/projects/salo/waiter-login.png",
        width: 1915,
        height: 960,
        title: "A waiter signs in",
        text: "Every waiter on the floor has their own account.",
        from: { x: 50, y: 50, z: 1 },
        to: { x: 50, y: 52, z: 1.5 },
      },
      {
        src: "/projects/salo/table-management.png",
        width: 1920,
        height: 960,
        title: "Pick a table",
        text: "Each table shows whether it is free, seated, has an active order or has paid.",
        from: { x: 50, y: 40, z: 1 },
        to: { x: 26, y: 30, z: 1.8 },
      },
      {
        src: "/projects/salo/menu-ordering.png",
        width: 1920,
        height: 960,
        title: "Order at the table",
        text: "Dishes are added from the menu and the summary totals up as you go.",
        from: { x: 18, y: 32, z: 2 },
        to: { x: 90, y: 20, z: 2 },
      },
      {
        src: "/projects/salo/cashier-payment.png",
        width: 1920,
        height: 960,
        title: "The cashier settles the bill",
        text: "Discounts, VAT and service charge are applied, then the receipt prints.",
        from: { x: 89, y: 72, z: 1.9 },
        to: { x: 11, y: 40, z: 1.9 },
      },
      {
        src: "/projects/salo/admin-overview.png",
        width: 1920,
        height: 960,
        title: "The admin sees the floor live",
        text: "Active orders, occupied tables and today's revenue in one view.",
        from: { x: 45, y: 30, z: 1.1 },
        to: { x: 90, y: 45, z: 2 },
      },
      {
        src: "/projects/salo/admin-billing.png",
        width: 1920,
        height: 960,
        title: "Every bill on record",
        text: "Completed orders with their totals and times, each with its receipt.",
        from: { x: 50, y: 35, z: 1 },
        to: { x: 50, y: 40, z: 1.4 },
      },
    ],
  },
  {
    project: find("grindon"),
    cover: "/projects/grindon/storefront-hero.png",
    coverWidth: 1872,
    coverHeight: 965,
    steps: [
      {
        src: "/projects/grindon/storefront-hero.png",
        width: 1872,
        height: 965,
        title: "Land on the storefront",
        text: "A shop for custom esports jerseys and teamwear.",
        from: { x: 50, y: 45, z: 1 },
        to: { x: 35, y: 42, z: 1.6 },
      },
      {
        src: "/projects/grindon/product-catalog.png",
        width: 1871,
        height: 964,
        title: "Browse the line-up",
        text: "Every jersey with its price, straight from the product catalogue.",
        from: { x: 50, y: 40, z: 1 },
        to: { x: 50, y: 52, z: 1.4 },
      },
      {
        src: "/projects/grindon/product-customizer.png",
        width: 1870,
        height: 964,
        title: "Choose a size",
        text: "Size and quantity are picked against the stock that is left.",
        from: { x: 40, y: 45, z: 1.2 },
        to: { x: 65, y: 72, z: 2.2 },
      },
      {
        src: "/projects/grindon/shopping-cart.png",
        width: 1880,
        height: 966,
        title: "Check the cart",
        text: "The cart keeps every item, size and total, even after a refresh.",
        from: { x: 50, y: 40, z: 1 },
        to: { x: 50, y: 38, z: 1.6 },
      },
      {
        src: "/projects/grindon/shipping-map-pin.png",
        width: 1873,
        height: 963,
        title: "Pin the delivery address",
        text: "Shoppers drop a pin on a map (Leaflet and OpenStreetMap) for delivery.",
        from: { x: 50, y: 85, z: 1.6 },
        to: { x: 50, y: 88, z: 2 },
      },
      {
        src: "/projects/grindon/payment-checkout.png",
        width: 1868,
        height: 967,
        title: "Pay and place the order",
        text: "Cash on delivery, GCash or online banking, then one button to place it.",
        from: { x: 50, y: 26, z: 1.8 },
        to: { x: 50, y: 72, z: 1.8 },
      },
      {
        src: "/projects/grindon/admin-orders.png",
        width: 1875,
        height: 973,
        title: "The shop ships it",
        text: "Admins see the order with its payment, then ship or decline it.",
        from: { x: 80, y: 29, z: 2 },
        to: { x: 88, y: 29, z: 2.2 },
      },
    ],
  },
];

export const ALSO_BUILT = ALL_PROJECTS.filter(
  (p) => !STAGE.some((s) => s.project.slug === p.slug)
);

/** Event the hero fires to put a project in front on the stage. */
export const STAGE_SELECT_EVENT = "stage:select";
