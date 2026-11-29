import { Category, Direction } from "./types";

const RULES: { category: Category; words: string[] }[] = [
  { category: Category.Groceries, words: ["seoudi", "gourmet", "carrefour", "spinneys", "hyper", "market", "metro", "kazyon", "fresh", "grocer", "bim", "oscar", "talabat mart", "breadfast"] },
  { category: Category.Dining, words: ["cafe", "coffee", "restaurant", "starbucks", "costa", "mcdonald", "kfc", "pizza", "burger", "bakery", "juice", "sushi", "grill", "cilantro", "talabat", "elmenus"] },
  { category: Category.Transport, words: ["uber", "careem", "swvl", "indrive", "didi", "petrol", "fuel", "mobil", "chillout", "wataniya", "parking", "toll", "taxi"] },
  { category: Category.Bills, words: ["vodafone", "orange", "etisalat", "we telecom", "telecom", "electric", "water", "internet", "netflix", "spotify", "shahid", "icloud", "subscription", "gym", "openai", "anthropic", "github"] },
  { category: Category.Health, words: ["pharmacy", "seif", "ezaby", "clinic", "hospital", "lab", "medical", "dawaa", "صيدلية"] },
  { category: Category.Shopping, words: ["amazon", "noon", "jumia", "ikea", "zara", "h&m", "decathlon", "b.tech", "2b", "apple"] },
];

export function categorize(merchant: string, direction: Direction, transfer: boolean): Category {
  if (transfer) return Category.Transfers;
  if (direction === Direction.In) return Category.Income;
  const m = merchant.toLowerCase();
  return RULES.find((r) => r.words.some((w) => m.includes(w)))?.category ?? Category.Other;
}
