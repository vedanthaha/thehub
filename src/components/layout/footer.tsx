import Link from "next/link";
import { Github, Globe, ArrowUpRight } from "lucide-react";
import { HubLogo } from "@/components/layout/navbar";

const footerGroups = [
  {
    title: "Explore",
    links: [
      { label: "Discover", href: "/discover" },
      { label: "Popular This Week", href: "/popular" },
      { label: "Latest Launches", href: "/latest" },
      { label: "Categories", href: "/categories" },
      { label: "Collections", href: "/collections" },
    ],
  },
  {
    title: "Makers",
    links: [
      { label: "Publish a Project", href: "/submit" },
      { label: "GitHub Import", href: "/submit?mode=github" },
      { label: "Creator Studio", href: "/dashboard" },
      { label: "Open Source", href: "/categories/open-source" },
    ],
  },
  {
    title: "Platform",
    links: [
      { label: "About The Hub", href: "/#community" },
      { label: "Sign In", href: "/login" },
      { label: "Profile Settings", href: "/settings/profile" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-24 border-t border-[#D2E8F4] bg-white/55 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-4">
            <HubLogo />
            <p className="max-w-sm text-[15px] leading-relaxed text-[#607789]">
              A home for things people build. Discover independent software,
              developer tools, open-source utilities, and thoughtful experiments.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <Link
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-9 items-center gap-2 rounded-full border border-[#D2E8F4] bg-white/80 px-3.5 text-sm font-medium text-[#142D40] transition-colors hover:border-[#248DD4]/50 hover:bg-white"
              >
                <Github className="h-4 w-4 text-[#248DD4]" />
                GitHub
                <ArrowUpRight className="h-3.5 w-3.5 text-[#607789]" />
              </Link>
              <Link
                href="/discover"
                className="inline-flex h-9 items-center gap-2 rounded-full border border-[#D2E8F4] bg-white/80 px-3.5 text-sm font-medium text-[#142D40] transition-colors hover:border-[#248DD4]/50 hover:bg-white"
              >
                <Globe className="h-4 w-4 text-[#59C7DF]" />
                Discover
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            {footerGroups.map((group) => (
              <div key={group.title} className="space-y-3.5">
                <h3 className="text-sm font-semibold tracking-wide text-[#142D40]">
                  {group.title}
                </h3>
                <ul className="space-y-2.5">
                  {group.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-[15px] text-[#607789] transition-colors hover:text-[#248DD4]"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#D2E8F4] pt-7 text-sm text-[#607789] sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} The Hub. Build something. Put it out there.
          </p>
          <p className="inline-flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#71B96A]" aria-hidden="true" />
            Aero Glass / Modern Editorial
          </p>
        </div>
      </div>
    </footer>
  );
}
