"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowLeft,
  Bot,
  Brain,
  Building2,
  Globe,
  Loader2,
  Mail,
  MapPin,
  Trash2,
  UserRound,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { STATUS_LABELS } from "@/components/shared/lead-card";

interface LeadDetail {
  _id: string;
  companyName: string;
  website?: string;
  industry?: string;
  location?: string;
  companySize?: string;
  decisionMaker?: { name?: string; title?: string; email?: string; linkedinUrl?: string };
  leadScore: number;
  scoreReasoning?: string;
  status: string;
  icpQuery?: string;
  research?: {
    summary?: string;
    products?: string[];
    recentUpdates?: string[];
    painPoints?: string[];
    opportunities?: string[];
    report?: string;
    researchedAt?: string;
  };
}

export default function LeadDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [lead, setLead] = useState<LeadDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [researching, setResearching] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch(`/api/leads/${id}`);
    if (res.ok) {
      const json = await res.json();
      setLead(json.lead);
    }
    setLoading(false);
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function runResearch() {
    setResearching(true);
    try {
      const res = await fetch("/api/agents/company-research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leadId: id }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error ?? "Research failed");
        return;
      }
      setLead(json.lead);
      toast.success("Company Intelligence Report ready");
    } finally {
      setResearching(false);
    }
  }

  async function updateStatus(status: string) {
    const res = await fetch(`/api/leads/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const json = await res.json();
      setLead(json.lead);
      toast.success("Status updated");
    }
  }

  async function deleteLead() {
    if (!confirm("Delete this lead?")) return;
    const res = await fetch(`/api/leads/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Lead deleted");
      router.push("/leads");
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-40 rounded-xl" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }

  if (!lead) {
    return (
      <div className="py-20 text-center text-muted-foreground">
        Lead not found.{" "}
        <Link href="/leads" className="text-primary hover:underline">
          Back to leads
        </Link>
      </div>
    );
  }

  const status = STATUS_LABELS[lead.status] ?? STATUS_LABELS.new;

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex items-start gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/leads">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold">{lead.companyName}</h1>
              <Badge variant={status.variant}>{status.label}</Badge>
              <div className="flex h-9 w-9 items-center justify-center rounded-full border border-primary/40 text-sm font-bold text-violet-300">
                {Math.round(lead.leadScore)}
              </div>
            </div>
            {lead.scoreReasoning && <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{lead.scoreReasoning}</p>}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select value={lead.status} onValueChange={updateStatus}>
            <SelectTrigger className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(STATUS_LABELS).map(([value, { label }]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="gradient" asChild>
            <Link href={`/emails?leadId=${lead._id}`}>
              <Mail className="h-4 w-4" /> Write email
            </Link>
          </Button>
          <Button variant="ghost" size="icon" onClick={deleteLead} title="Delete lead">
            <Trash2 className="h-4 w-4 text-red-400" />
          </Button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Company info */}
        <Card className="glass">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Building2 className="h-4 w-4 text-primary" /> Company
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 text-sm">
            {lead.website && (
              <p className="flex items-center gap-2">
                <Globe className="h-3.5 w-3.5 text-muted-foreground" />
                <a href={lead.website} target="_blank" rel="noreferrer" className="text-primary hover:underline">
                  {lead.website.replace(/^https?:\/\//, "")}
                </a>
              </p>
            )}
            {lead.industry && <p className="flex items-center gap-2"><Bot className="h-3.5 w-3.5 text-muted-foreground" />{lead.industry}</p>}
            {lead.location && <p className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5 text-muted-foreground" />{lead.location}</p>}
            {lead.companySize && <p className="flex items-center gap-2"><Users className="h-3.5 w-3.5 text-muted-foreground" />{lead.companySize}</p>}
            {lead.decisionMaker?.name && (
              <div className="mt-3 rounded-lg border border-border p-3">
                <p className="flex items-center gap-2 font-medium">
                  <UserRound className="h-3.5 w-3.5" /> {lead.decisionMaker.name}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">{lead.decisionMaker.title}</p>
                {lead.decisionMaker.email && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    {lead.decisionMaker.email} <span className="text-amber-400">(unverified)</span>
                  </p>
                )}
              </div>
            )}
            {lead.icpQuery && (
              <p className="mt-3 rounded-lg bg-white/5 p-3 text-xs text-muted-foreground">Found via: “{lead.icpQuery}”</p>
            )}
          </CardContent>
        </Card>

        {/* Research */}
        <Card className="glass lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Brain className="h-4 w-4 text-primary" /> Company Intelligence Report
            </CardTitle>
            <Button variant={lead.research?.report ? "outline" : "gradient"} size="sm" onClick={runResearch} disabled={researching}>
              {researching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Bot className="h-4 w-4" />}
              {researching ? "Researching…" : lead.research?.report ? "Re-run research" : "Run research agent"}
            </Button>
          </CardHeader>
          <CardContent>
            {researching && (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">Reading their website → analyzing pains → finding sales angles…</p>
                {[...Array(4)].map((_, i) => (
                  <Skeleton key={i} className="h-5 w-full" />
                ))}
              </div>
            )}
            {!researching && !lead.research?.report && (
              <p className="py-10 text-center text-sm text-muted-foreground">
                No research yet. The CompanyAnalysisAgent will read their website and produce pain points,
                opportunities, and personalization hooks — then the LeadScoringAgent re-scores the lead.
              </p>
            )}
            {!researching && lead.research?.report && (
              <div className="space-y-4">
                {lead.research.summary && <p className="text-sm">{lead.research.summary}</p>}
                <div className="grid gap-3 sm:grid-cols-2">
                  {!!lead.research.painPoints?.length && (
                    <div className="rounded-lg border border-border p-3">
                      <p className="mb-2 text-xs font-semibold text-amber-300">PAIN POINTS</p>
                      <ul className="list-inside list-disc space-y-1 text-xs text-muted-foreground">
                        {lead.research.painPoints.map((p, i) => (
                          <li key={i}>{p}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {!!lead.research.opportunities?.length && (
                    <div className="rounded-lg border border-border p-3">
                      <p className="mb-2 text-xs font-semibold text-emerald-300">SALES OPPORTUNITIES</p>
                      <ul className="list-inside list-disc space-y-1 text-xs text-muted-foreground">
                        {lead.research.opportunities.map((p, i) => (
                          <li key={i}>{p}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
                <details className="rounded-lg border border-border p-3">
                  <summary className="cursor-pointer text-sm font-medium">Full report</summary>
                  <pre className="mt-3 whitespace-pre-wrap font-sans text-xs leading-relaxed text-muted-foreground">
                    {lead.research.report}
                  </pre>
                </details>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
