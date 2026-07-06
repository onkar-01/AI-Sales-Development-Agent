"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Users, Mail, Send, MessageSquareReply, CalendarCheck, Bot, ArrowRight, Search } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatNumber, formatPercent } from "@/lib/utils";

interface Analytics {
  cards: {
    totalLeads: number;
    emailsGenerated: number;
    emailsSent: number;
    replyRate: number;
    openRate: number;
    meetingsBooked: number;
  };
  pipeline: { status: string; count: number }[];
}

interface Usage {
  planName: string;
  usage: { leadsFound: number; emailsGenerated: number; emailsSent: number; researchRuns: number };
  limits: { leadsFound: number; emailsGenerated: number; emailsSent: number; researchRuns: number };
}

export default function DashboardPage() {
  const [data, setData] = useState<Analytics | null>(null);
  const [usage, setUsage] = useState<Usage | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/analytics").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/usage").then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([a, u]) => {
        setData(a);
        setUsage(u);
      })
      .finally(() => setLoading(false));
  }, []);

  const cards = data?.cards;

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="What your AI SDR has been up to"
        actions={
          <Button variant="gradient" asChild>
            <Link href="/research">
              <Bot className="h-4 w-4" /> Find new leads
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard title="Total Leads Found" value={formatNumber(cards?.totalLeads ?? 0)} icon={Users} loading={loading} />
        <StatCard title="Emails Generated" value={formatNumber(cards?.emailsGenerated ?? 0)} icon={Mail} loading={loading} />
        <StatCard title="Emails Sent" value={formatNumber(cards?.emailsSent ?? 0)} icon={Send} loading={loading} />
        <StatCard title="Reply Rate" value={formatPercent(cards?.replyRate ?? 0)} icon={MessageSquareReply} loading={loading} accent="text-emerald-400" />
        <StatCard title="Meetings Booked" value={formatNumber(cards?.meetingsBooked ?? 0)} icon={CalendarCheck} loading={loading} accent="text-amber-400" />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {/* Pipeline snapshot */}
        <Card className="glass">
          <CardHeader>
            <CardTitle className="text-base">Pipeline snapshot</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                {[...Array(4)].map((_, i) => (
                  <Skeleton key={i} className="h-6 w-full" />
                ))}
              </div>
            ) : data?.pipeline?.length ? (
              <div className="space-y-3">
                {data.pipeline.map((p) => {
                  const total = data.pipeline.reduce((s, x) => s + x.count, 0) || 1;
                  return (
                    <div key={p.status}>
                      <div className="mb-1 flex justify-between text-sm">
                        <span className="capitalize text-muted-foreground">{p.status.replace(/_/g, " ")}</span>
                        <span>{p.count}</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-white/5">
                        <div
                          className="h-1.5 rounded-full bg-gradient-to-r from-violet-500 to-indigo-500"
                          style={{ width: `${(p.count / total) * 100}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No leads yet — run the AI Research Agent to fill your pipeline.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Usage + quick actions */}
        <Card className="glass">
          <CardHeader>
            <CardTitle className="text-base">
              Plan usage {usage ? <span className="ml-1 rounded-md bg-primary/15 px-2 py-0.5 text-xs text-violet-300">{usage.planName}</span> : null}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading || !usage ? (
              <div className="space-y-3">
                {[...Array(4)].map((_, i) => (
                  <Skeleton key={i} className="h-6 w-full" />
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {(
                  [
                    ["Leads found", usage.usage.leadsFound, usage.limits.leadsFound],
                    ["Emails generated", usage.usage.emailsGenerated, usage.limits.emailsGenerated],
                    ["Emails sent", usage.usage.emailsSent, usage.limits.emailsSent],
                    ["Research runs", usage.usage.researchRuns, usage.limits.researchRuns],
                  ] as [string, number, number][]
                ).map(([label, used, limit]) => (
                  <div key={label}>
                    <div className="mb-1 flex justify-between text-sm">
                      <span className="text-muted-foreground">{label}</span>
                      <span>
                        {used} / {limit}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/5">
                      <div
                        className="h-1.5 rounded-full bg-gradient-to-r from-violet-500 to-indigo-500"
                        style={{ width: `${Math.min(100, (used / limit) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-5 grid grid-cols-2 gap-2">
              <Button variant="outline" size="sm" asChild>
                <Link href="/research">
                  <Search className="h-3.5 w-3.5" /> Find leads
                </Link>
              </Button>
              <Button variant="outline" size="sm" asChild>
                <Link href="/campaigns">
                  Campaigns <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
