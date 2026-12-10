import Link from "next/link";
import { Github, UploadCloud, ShieldCheck, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BodyText, SectionEyebrow, SectionHeading } from "@/components/ui/typography";

export function CommunitySection() {
  return (
    <section id="community" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 scroll-mt-24">
      <div className="aero-card rounded-[22px] p-7 sm:p-10 lg:p-12">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          <div className="min-w-0 lg:col-span-6 space-y-5">
            <SectionEyebrow>For independent builders</SectionEyebrow>
            <SectionHeading className="lg:text-[38px] lg:leading-[1.12]">
              Built by independent minds.
            </SectionHeading>
            <BodyText className="max-w-xl">
              Whether you shipped a weekend CLI utility, a native desktop app,
              or an ambitious open-source framework, The Hub gives your work a
              calm, permanent home—complete with GitHub release links, rich
              previews, and a curious community.
            </BodyText>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button size="lg" variant="primary" asChild>
                <Link href="/submit">
                  Publish Your Project
                  <ArrowRight className="h-4.5 w-4.5" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/discover">Browse Showcase</Link>
              </Button>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-6 divide-y divide-[#D6E6F2] border-t border-b border-[#D6E6F2] lg:border-t-0 lg:border-b-0">
            {[
              {
                icon: Github,
                title: "One-click GitHub import",
                desc: "Pull repository metadata, README, topics, and latest release assets safely.",
              },
              {
                icon: UploadCloud,
                title: "Product-grade presentation",
                desc: "Showcase screenshots, demo videos, documentation, and supported platforms.",
              },
              {
                icon: ShieldCheck,
                title: "Curated & trustworthy",
                desc: "Verified release sources, clean metadata, and zero noisy ad clutter.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-4 py-4.5 first:pt-0 last:pb-0"
                >
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#F2F8FC] text-[#248DD4] border border-[#D6E6F2]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="font-display text-[16px] font-bold tracking-[-0.015em] text-[#142D40]">
                      {item.title}
                    </h3>
                    <p className="mt-0.5 font-sans text-[14.5px] leading-snug text-[#5C7487]">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
