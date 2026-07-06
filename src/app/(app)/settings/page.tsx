"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { Check, CreditCard, History, Mail } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PLANS } from "@/lib/plans";

interface UsageData {
  plan: string;
  planName: string;
  gmailConnected: boolean;
  gmailEmail?: string;
  usage: { leadsFound: number; emailsGenerated: number; emailsSent: number; researchRuns: number };
  limits: { leadsFound: number; emailsGenerated: number; emailsSent: number; researchRuns: number };
}

interface HistoryItem {
  _id: string;
  agent: string;
  status: string;
  latencyMs: number;
  model: string;
  createdAt: string;
}

function SettingsContent() {
  const { data: session } = useSession();
  const searchParams = useSearchParams();
  const [usage, setUsage] = useState<UsageData | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const gmail = searchParams.get("gmail");
    if (gmail === "connected") toast.success("Gmail connected successfully");
    if (gmail === "error") toast.error("Gmail connection failed — try again");
  }, [searchParams]);

  useEffect(() => {
    Promise.all([
      fetch("/api/usage").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/agent-history").then((r) => (r.ok ? r.json() : { history: [] })),
    ])
      .then(([u, h]) => {
        setUsage(u);
        setHistory(h.history ?? []);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <PageHeader title="Settings" description="Account, integrations, plan, and AI history" />

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Account */}
        <Card className="glass">
          <CardHeader>
            <CardTitle className="text-base">Account</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>
              <span className="text-muted-foreground">Name: </span>
              {session?.user?.name}
            </p>
            <p>
              <span className="text-muted-foreground">Email: </span>
              {session?.user?.email}
            </p>
            <p>
              <span className="text-muted-foreground">Workspace: </span>
              Team workspace (leads, campaigns, and AI history are shared)
            </p>
          </CardContent>
        </Card>

        {/* Gmail integration */}
        <Card className="glass">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Mail className="h-4 w-4 text-primary" /> Gmail & Calendar
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-16 w-full" />
            ) : usage?.gmailConnected ? (
              <div className="flex items-center justify-between">
                <div>
                  <p className="flex items-center gap-2 text-sm">
                    <Check className="h-4 w-4 text-emerald-400" /> Connected as {usage.gmailEmail}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Outreach sends from your address; replies sync to the Inbox.
                  </p>
                </div>
                <Button variant="outline" size="sm" asChild>
                  <a href="/api/integrations/google/connect">Reconnect</a>
                </Button>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  Connect Gmail to send emails from your own address and track replies.
                </p>
                <Button variant="gradient" size="sm" asChild>
                  <a href="/api/integrations/google/connect">Connect</a>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Plans */}
      <Card className="glass mt-4">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <CreditCard className="h-4 w-4 text-primary" /> Subscription plan
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {(Object.keys(PLANS) as (keyof typeof PLANS)[]).map((key) => {
              const plan = PLANS[key];
              const current = usage?.plan === key;
              return (
                <div
                  key={key}
                  className={`rounded-xl border p-4 ${current ? "border-primary/60 bg-primary/5" : "border-border"}`}
                >
                  <div className="flex items-center justify-between">
                    <p className="font-semibold">{plan.name}</p>
                    {current && <Badge>Current</Badge>}
                  </div>
                  <p className="mt-1 text-2xl font-bold">
                    ${plan.price}
                    <span className="text-xs font-normal text-muted-foreground">/mo</span>
                  </p>
                  <ul className="mt-3 space-y-1 text-xs text-muted-foreground">
                    {plan.features.slice(0, 3).map((f, i) => (
                      <li key={i}>· {f}</li>
                    ))}
                  </ul>
                  {!current && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-3 w-full"
                      onClick={() => toast.info("Billing integration (Stripe) goes here — wire up checkout to enable upgrades.")}
                    >
                      {plan.price === 0 ? "Downgrade" : "Upgrade"}
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* AI history */}
      <Card className="glass mt-4">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <History className="h-4 w-4 text-primary" /> AI agent history
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-2">
              {[...Array(4)].map((_, i) => (
                <Skeleton key={i} className="h-9 w-full" />
              ))}
            </div>
          ) : history.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No agent runs yet — every AI action is logged here for auditability.
            </p>
          ) : (
            <div className="space-y-1.5">
              {history.slice(0, 15).map((h) => (
                <div key={h._id} className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Badge variant={h.status === "success" ? "success" : "destructive"}>{h.status}</Badge>
                    <span className="font-medium">{h.agent}</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span>{(h.latencyMs / 1000).toFixed(1)}s</span>
                    <span>{new Date(h.createdAt).toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <Suspense>
      <SettingsContent />
    </Suspense>
  );
}
