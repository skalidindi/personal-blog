export type Project = {
  id: string;
  name: string;
  description: string;
  href: string;
  sourceHref: string;
  tags: string[];
};

export const projects: Project[] = [
  {
    id: "pastry",
    name: "Pastry",
    description:
      "A free, native macOS clipboard manager. Press ⇧⌘V for a strip of cards at the bottom of the screen, search your history, and paste into the app you were in.",
    href: "https://pastry.santoshk.me",
    sourceHref: "https://github.com/skalidindi/pastry",
    tags: ["Swift", "SwiftUI", "macOS"],
  },
];
