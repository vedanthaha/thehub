"use client";

import * as React from "react";
import { Check, X, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionEyebrow } from "@/components/ui/typography";

interface QueueItem {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  status: string;
  created_at: string;
}

interface ReportItem {
  id: string;
  project_id: string;
  reason: string;
  status: string;
  created_at: string;
}

interface ModerationLogItem {
  id: string;
  project_id: string;
  action: string;
  note: string;
  created_at: string;
}

export function ModerationClient({
  initialQueue,
  initialReports,
  initialLogs,
}: {
  initialQueue: QueueItem[];
  initialReports: ReportItem[];
  initialLogs: ModerationLogItem[];
}) {
  const [queue, setQueue] = React.useState(initialQueue);
  const [busyId, setBusyId] = React.useState<string | null>(null);

  const handleAction = async (projectId: string, action: "approve" | "reject") => {
    setBusyId(projectId);
    try {
      const res = await fetch("/api/admin/moderation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId, action }),
      });
      if (res.ok) {
        setQueue((prev) => prev.filter((item) => item.id !== projectId));
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div>
        <SectionEyebrow>Moderation</SectionEyebrow>
        <h1 className="mt-1 font-display text-[32px] font-bold text-[#142D40]">
          Review Queue &amp; Reports
        </h1>
      </div>

      <section className="space-y-4">
        <h2 className="font-display text-[20px] font-bold text-[#142D40]">
          Pending Review ({queue.length})
        </h2>
        {queue.length === 0 ? (
          <div className="aero-card rounded-[18px] p-8 text-center font-sans text-[15px] text-[#5C7487]">
            No projects awaiting moderation review.
          </div>
        ) : (
          <div className="aero-card rounded-[18px] divide-y divide-[#D6E6F2]">
            {queue.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="font-display text-[17px] font-bold text-[#142D40]">
                    {item.name}
                  </p>
                  <p className="font-sans text-[14px] text-[#5C7487]">{item.tagline}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    size="sm"
                    variant="primary"
                    disabled={busyId === item.id}
                    onClick={() => handleAction(item.id, "approve")}
                  >
                    <Check className="h-4 w-4" />
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busyId === item.id}
                    onClick={() => handleAction(item.id, "reject")}
                  >
                    <X className="h-4 w-4" />
                    Reject
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="aero-card rounded-[18px] p-5 space-y-3">
          <h2 className="font-display text-[18px] font-bold text-[#142D40] flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-[#248DD4]" />
            Open Reports ({initialReports.length})
          </h2>
          {initialReports.length === 0 ? (
            <p className="font-sans text-[14px] text-[#5C7487]">No open abuse reports.</p>
          ) : (
            <ul className="divide-y divide-[#D6E6F2] text-[14px]">
              {initialReports.map((r) => (
                <li key={r.id} className="py-2.5">
                  <p className="font-medium text-[#142D40]">{r.reason}</p>
                  <p className="font-mono text-[12px] text-[#5C7487]">{r.project_id}</p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="aero-card rounded-[18px] p-5 space-y-3">
          <h2 className="font-display text-[18px] font-bold text-[#142D40]">
            Recent Moderation Logs ({initialLogs.length})
          </h2>
          {initialLogs.length === 0 ? (
            <p className="font-sans text-[14px] text-[#5C7487]">No moderation actions recorded yet.</p>
          ) : (
            <ul className="divide-y divide-[#D6E6F2] text-[14px]">
              {initialLogs.map((log) => (
                <li key={log.id} className="py-2.5 flex items-center justify-between">
                  <span className="font-mono text-[13px] text-[#142D40]">{log.action}</span>
                  <span className="font-sans text-[12.5px] text-[#5C7487]">
                    {log.created_at.slice(0, 10)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
