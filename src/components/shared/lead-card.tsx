"use client";

import Link from "next/link";
import { Building2, Globe, MapPin, Users, UserRound } from "lucide-react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export interface LeadCardData {
  _id: string;
  companyName: string;
  website?: string;
  industry?: string;
  location?: string;
  companySize?: string;
  decisionMaker?: { name?: string; title?: string; email?: string };
  leadScore: number;
  scoreReasoning?: string;
  status: string;
}

export const STATUS_LABELS: Record<string, { label: string; variant: "default" | "secondary" | "success" | "warning" | "destructive" | "info" }> = {
  new: { label: "New", variant: "info" },
  researched: { label: "Researched", variant: "default" },
  not_contacted: { label: "Not contacted", variant: "secondary" },
  sent: { label: "Sent", variant: "warning" },
  opened: { label: "Opened", variant: "info" },
  replied: { label: "Replied", variant: "success" },
  meeting_booked: { label: "Meeting booked", variant: "success" },
  disqualified: { label: "Disqualified", variant: "destructive" },
};

function scoreColor(score: number) {
  if (score >= 75) return "text-emerald-400 border-emerald-400/40";
  if (score >= 55) return "text-amber-400 border-amber-400/40";
  return "text-red-400 border-red-400/40";
}

export function LeadCard({ lead, index = 0 }: { lead: LeadCardData; index?: number }) {
  const status = STATUS_LABELS[lead.status] ?? STATUS_LABELS.new;
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
    >
      <Link href={`/leads/${lead._id}`}>
        <Card className="glass group h-full cursor-pointer transition-colors hover:border-primary/40">
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                  <Building2 className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold leading-tight group-hover:text-violet-300">{lead.companyName}</h3>
                  <p className="text-xs text-muted-foreground">{lead.industry ?? "—"}</p>
                </div>
              </div>
              <div
                className={cn(
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border text-sm font-bold",
                  scoreColor(lead.leadScore)
                )}
                title={lead.scoreReasoning}
              >
                {Math.round(lead.leadScore)}
              </div>
            </div>

            <div className="mt-4 space-y-1.5 text-sm text-muted-foreground">
              {lead.decisionMaker?.name && (
                <p className="flex items-center gap-2">
                  <UserRound className="h-3.5 w-3.5" />
                  {lead.decisionMaker.name}
                  {lead.decisionMaker.title ? ` · ${lead.decisionMaker.title}` : ""}
                </p>
              )}
              {lead.location && (
                <p className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5" /> {lead.location}
                </p>
              )}
              {lead.companySize && (
                <p className="flex items-center gap-2">
                  <Users className="h-3.5 w-3.5" /> {lead.companySize}
                </p>
              )}
              {lead.website && (
                <p className="flex items-center gap-2 truncate">
                  <Globe className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{lead.website.replace(/^https?:\/\//, "")}</span>
                </p>
              )}
            </div>

            <div className="mt-4">
              <Badge variant={status.variant}>{status.label}</Badge>
            </div>
          </CardContent>
        </Card>
      </Link>
    </motion.div>
  );
}
