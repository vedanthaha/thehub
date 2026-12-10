import { CollectionItem } from "@/types/hub";

export const COLLECTIONS: CollectionItem[] = [
  {
    slug: "essential-developer-tools",
    name: "Essential Developer Tools",
    description:
      "Fast local profilers, terminal companions, and inspection utilities built for everyday engineering workflows.",
    editor: {
      name: "The Hub Editorial",
      role: "Curated Showcase",
    },
    projectSlugs: ["tracekit-cli", "atlas-agent-inspector", "typecheck-contrast-lab"],
    categoryFocus: ["developer-tools", "open-source"],
    accentTint: "#248DD4",
  },
  {
    slug: "best-open-source-utilities",
    name: "Best Open Source Utilities",
    description:
      "Transparent, MIT- and Apache-licensed utilities you can inspect, fork, and run without vendor lock-in.",
    editor: {
      name: "The Hub Editorial",
      role: "Curated Showcase",
    },
    projectSlugs: ["windpane-tiler", "tracekit-cli", "lumen-audio-lab"],
    categoryFocus: ["open-source", "utilities"],
    accentTint: "#71B96A",
  },
  {
    slug: "local-ai-tools",
    name: "Local AI Tools",
    description:
      "Inspect agent traces, debug tool calls, and run intelligent workflows right on your own machine.",
    editor: {
      name: "The Hub Editorial",
      role: "Curated Showcase",
    },
    projectSlugs: ["atlas-agent-inspector", "relay-file-pipelines"],
    categoryFocus: ["ai-ml", "automation"],
    accentTint: "#59C7DF",
  },
  {
    slug: "productivity-essentials",
    name: "Productivity Essentials",
    description:
      "Calm, local-first workspaces, window tilers, and distraction-free tools that stay out of your way.",
    editor: {
      name: "The Hub Editorial",
      role: "Curated Showcase",
    },
    projectSlugs: ["folio-local-notes", "windpane-tiler", "relay-file-pipelines"],
    categoryFocus: ["productivity", "desktop-apps"],
    accentTint: "#71B96A",
  },
  {
    slug: "creative-software",
    name: "Creative Software",
    description:
      "Expressive audio workstations, live GLSL shader studios, and visual craft tools made by independent studios.",
    editor: {
      name: "The Hub Editorial",
      role: "Curated Showcase",
    },
    projectSlugs: ["lumen-audio-lab", "prism-shader-studio", "skydrift-glider"],
    categoryFocus: ["design-creative", "games"],
    accentTint: "#248DD4",
  },
  {
    slug: "useful-automation-projects",
    name: "Useful Automation Projects",
    description:
      "Declarative file pipelines, background watchers, and repeatable workflows that eliminate busywork.",
    editor: {
      name: "The Hub Editorial",
      role: "Curated Showcase",
    },
    projectSlugs: ["relay-file-pipelines", "tracekit-cli"],
    categoryFocus: ["automation", "utilities"],
    accentTint: "#59C7DF",
  },
  {
    slug: "indie-desktop-applications",
    name: "Indie Desktop Applications",
    description:
      "Native macOS, Windows, and Linux software crafted for speed, offline reliability, and tactile polish.",
    editor: {
      name: "The Hub Editorial",
      role: "Curated Showcase",
    },
    projectSlugs: ["lumen-audio-lab", "folio-local-notes", "windpane-tiler", "skydrift-glider"],
    categoryFocus: ["desktop-apps", "productivity"],
    accentTint: "#248DD4",
  },
  {
    slug: "tools-for-web-developers",
    name: "Tools for Web Developers",
    description:
      "Browser-native studios, accessibility contrast labs, and real-time shader sandboxes for modern web builders.",
    editor: {
      name: "The Hub Editorial",
      role: "Curated Showcase",
    },
    projectSlugs: ["typecheck-contrast-lab", "prism-shader-studio", "atlas-agent-inspector"],
    categoryFocus: ["web-apps", "design-creative"],
    accentTint: "#59C7DF",
  },
];
