import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { Lead } from "@/models/Lead";
import { requireSession } from "@/lib/auth";
import { withErrorHandling, checkAndTrackUsage } from "@/lib/api-helpers";
import { followUpSchema } from "@/lib/validations";
import { followUpAgent } from "@/lib/ai/agents";

export const maxDuration = 120;

/**
 * POST /api/agents/follow-up
 * Generates the Day 1 / 3 / 7 / 14 sequence for a lead.
 */
export const POST = withErrorHandling(async (req: NextRequest) => {
  const session = await requireSession();
  const input = followUpSchema.parse(await req.json());

  const usage = await checkAndTrackUsage(session.user.id, "emailsGenerated", 4);
  if (!usage.ok) return usage.response;

  await connectDB();
  const lead = await Lead.findOne({ _id: input.leadId, workspace: session.user.workspaceId }).lean();
  if (!lead) return NextResponse.json({ error: "Lead not found" }, { status: 404 });

  const ctx = { userId: session.user.id, workspaceId: session.user.workspaceId };
  const { output } = await followUpAgent.run(
    {
      lead: {
        companyName: lead.companyName,
        decisionMakerName: lead.decisionMaker?.name,
        industry: lead.industry,
      },
      offer: input.offer,
      tone: input.tone,
      firstEmail:
        input.firstEmailSubject && input.firstEmailBody
          ? { subject: input.firstEmailSubject, body: input.firstEmailBody }
          : undefined,
      painPoints: lead.research?.painPoints,
    },
    ctx
  );

  return NextResponse.json({ sequence: output.sequence });
});
