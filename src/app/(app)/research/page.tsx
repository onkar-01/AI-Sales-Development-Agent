"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { Bot, Loader2, Search, Target, ListChecks, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { LeadCard, type LeadCardData } from "@/components/shared/lead-card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

interface FinderResult {
  icp: {
    industry: string;
    companySize: string;
    geography: string;
    buyerPersona: string;
    painPoints: string[];
    triggers: string[];
  };
  searchStrategy: string[];
  leads: LeadCardData[];
  note?: string;
}

const EXAMPLES = [
  "Find SaaS companies in India with 10-50 employees who need website development services",
  "US-based e-commerce agencies with 5-20 people that could use AI chatbot integrations",
  "Fintech startups in Europe, seed to Series A, that likely need SOC 2 compliance help",
];

export default function ResearchPage() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<FinderResult | null>(null);

  async function runAgent() {
    if (query.trim().length < 10) {
      toast.error("Describe your ideal customer in a bit more detail");
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/agents/lead-finder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, count: 8 }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error ?? "The agent hit a snag. Try again.");
        return;
      }
      setResult(json);
      toast.success(`Found ${json.leads.length} leads matching your ICP`);
    } catch {
      toast.error("Network error — try again");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="AI Research Agent"
        description="Describe your ideal customer — the agent analyzes your ICP, builds a search strategy, and finds scored leads"
      />

      {/* Query input */}
      <Card className="glass-strong">
        <CardContent className="p-5">
          <Textarea
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder='e.g. "Find SaaS companies in India with 10-50 employees who need website development services"'
            className="min-h-[90px] text-base"
            disabled={loading}
          />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {EXAMPLES.map((ex) => (
                <button
                  key={ex}
                  onClick={() => setQuery(ex)}
                  className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
                  disabled={loading}
                >
                  {ex.length > 56 ? ex.slice(0, 56) + "…" : ex}
                </button>
              ))}
            </div>
            <Button variant="gradient" onClick={runAgent} disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Bot className="h-4 w-4" />}
              {loading ? "Agent working…" : "Run agent"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Loading skeleton */}
      {loading && (
        <div className="mt-6 space-y-4">
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin text-primary" />
            Analyzing ICP → building search strategy → finding companies…
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-52 rounded-xl" />
            ))}
          </div>
        </div>
      )}

      {/* Results */}
      <AnimatePresence>
        {result && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-6 space-y-6">
            <div className="grid gap-4 lg:grid-cols-2">
              <Card className="glass">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Target className="h-4 w-4 text-primary" /> ICP Analysis
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <p><span className="text-muted-foreground">Industry:</span> {result.icp.industry}</p>
                  <p><span className="text-muted-foreground">Size:</span> {result.icp.companySize}</p>
                  <p><span className="text-muted-foreground">Geography:</span> {result.icp.geography}</p>
                  <p><span className="text-muted-foreground">Buyer:</span> {result.icp.buyerPersona}</p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {result.icp.painPoints.map((p, i) => (
                      <Badge key={i} variant="secondary">{p}</Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
              <Card className="glass">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <ListChecks className="h-4 w-4 text-primary" /> Search Strategy
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ol className="list-inside list-decimal space-y-1.5 text-sm text-muted-foreground">
                    {result.searchStrategy.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ol>
                </CardContent>
              </Card>
            </div>

            <div>
              <div className="mb-4 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" />
                <h2 className="font-semibold">{result.leads.length} leads found</h2>
                {result.note && <span className="text-xs text-muted-foreground">· {result.note}</span>}
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {result.leads.map((lead, i) => (
                  <LeadCard key={lead._id} lead={lead} index={i} />
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Empty state */}
      {!loading && !result && (
        <div className="mt-6">
          <Card className="glass border-dashed">
            <CardContent className="flex flex-col items-center py-14 text-center">
              <Search className="h-8 w-8 text-muted-foreground" />
              <p className="mt-3 max-w-md text-sm text-muted-foreground">
                The agent runs a 3-step workflow: <strong className="text-foreground">ICP analysis</strong> →{" "}
                <strong className="text-foreground">search strategy</strong> →{" "}
                <strong className="text-foreground">scored lead list</strong> with decision makers.
              </p>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
