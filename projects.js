// ─────────────────────────────────────────────────────────────
//  Your projects live here. Add, remove, or reorder entries.
//
//  title     – required
//  status    – short label, e.g. "In progress", "Prototype", "Shipped", "Idea"
//  year      – optional
//  summary   – one or two sentences
//  tags      – short list of tools / topics
//  tone      – optional card color (defaults to a graphite gray)
//  image     – optional path/URL to a full-bleed cover image
//  logo      – optional path/URL to a logo shown centered on the card
//              (with neither, the project's initials are drawn)
//  link      – optional live link
//  source    – optional repo link
// ─────────────────────────────────────────────────────────────

window.PROJECTS = [
  {
    title: "EventU",
    image: "assets/eventu-card.svg",
    status: "In progress",
    year: "2026",
    summary: "An interactive 3D event map of the UNL campus: buildings from OpenStreetMap, event markers, and a list you can filter by day, category and place.",
    tags: ["TypeScript", "MapLibre", "deck.gl", "Vite", "PWA"],
    link: "https://rileymead.github.io/EventsU/",
    source: "https://github.com/rileymead/EventsU",
  },

  {
    title: "Chalkwise",
    image: "assets/chalkwise-card.svg",
    status: "Prototype",
    year: "2026",
    summary: "A patient math tutor for iPhone and iPad. It writes each problem on a whiteboard (a chalkboard in Dark Mode) as it talks, and stops before each step to ask what comes next.",
    tags: ["Swift", "SwiftUI", "iOS", "Swift Student Challenge"],
    source: "https://github.com/Rileymead/Chalkwise",
  },

  {
    title: "Project Three",
    status: "In progress",
    year: "2026",
    summary: "Placeholder — swap this out for a real project in projects.js.",
    tags: ["Placeholder"],
  },
  {
    title: "Project Four",
    status: "Idea",
    year: "2026",
    summary: "Placeholder — swap this out for a real project in projects.js.",
    tags: ["Placeholder"],
  },
  {
    title: "Project Five",
    status: "Shipped",
    year: "2025",
    summary: "Placeholder — swap this out for a real project in projects.js.",
    tags: ["Placeholder"],
  },
  {
    title: "Startup Dispatch",
    image: "assets/startup-dispatch-card.svg",
    status: "In progress",
    year: "2026",
    summary: "Daily startup news, explained fast. An Instagram account that covers the startup and tech stories that matter, in about a minute.",
    tags: ["Instagram", "Startup news", "Brand design"],
    link: "https://www.instagram.com/startupdispatch/",
  },

  {
    title: "Workbench",
    logo: "assets/workbench-logo.svg",
    status: "In progress",
    year: "2026",
    summary: "This page. A quiet home base for everything I'm building, tinkering with, or thinking about.",
    tags: ["HTML", "CSS", "JavaScript"],
    link: "",
    source: "https://github.com/rileymead/riley-projects",
  },
];
