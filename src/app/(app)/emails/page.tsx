"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Copy, Loader2, Mail, Repeat, Send, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface LeadOption {
  _id: string;
  companyName: string;
  decisionMaker?: { name?: string };
}

interface Variant {
  variant: "friendly" | "professional" | "short";
  subject: string;
  body: string;
  cta: string;
}

interface Draft {
  _id: string;
  variant: string;
}

interface SequenceStep {
  day: number;
  label: string;
  subject: string;
  body: string;
  strategy: string;
}

function EmailGenerator() {
  const searchParams = useSearchParams();
  const [leads, setLeads] = useState<LeadOption[]>([]);
  const [leadId, setLeadId] = useState(searchParams.get("leadId") ?? "");
  const [offer, setOffer] = useState("");
  const [tone, setTone] = useState<"friendly" | "professional" | "short">("professional");
  const [generating, setGenerating] = useState(false);
  const [variants, setVariants] = useState<Variant[]>([]);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [sequence, setSequence] = useState<SequenceStep[]>([]);
  const [sequencing, setSequencing] = useState(false);
  const [sending, setSending] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/leads?limit=100")
      .then((r) => (r.ok ? r.json() : { leads: [] }))
      .then((json) => setLeads(json.leads ?? []));
  }, []);

  async function generate() {
    if (!leadId) return toast.error("Select a lead first");
    if (offer.trim().length < 10) return toast.error("Describe your offer in more detail");
    setGenerating(true);
    setVariants([]);
    setSequence([]);
    try {
      const res = await fetch("/api/agents/email-writer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leadId, offer, tone, allVariants: true }),
      });
      const json = await res.json();
      if (!res.ok) return toast.error(json.error ?? "Generation failed");
      setVariants(json.variants);
      setDrafts(json.drafts ?? []);
      toast.success("3 variants generated and saved to your library");
    } finally {
      setGenerating(false);
    }
  }

  async function generateSequence() {
    const first = variants.find((v) => v.variant === tone) ?? variants[0];
    setSequencing(true);
    try {
      const res = await fetch("/api/agents/follow-up", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leadId,
          offer,
          tone,
          firstEmailSubject: first?.subject,
          firstEmailBody: first?.body,
        }),
      });
      const json = await res.json();
      if (!res.ok) return toast.error(json.error ?? "Sequence generation failed");
      setSequence(json.sequence);
      toast.success("Follow-up sequence ready (Day 1 / 3 / 7 / 14)");
    } finally {
      setSequencing(false);
    }
  }

  async function sendDraft(variant: string) {
    const draft = drafts.find((d) => d.variant === variant);
    if (!draft) return toast.error("Draft not found — regenerate first");
    setSending(variant);
    try {
      const res = await fetch(`/api/emails/${draft._id}/send`, { method: "POST" });
      const json = await res.json();
      if (!res.ok) return toast.error(json.error ?? "Send failed — is Gmail connected?");
      toast.success("Email sent from your Gmail");
    } finally {
      setSending(null);
    }
  }

  function copy(v: Variant) {
    navigator.clipboard.writeText(`Subject: ${v.subject}\n\n${v.body}`);
    toast.success("Copied to clipboard");
  }

  return (
    <div>
      <PageHeader
        title="Email Generator"
        description="Personalized cold emails written from your lead's research — in three tones"
      />

      <div className="grid gap-4 lg:grid-cols-5">
        {/* Config panel */}
        <Card className="glass lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Setup</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label>Lead</Label>
              <Select value={leadId} onValueChange={setLeadId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a lead…" />
                </SelectTrigger>
                <SelectContent>
                  {leads.map((l) => (
                    <SelectItem key={l._id} value={l._id}>
                      {l.companyName}
                      {l.decisionMaker?.name ? ` — ${l.decisionMaker.name}` : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Your offer</Label>
              <Textarea
                value={offer}
                onChange={(e) => setOffer(e.target.value)}
                placeholder="e.g. We build high-converting marketing websites for SaaS companies — average 20% lift in trial signups within 60 days."
                className="min-h-[110px]"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Primary tone</Label>
              <Select value={tone} onValueChange={(v) => setTone(v as typeof tone)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="friendly">Friendly</SelectItem>
                  <SelectItem value="professional">Professional</SelectItem>
                  <SelectItem value="short">Short & punchy</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button variant="gradient" className="w-full" onClick={generate} disabled={generating}>
              {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              {generating ? "Writing…" : "Generate 3 variants"}
            </Button>
            {variants.length > 0 && (
              <Button variant="outline" className="w-full" onClick={generateSequence} disabled={sequencing}>
                {sequencing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Repeat className="h-4 w-4" />}
                {sequencing ? "Building sequence…" : "Generate follow-up sequence"}
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Output panel */}
        <div className="space-y-4 lg:col-span-3">
          <Card className="glass">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Generated emails</CardTitle>
            </CardHeader>
            <CardContent>
              {generating && (
                <div className="space-y-3">
                  <Skeleton className="h-5 w-2/3" />
                  <Skeleton className="h-24 w-full" />
                  <Skeleton className="h-5 w-1/3" />
                </div>
              )}
              {!generating && variants.length === 0 && (
                <p className="py-10 text-center text-sm text-muted-foreground">
                  <Mail className="mx-auto mb-3 h-7 w-7" />
                  Pick a lead, describe your offer, and the EmailWriterAgent will write three
                  personalized variants — friendly, professional, and short.
                </p>
              )}
              {!generating && variants.length > 0 && (
                <Tabs defaultValue={variants[0].variant}>
                  <TabsList>
                    {variants.map((v) => (
                      <TabsTrigger key={v.variant} value={v.variant} className="capitalize">
                        {v.variant}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                  {variants.map((v) => (
                    <TabsContent key={v.variant} value={v.variant}>
                      <div className="rounded-lg border border-border p-4">
                        <p className="text-sm">
                          <span className="text-muted-foreground">Subject: </span>
                          <span className="font-medium">{v.subject}</span>
                        </p>
                        <pre className="mt-3 whitespace-pre-wrap font-sans text-sm leading-relaxed">{v.body}</pre>
                        <p className="mt-3 text-xs text-muted-foreground">
                          CTA: <span className="text-violet-300">{v.cta}</span>
                        </p>
                        <div className="mt-4 flex gap-2">
                          <Button size="sm" variant="outline" onClick={() => copy(v)}>
                            <Copy className="h-3.5 w-3.5" /> Copy
                          </Button>
                          <Button size="sm" variant="gradient" onClick={() => sendDraft(v.variant)} disabled={sending === v.variant}>
                            {sending === v.variant ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                            Send via Gmail
                          </Button>
                        </div>
                      </div>
                    </TabsContent>
                  ))}
                </Tabs>
              )}
            </CardContent>
          </Card>

          {sequence.length > 0 && (
            <Card className="glass">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Repeat className="h-4 w-4 text-primary" /> Follow-up sequence
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {sequence.map((s) => (
                  <div key={s.day} className="rounded-lg border border-border p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge>Day {s.day}</Badge>
                      <span className="text-sm font-medium">{s.label}</span>
                      <span className="text-xs text-muted-foreground">— {s.strategy}</span>
                    </div>
                    <p className="mt-2 text-sm">
                      <span className="text-muted-foreground">Subject: </span>
                      {s.subject}
                    </p>
                    <pre className="mt-2 whitespace-pre-wrap font-sans text-sm leading-relaxed text-muted-foreground">
                      {s.body}
                    </pre>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

export default function EmailsPage() {
  return (
    <Suspense>
      <EmailGenerator />
    </Suspense>
  );
}
