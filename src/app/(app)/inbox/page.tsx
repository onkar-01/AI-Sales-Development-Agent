"use client";

import { useEffect, useState } from "react";
import { Inbox as InboxIcon, Mail, RefreshCw } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

interface Thread {
  threadId: string;
  snippet: string;
  from: string;
  subject: string;
  date: string;
  unread: boolean;
}

export default function InboxPage() {
  const [threads, setThreads] = useState<Thread[]>([]);
  const [connected, setConnected] = useState(true);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/inbox");
      if (res.ok) {
        const json = await res.json();
        setThreads(json.threads ?? []);
        setConnected(json.gmailConnected);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div>
      <PageHeader
        title="Inbox"
        description="Replies sync from Gmail — matched threads update your pipeline automatically"
        actions={
          <Button variant="outline" onClick={load} disabled={loading}>
            <RefreshCw className={loading ? "h-4 w-4 animate-spin" : "h-4 w-4"} /> Refresh
          </Button>
        }
      />

      {loading ? (
        <div className="space-y-3">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-xl" />
          ))}
        </div>
      ) : !connected ? (
        <EmptyState
          icon={Mail}
          title="Gmail not connected"
          description="Connect your Gmail account in Settings to send outreach from your own address and sync replies here."
          action={
            <Button variant="gradient" asChild>
              <a href="/api/integrations/google/connect">Connect Gmail</a>
            </Button>
          }
        />
      ) : threads.length === 0 ? (
        <EmptyState
          icon={InboxIcon}
          title="Inbox is empty"
          description="Once your outreach starts getting replies, they'll show up here and your leads will move to 'Replied' automatically."
        />
      ) : (
        <div className="space-y-3">
          {threads.map((t) => (
            <Card key={t.threadId} className="glass">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-medium">{t.from}</p>
                      {t.unread && <Badge variant="info">New</Badge>}
                    </div>
                    <p className="mt-0.5 truncate text-sm">{t.subject}</p>
                    <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{t.snippet}</p>
                  </div>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {t.date ? new Date(t.date).toLocaleDateString() : ""}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
