import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { Lead } from "@/models/Lead";
import { requireSession } from "@/lib/auth";
import { withErrorHandling, checkAndTrackUsage } from "@/lib/api-helpers";
import { companyAnalysisAgent, leadScoringAgent } from "@/lib/ai/agents";

export const maxDuration = 120;

const bodySchema = z.object({ leadId: z.string().min(1) });

/** Best-effort homepage fetch to ground the research in real content. */
async function fetchHomepage(website?: string): Promise<string | undefined> {
  if (!website) return undefined;
  try {
    const url = website.startsWith("http") ? website : `https://${website}`;
    const res = await fetch(url, {
      signal: AbortSignal.timeout(8000),
      headers: { "User-Agent": "Mozilla/5.0 (compatible; AI-SDR-Bot/1.0)" },
    });
    if (!res.ok) return undefined;
    const html = await res.text();
    // Strip tags/scripts to plain text
    return html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 6000);
  } catch {
    return undefined;
  }
}

/**
 * POST /api/agents/company-research
 * Prompt chain: fetch homepage → CompanyAnalysisAgent → LeadScoringAgent
 * (re-scores the lead with fresh research). Saves everything on the lead.
 */
export const POST = withErrorHandling(async (req: NextRequest) => {
  const session = await requireSession();
  const { leadId } = bodySchema.parse(await req.json());

  const usage = await checkAndTrackUsage(session.user.id, "researchRuns");
  if (!usage.ok) return usage.response;

  await connectDB();
  const lead = await Lead.findOne({ _id: leadId, workspace: session.user.workspaceId });
  if (!lead) return NextResponse.json({ error: "Lead not found" }, { status: 404 });

  const ctx = { userId: session.user.id, workspaceId: session.user.workspaceId };
  const websiteContent = await fetchHomepage(lead.website);

  // Chain step 1 — company analysis
  const { output: research } = await companyAnalysisAgent.run(
    {
      companyName: lead.companyName,
      website: lead.website,
      industry: lead.industry,
      location: lead.location,
      companySize: lead.companySize,
      icpQuery: lead.icpQuery,
      websiteContent,
    },
    ctx
  );

  // Chain step 2 — re-score with research context
  let scoring = null;
  try {
    const { output } = await leadScoringAgent.run(
      {
        icpQuery: lead.icpQuery || "General B2B fit",
        lead: {
          companyName: lead.companyName,
          website: lead.website,
          industry: lead.industry,
          location: lead.location,
          companySize: lead.companySize,
          researchSummary: research.summary,
          painPoints: research.painPoints,
        },
      },
      ctx
    );
    scoring = output;
  } catch {
    // Scoring failure should not lose the research
  }

  lead.research = {
    summary: research.summary,
    products: research.products,
    recentUpdates: research.recentUpdates,
    painPoints: research.painPoints,
    opportunities: research.salesOpportunities,
    report: research.report,
    researchedAt: new Date(),
  };
  if (scoring) {
    lead.leadScore = scoring.score;
    lead.scoreReasoning = scoring.reasoning;
  }
  if (lead.status === "new") lead.status = "researched";
  await lead.save();

  return NextResponse.json({ lead, research, scoring, groundedInWebsite: Boolean(websiteContent) });
});
