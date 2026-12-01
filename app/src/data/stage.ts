import { ALL_PROJECTS, type Project } from "./projects";

/** Where the stage camera looks: x/y are percentages of the screenshot, z is the zoom (1 = whole screen). */
export interface Focus {
  x: number;
  y: number;
  z: number;
}

/**
 * One beat of a project's flow: a screen, what happens on it, and the part
 * of the screen the camera settles on after showing it whole.
 */
export interface FlowStep {
  src: string;
  width: number;
  height: number;
  title: string;
  text: string;
  focus: Focus;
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
    cover: "/projects/artisan/till-stock.png",
    coverWidth: 3840,
    coverHeight: 1926,
    steps: [
      {
        src: "/projects/artisan/pin-login.png",
        width: 3840,
        height: 1926,
        title: "Sign in with a PIN",
        text: "Staff open the till with a four-digit PIN; managers can use a full login instead.",
        focus: { x: 50, y: 58, z: 1.6 },
      },
      {
        src: "/projects/artisan/till-stock.png",
        width: 3840,
        height: 1926,
        title: "Build the order",
        text: "The real menu, by category. Anything the kitchen has run out of is flagged before it is sold.",
        focus: { x: 32, y: 58, z: 1.5 },
      },
      {
        src: "/projects/artisan/order-taking.png",
        width: 3840,
        height: 1926,
        title: "Name it, then take payment",
        text: "The ticket can carry the customer's name, and cash or GCash is chosen before confirming.",
        focus: { x: 66, y: 50, z: 1.6 },
      },
      {
        src: "/projects/artisan/live-queue.png",
        width: 3840,
        height: 1926,
        title: "Into the live queue",
        text: "Confirmed orders go straight to the kitchen queue: Received, Preparing, Ready, Completed.",
        focus: { x: 48, y: 15, z: 1.6 },
      },
      {
        src: "/projects/artisan/menu-recipes.png",
        width: 3840,
        height: 1926,
        title: "Recipes tie the menu to stock",
        text: "Each item knows its recipe, so every sale draws down ingredient stock, low stock is flagged, and sold-out items stop at the till.",
        focus: { x: 46, y: 72, z: 1.5 },
      },
      {
        src: "/projects/artisan/profit-history.png",
        width: 3840,
        height: 1926,
        title: "Profit, not just sales",
        text: "Each day nets revenue against recipe cost, waste, stock adjustments and expenses.",
        focus: { x: 50, y: 52, z: 1.4 },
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
        width: 3840,
        height: 1926,
        title: "A waiter signs in",
        text: "Every waiter on the floor has their own account.",
        focus: { x: 50, y: 52, z: 1.5 },
      },
      {
        src: "/projects/salo/table-management.png",
        width: 1920,
        height: 960,
        title: "Pick a table",
        text: "Each table shows whether it is free, seated, has an active order or has paid.",
        focus: { x: 26, y: 30, z: 1.6 },
      },
      {
        src: "/projects/salo/menu-ordering.png",
        width: 1920,
        height: 960,
        title: "Order at the table",
        text: "Dishes are added from the menu and the summary totals up as you go.",
        focus: { x: 30, y: 32, z: 1.6 },
      },
      {
        src: "/projects/salo/waiter-slip.png",
        width: 800,
        height: 449,
        title: "Follow it to the table",
        text: "The waiter's own slips show each order's items and kitchen status, then mark it served.",
        focus: { x: 88, y: 72, z: 1.6 },
      },
      {
        src: "/projects/salo/cashier-payment.png",
        width: 1920,
        height: 960,
        title: "The cashier settles the bill",
        text: "Discounts, VAT and service charge are applied, then the receipt prints.",
        focus: { x: 89, y: 72, z: 1.6 },
      },
      {
        src: "/projects/salo/admin-overview.png",
        width: 3840,
        height: 1926,
        title: "The admin sees the floor live",
        text: "Active orders, occupied tables and today's revenue in one view.",
        focus: { x: 90, y: 45, z: 1.6 },
      },
      {
        src: "/projects/salo/admin-menu.png",
        width: 3840,
        height: 1926,
        title: "A menu that runs itself",
        text: "Each dish shows whether it is available, how many servings are left and the hours it is sold.",
        focus: { x: 40, y: 40, z: 1.4 },
      },
    ],
  },
  {
    project: find("grindon"),
    cover: "/projects/grindon/storefront-hero.png",
    coverWidth: 3840,
    coverHeight: 1926,
    steps: [
      {
        src: "/projects/grindon/storefront-hero.png",
        width: 3840,
        height: 1926,
        title: "Land on the storefront",
        text: "A shop for custom esports jerseys and teamwear.",
        focus: { x: 35, y: 42, z: 1.6 },
      },
      {
        src: "/projects/grindon/product-catalog.png",
        width: 3840,
        height: 1926,
        title: "Browse the line-up",
        text: "Every jersey with its price, straight from the product catalogue.",
        focus: { x: 50, y: 52, z: 1.4 },
      },
      {
        src: "/projects/grindon/product-customizer.png",
        width: 3840,
        height: 1926,
        title: "Choose a size",
        text: "Size and quantity are picked against the stock that is left.",
        focus: { x: 65, y: 72, z: 1.6 },
      },
      {
        src: "/projects/grindon/shopping-cart.png",
        width: 1880,
        height: 966,
        title: "Check the cart",
        text: "The cart keeps every item, size and total, even after a refresh.",
        focus: { x: 50, y: 38, z: 1.6 },
      },
      {
        src: "/projects/grindon/shipping-map-pin.png",
        width: 1873,
        height: 963,
        title: "Pin the delivery address",
        text: "Shoppers drop a pin on a map (Leaflet and OpenStreetMap) for delivery.",
        focus: { x: 50, y: 88, z: 1.6 },
      },
      {
        src: "/projects/grindon/payment-checkout.png",
        width: 1868,
        height: 967,
        title: "Pay and place the order",
        text: "Cash on delivery, GCash or online banking, then one button to place it.",
        focus: { x: 50, y: 72, z: 1.6 },
      },
      {
        src: "/projects/grindon/admin-orders.png",
        width: 3840,
        height: 1926,
        title: "The shop ships it",
        text: "Admins see the order with its payment, then ship or decline it.",
        focus: { x: 88, y: 29, z: 1.6 },
      },
    ],
  },
];

export const ALSO_BUILT = ALL_PROJECTS.filter(
  (p) => !STAGE.some((s) => s.project.slug === p.slug)
);

/** Event the hero fires to put a project in front on the stage. */
export const STAGE_SELECT_EVENT = "stage:select";
