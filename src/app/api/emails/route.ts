import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { Email } from "@/models/Email";
import { requireSession } from "@/lib/auth";
import { withErrorHandling } from "@/lib/api-helpers";

/** GET /api/emails?status=&leadId= — saved/generated emails */
export const GET = withErrorHandling(async (req: NextRequest) => {
  const session = await requireSession();
  await connectDB();
  const { searchParams } = new URL(req.url);
  const filter: Record<string, unknown> = { workspace: session.user.workspaceId };
  const status = searchParams.get("status");
  const leadId = searchParams.get("leadId");
  if (status && status !== "all") filter.status = status;
  if (leadId) filter.lead = leadId;

  const emails = await Email.find(filter)
    .sort({ createdAt: -1 })
    .limit(100)
    .populate("lead", "companyName decisionMaker")
    .lean();
  return NextResponse.json({ emails });
});
