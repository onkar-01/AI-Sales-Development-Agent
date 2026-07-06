import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { Lead } from "@/models/Lead";
import { requireSession } from "@/lib/auth";
import { withErrorHandling, checkAndTrackUsage } from "@/lib/api-helpers";
import { leadFinderSchema } from "@/lib/validations";
import { leadResearchAgent } from "@/lib/ai/agents";
import { recallMemory } from "@/lib/ai/memory";

export const maxDuration = 120;

/**
 * POST /api/agents/lead-finder
 * Runs the LeadResearchAgent: ICP analysis → search strategy → candidate leads.
 * Persists the leads and returns the full agent output.
 */
export const POST = withErrorHandling(async (req: NextRequest) => {
  const session = await requireSession();
  const input = leadFinderSchema.parse(await req.json());

  const usage = await checkAndTrackUsage(session.user.id, "leadsFound", input.count);
  if (!usage.ok) return usage.response;

  const ctx = { userId: session.user.id, workspaceId: session.user.workspaceId };
  const memory = await recallMemory(ctx.workspaceId, "LeadResearchAgent");
  const { output } = await leadResearchAgent.run(input, ctx, memory);

  await connectDB();
  const docs = await Lead.insertMany(
    output.leads.map((l) => ({
      workspace: ctx.workspaceId,
      createdBy: ctx.userId,
      companyName: l.companyName,
      website: l.website,
      industry: l.industry,
      location: l.location,
      companySize: l.companySize,
      decisionMaker: l.decisionMaker,
      leadScore: l.leadScore,
      scoreReasoning: l.fitReasoning,
      status: "new",
      source: "ai_finder",
      icpQuery: input.query,
    }))
  );

  return NextResponse.json({
    icp: output.icp,
    searchStrategy: output.searchStrategy,
    leads: docs,
    note: "Contact emails are AI-suggested placeholders — verify before sending.",
  });
});
