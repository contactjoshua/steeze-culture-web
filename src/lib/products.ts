import tee from "@/assets/p-tee.jpg";
import pants from "@/assets/p-pants.jpg";
import jogger from "@/assets/p-jogger.jpg";
import cap from "@/assets/p-cap.jpg";
import shoes from "@/assets/p-shoes.jpg";
import jeans from "@/assets/p-jeans.jpg";

export type Category =
  | "T-Shirts" | "Shirts" | "Jackets" | "Lowers" | "Sportswear" | "Accessories";

export interface Product {
  id: string;
  name: string;
  description: string;
  category: Category;
  price: number;
  image: string;
  sizes: { size: string; stock: number }[];
  isNew?: boolean;
  isFeatured?: boolean;
}

export const CATEGORIES: Category[] = [
  "T-Shirts","Shirts","Jackets","Lowers","Sportswear","Accessories",
];

const tshirtSizes = ["S","M","L","XL","XXL"];
const waistSizes = ["28","30","32","34","36"];
const shoeSizes = ["UK 6","UK 7","UK 8","UK 9","UK 10","UK 11"];

export const PRODUCTS: Product[] = [
  {
    id: "concrete-tee",
    name: "Concrete Oversized Tee",
    description: "Heavyweight 240gsm cotton, boxy fit, washed for that lived-in feel. Subtle Steeze Culture chest hit in fire orange.",
    category: "T-Shirts",
    price: 1299,
    image: tee,
    sizes: tshirtSizes.map((s,i) => ({ size: s, stock: [12,8,3,15,0][i] })),
    isNew: true,
  },
  {
    id: "midnight-cargo",
    name: "Midnight Tactical Cargo",
    description: "Six-pocket utility cargos cut for movement. Adjustable hem, deep side stash pockets.",
    category: "Lowers",
    price: 2499,
    image: pants,
    sizes: waistSizes.map((s,i) => ({ size: s, stock: [6,10,14,4,2][i] })),
  },
  {
    id: "afterhours-jogger",
    name: "Afterhours Jogger",
    description: "Brushed fleece interior with neon drawcord. Tapered leg, ribbed cuff.",
    category: "Lowers",
    price: 1899,
    image: jogger,
    sizes: tshirtSizes.map((s,i) => ({ size: s, stock: [4,9,11,7,3][i] })),
    isNew: true,
  },
  {
    id: "ashfall-cap",
    name: "Ashfall Curved Cap",
    description: "Structured 6-panel with embroidered monogram. One size, snapback closure.",
    category: "Accessories",
    price: 899,
    image: cap,
    sizes: [{ size: "One Size", stock: 22 }],
  },
  {
    id: "blocknight-runner",
    name: "Blocknight Chunky Runner",
    description: "Triple-stack sole, orange TPU heel cage. Built for late commutes and longer nights.",
    category: "Accessories",
    price: 4499,
    image: shoes,
    sizes: shoeSizes.map((s,i) => ({ size: s, stock: [2,6,8,5,3,1][i] })),
  },
  {
    id: "underpass-jeans",
    name: "Underpass Distressed Jeans",
    description: "Rigid black denim with hand-shredded knees. Relaxed straight fit.",
    category: "Lowers",
    price: 2899,
    image: jeans,
    sizes: waistSizes.map((s,i) => ({ size: s, stock: [3,5,7,4,0][i] })),
    isNew: true,
  },
];

export const getProduct = (id: string) => PRODUCTS.find(p => p.id === id);

export function stockLabel(total: number): { label: string; tone: "ok" | "low" | "out" } {
  if (total <= 0) return { label: "Out of Stock", tone: "out" };
  if (total < 5) return { label: "Low Stock", tone: "low" };
  return { label: "In Stock", tone: "ok" };
}
