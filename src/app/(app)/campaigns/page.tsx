"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Loader2, Megaphone, Pause, Play, Plus, Trash2, Users } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";

interface CampaignData {
  _id: string;
  name: string;
  description?: string;
  status: "draft" | "active" | "paused" | "completed";
  tone: string;
  leads: { _id: string; companyName: string; status: string }[];
  sequence: { day: number; label: string }[];
  stats: { sent: number; opened: number; replied: number; meetings: number };
}

interface LeadOption {
  _id: string;
  companyName: string;
  status: string;
}

const DEFAULT_SEQUENCE = [
  { day: 1, label: "First email" },
  { day: 3, label: "Follow up" },
  { day: 7, label: "Value email" },
  { day: 14, label: "Final email" },
];

const STATUS_VARIANT: Record<CampaignData["status"], "secondary" | "success" | "warning" | "info"> = {
  draft: "secondary",
  active: "success",
  paused: "warning",
  completed: "info",
};

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<CampaignData[]>([]);
  const [leads, setLeads] = useState<LeadOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [creating, setCreating] = useState(false);

  // form state
  const [name, setName] = useState("");
  const [offer, setOffer] = useState("");
  const [tone, setTone] = useState("professional");
  const [selectedLeads, setSelectedLeads] = useState<string[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [c, l] = await Promise.all([
        fetch("/api/campaigns").then((r) => (r.ok ? r.json() : { campaigns: [] })),
        fetch("/api/leads?limit=100").then((r) => (r.ok ? r.json() : { leads: [] })),
      ]);
      setCampaigns(c.campaigns ?? []);
      setLeads(l.leads ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function createCampaign() {
    if (name.trim().length < 2) return toast.error("Give the campaign a name");
    setCreating(true);
    try {
      const res = await fetch("/api/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          offer,
          tone,
          leadIds: selectedLeads,
          sequence: DEFAULT_SEQUENCE,
        }),
      });
      const json = await res.json();
      if (!res.ok) return toast.error(json.error ?? "Could not create campaign");
      toast.success("Campaign created");
      setOpen(false);
      setName("");
      setOffer("");
      setSelectedLeads([]);
      load();
    } finally {
      setCreating(false);
    }
  }

  async function setStatus(id: string, status: string) {
    const res = await fetch(`/api/campaigns/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      toast.success(`Campaign ${status}`);
      load();
    }
  }

  async function remove(id: string) {
    if (!confirm("Delete this campaign?")) return;
    const res = await fetch(`/api/campaigns/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Campaign deleted");
      load();
    }
  }

  function toggleLead(id: string) {
    setSelectedLeads((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  return (
    <div>
      <PageHeader
        title="Campaigns"
        description="Group leads, attach sequences, and track outreach status"
        actions={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button variant="gradient">
                <Plus className="h-4 w-4" /> New campaign
              </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[85vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create campaign</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <Label>Name</Label>
                  <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Q3 SaaS outreach — India" />
                </div>
                <div className="space-y-1.5">
                  <Label>Offer</Label>
                  <Textarea
                    value={offer}
                    onChange={(e) => setOffer(e.target.value)}
                    placeholder="What are you selling in this campaign?"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Tone</Label>
                  <Select value={tone} onValueChange={setTone}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="friendly">Friendly</SelectItem>
                      <SelectItem value="professional">Professional</SelectItem>
                      <SelectItem value="short">Short</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Add leads ({selectedLeads.length} selected)</Label>
                  <div className="max-h-44 space-y-1 overflow-y-auto rounded-lg border border-border p-2">
                    {leads.length === 0 && (
                      <p className="p-2 text-xs text-muted-foreground">No leads yet — run the Research Agent first.</p>
                    )}
                    {leads.map((l) => (
                      <button
                        key={l._id}
                        onClick={() => toggleLead(l._id)}
                        className={`flex w-full items-center justify-between rounded-md px-3 py-1.5 text-left text-sm transition-colors ${
                          selectedLeads.includes(l._id) ? "bg-primary/15 text-violet-300" : "hover:bg-accent"
                        }`}
                      >
                        {l.companyName}
                        <span className="text-xs text-muted-foreground">{l.status.replace(/_/g, " ")}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">
                  Sequence: Day 1 first email · Day 3 follow-up · Day 7 value email · Day 14 final email.
                  Emails are generated per-lead in the Email Generator.
                </p>
              </div>
              <DialogFooter>
                <Button variant="gradient" onClick={createCampaign} disabled={creating}>
                  {creating && <Loader2 className="h-4 w-4 animate-spin" />} Create campaign
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />

      {loading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
      ) : campaigns.length === 0 ? (
        <EmptyState
          icon={Megaphone}
          title="No campaigns yet"
          description="Create a campaign to group leads and run a follow-up sequence against them."
          action={
            <Button variant="gradient" onClick={() => setOpen(true)}>
              <Plus className="h-4 w-4" /> Create your first campaign
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          {campaigns.map((c) => (
            <Card key={c._id} className="glass">
              <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="flex items-center gap-3 text-base">
                  {c.name}
                  <Badge variant={STATUS_VARIANT[c.status]} className="capitalize">
                    {c.status}
                  </Badge>
                </CardTitle>
                <div className="flex items-center gap-1">
                  {c.status !== "active" ? (
                    <Button variant="ghost" size="icon" title="Activate" onClick={() => setStatus(c._id, "active")}>
                      <Play className="h-4 w-4 text-emerald-400" />
                    </Button>
                  ) : (
                    <Button variant="ghost" size="icon" title="Pause" onClick={() => setStatus(c._id, "paused")}>
                      <Pause className="h-4 w-4 text-amber-400" />
                    </Button>
                  )}
                  <Button variant="ghost" size="icon" title="Delete" onClick={() => remove(c._id)}>
                    <Trash2 className="h-4 w-4 text-red-400" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5" /> {c.leads.length} leads
                  </span>
                  <span>{c.sequence.length} touches</span>
                  <span>Sent {c.stats.sent}</span>
                  <span>Opened {c.stats.opened}</span>
                  <span className="text-emerald-400">Replied {c.stats.replied}</span>
                  <span className="text-amber-400">Meetings {c.stats.meetings}</span>
                </div>
                {c.leads.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {c.leads.slice(0, 8).map((l) => (
                      <Badge key={l._id} variant="secondary">
                        {l.companyName}
                      </Badge>
                    ))}
                    {c.leads.length > 8 && <Badge variant="secondary">+{c.leads.length - 8} more</Badge>}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
