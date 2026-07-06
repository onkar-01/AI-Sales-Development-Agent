import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { Lead } from "@/models/Lead";
import { Email } from "@/models/Email";
import { requireSession } from "@/lib/auth";
import { withErrorHandling, checkAndTrackUsage } from "@/lib/api-helpers";
import { emailGenerateSchema } from "@/lib/validations";
import { emailWriterAgent } from "@/lib/ai/agents";

export const maxDuration = 120;

/**
 * POST /api/agents/email-writer
 * Generates personalized cold email(s) for a lead and saves them as drafts.
 */
export const POST = withErrorHandling(async (req: NextRequest) => {
  const session = await requireSession();
  const input = emailGenerateSchema.parse(await req.json());

  await connectDB();
  const lead = await Lead.findOne({ _id: input.leadId, workspace: session.user.workspaceId }).lean();
  if (!lead) return NextResponse.json({ error: "Lead not found" }, { status: 404 });

  const variantCount = input.allVariants ? 3 : 1;
  const usage = await checkAndTrackUsage(session.user.id, "emailsGenerated", variantCount);
  if (!usage.ok) return usage.response;

  const ctx = { userId: session.user.id, workspaceId: session.user.workspaceId };
  const { output } = await emailWriterAgent.run(
    {
      lead: {
        companyName: lead.companyName,
        industry: lead.industry,
        location: lead.location,
        companySize: lead.companySize,
        decisionMakerName: lead.decisionMaker?.name,
        decisionMakerTitle: lead.decisionMaker?.title,
      },
      research: lead.research
        ? {
            summary: lead.research.summary,
            painPoints: lead.research.painPoints,
            personalizationHooks: lead.research.opportunities,
          }
        : undefined,
      offer: input.offer,
      tone: input.tone,
      senderName: input.senderName || session.user.name,
      senderCompany: input.senderCompany,
      allVariants: input.allVariants,
    },
    ctx
  );

  // Save all generated variants as drafts
  const drafts = await Email.insertMany(
    output.variants.map((v) => ({
      workspace: ctx.workspaceId,
      createdBy: ctx.userId,
      lead: lead._id,
      variant: v.variant,
      subject: v.subject,
      body: v.body,
      cta: v.cta,
      status: "draft",
    }))
  );

  return NextResponse.json({ variants: output.variants, drafts });
});
