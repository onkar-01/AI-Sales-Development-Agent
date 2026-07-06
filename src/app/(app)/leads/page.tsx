"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Users, Download, Search, Bot } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { LeadCard, type LeadCardData, STATUS_LABELS } from "@/components/shared/lead-card";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function LeadsPage() {
  const [leads, setLeads] = useState<LeadCardData[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("all");
  const [q, setQ] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ status, ...(q ? { q } : {}), limit: "60" });
      const res = await fetch(`/api/leads?${params}`);
      if (res.ok) {
        const json = await res.json();
        setLeads(json.leads);
      }
    } finally {
      setLoading(false);
    }
  }, [status, q]);

  useEffect(() => {
    const t = setTimeout(load, q ? 300 : 0);
    return () => clearTimeout(t);
  }, [load, q]);

  return (
    <div>
      <PageHeader
        title="Leads"
        description="Every company your AI SDR has found or you've added"
        actions={
          <>
            <Button variant="outline" asChild>
              <a href="/api/leads/export" download>
                <Download className="h-4 w-4" /> Export CSV
              </a>
            </Button>
            <Button variant="gradient" asChild>
              <Link href="/research">
                <Bot className="h-4 w-4" /> Find leads
              </Link>
            </Button>
          </>
        }
      />

      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search companies…" value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" />
        </div>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {Object.entries(STATUS_LABELS).map(([value, { label }]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-52 rounded-xl" />
          ))}
        </div>
      ) : leads.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No leads yet"
          description="Run the AI Research Agent with a description of your ideal customer, and your pipeline will start filling up."
          action={
            <Button variant="gradient" asChild>
              <Link href="/research">
                <Bot className="h-4 w-4" /> Find my first leads
              </Link>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {leads.map((lead, i) => (
            <LeadCard key={lead._id} lead={lead} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
