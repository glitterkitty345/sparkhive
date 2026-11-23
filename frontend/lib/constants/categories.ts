export const CATEGORIES = [
  {
    id: "social-impact",
    label: "Social Impact",
    subcategories: [
      "Public Health",
      "Healthcare Systems",
      "Community Development",
      "Education",
      "Workforce & Economic Mobility",
      "Housing & Urban Development",
      "Environment & Climate",
      "Energy & Sustainability",
      "Government & Public Policy",
      "Social Systems & Equity",
      "Others",
    ],
  },
  {
    id: "science-tech",
    label: "Science & Technology",
    subcategories: [
      "Robotics & AI",
      "Technology & Infrastructure",
      "Data & Information Systems",
      "Cybersecurity & Privacy",
      "Biotechnology & Life Sciences",
      "Advanced Manufacturing",
      "Space & Aerospace",
      "Others",
    ],
  },
  {
    id: "business-industry",
    label: "Business & Industry",
    subcategories: [
      "Business & Markets",
      "Supply Chain & Logistics",
      "Finance & Financial Systems",
      "Consumer Behavior",
      "Media & Communications",
      "Others",
    ],
  },
  {
    id: "human-cultural",
    label: "Human & Cultural Systems",
    subcategories: [
      "Psychology & Human Behavior",
      "Culture & Society",
      "Ethics & Philosophy",
      "Arts & Creative Systems",
      "Future Systems & Foresight",
      "Others",
    ],
  },
  {
    id: "others",
    label: "Others",
    subcategories: [],
  },
] as const;

export type CategoryID = (typeof CATEGORIES)[number]["id"];
export type CategoryLabel = (typeof CATEGORIES)[number]["label"];

export function getSubcategories(categoryLabel: string): string[] {
  const category = CATEGORIES.find((c) => c.label === categoryLabel);
  return category ? [...category.subcategories] : [];
}

export function getAllCategoryLabels(): string[] {
  return CATEGORIES.map((c) => c.label);
}
