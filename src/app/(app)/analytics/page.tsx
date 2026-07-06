"use client";

import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from "recharts";
import { BarChart3 } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { EmptyState } from "@/components/shared/empty-state";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { formatPercent } from "@/lib/utils";
import { MailOpen, MessageSquareReply, TrendingUp, Trophy } from "lucide-react";

interface AnalyticsData {
  cards: {
    totalLeads: number;
    emailsGenerated: number;
    emailsSent: number;
    replyRate: number;
    openRate: number;
    meetingsBooked: number;
  };
  weekly: { week: string; generated: number; sent: number; replied: number }[];
  pipeline: { status: string; count: number }[];
  topEmails: { _id: string; subject: string; variant: string; lead?: { companyName?: string } }[];
}

const tooltipStyle = {
  backgroundColor: "hsl(240 10% 8%)",
  border: "1px solid hsl(240 6% 20%)",
  borderRadius: 8,
  fontSize: 12,
};

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/analytics")
      .then((r) => (r.ok ? r.json() : null))
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  const cards = data?.cards;
  const conversionRate = cards?.emailsSent ? (cards.meetingsBooked / cards.emailsSent) * 100 : 0;

  return (
    <div>
      <PageHeader title="Analytics" description="What's working in your outbound — and what isn't" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard title="Open rate" value={formatPercent(cards?.openRate ?? 0)} icon={MailOpen} loading={loading} />
        <StatCard title="Reply rate" value={formatPercent(cards?.replyRate ?? 0)} icon={MessageSquareReply} loading={loading} accent="text-emerald-400" />
        <StatCard title="Conversion to meeting" value={formatPercent(conversionRate)} icon={TrendingUp} loading={loading} accent="text-amber-400" />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card className="glass">
          <CardHeader>
            <CardTitle className="text-base">Email activity (8 weeks)</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-64 w-full" />
            ) : data?.weekly?.length ? (
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={data.weekly}>
                  <defs>
                    <linearGradient id="gen" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.5} />
                      <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="rep" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#34d399" stopOpacity={0.5} />
                      <stop offset="100%" stopColor="#34d399" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(240 6% 16%)" />
                  <XAxis dataKey="week" tick={{ fontSize: 11, fill: "#71717a" }} />
                  <YAxis tick={{ fontSize: 11, fill: "#71717a" }} allowDecimals={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Area type="monotone" dataKey="generated" stroke="#8b5cf6" fill="url(#gen)" name="Generated" />
                  <Area type="monotone" dataKey="sent" stroke="#818cf8" fillOpacity={0} name="Sent" />
                  <Area type="monotone" dataKey="replied" stroke="#34d399" fill="url(#rep)" name="Replied" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <p className="py-20 text-center text-sm text-muted-foreground">No email activity yet.</p>
            )}
          </CardContent>
        </Card>

        <Card className="glass">
          <CardHeader>
            <CardTitle className="text-base">Pipeline by status</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-64 w-full" />
            ) : data?.pipeline?.length ? (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={data.pipeline.map((p) => ({ ...p, status: p.status.replace(/_/g, " ") }))}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(240 6% 16%)" />
                  <XAxis dataKey="status" tick={{ fontSize: 11, fill: "#71717a" }} />
                  <YAxis tick={{ fontSize: 11, fill: "#71717a" }} allowDecimals={false} />
                  <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(139,92,246,0.08)" }} />
                  <Bar dataKey="count" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="py-20 text-center text-sm text-muted-foreground">No leads yet.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="mt-6">
        <Card className="glass">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Trophy className="h-4 w-4 text-amber-400" /> Best performing emails
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-2">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : data?.topEmails?.length ? (
              <div className="space-y-2">
                {data.topEmails.map((e) => (
                  <div key={e._id} className="flex items-center justify-between rounded-lg border border-border px-4 py-2.5 text-sm">
                    <div className="min-w-0">
                      <p className="truncate font-medium">{e.subject}</p>
                      <p className="text-xs text-muted-foreground">{e.lead?.companyName}</p>
                    </div>
                    <Badge variant="success" className="capitalize">
                      {e.variant} · replied
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={BarChart3}
                title="No replies yet"
                description="Once prospects start replying, your best-performing subject lines and variants appear here."
                className="border-0 py-10"
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
