import { type NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Lead } from "@/models/Lead";
import { requireSession } from "@/lib/auth";
import { withErrorHandling } from "@/lib/api-helpers";
import { toCSV } from "@/lib/utils";

/** GET /api/leads/export — download workspace leads as CSV */
export const GET = withErrorHandling(async (_req: NextRequest) => {
  const session = await requireSession();
  await connectDB();

  const leads = await Lead.find({ workspace: session.user.workspaceId }).sort({ createdAt: -1 }).lean();
  const rows = leads.map((l) => ({
    company: l.companyName,
    website: l.website ?? "",
    industry: l.industry ?? "",
    location: l.location ?? "",
    size: l.companySize ?? "",
    decision_maker: l.decisionMaker?.name ?? "",
    dm_title: l.decisionMaker?.title ?? "",
    dm_email: l.decisionMaker?.email ?? "",
    dm_linkedin: l.decisionMaker?.linkedinUrl ?? "",
    score: l.leadScore,
    status: l.status,
    created: new Date(l.createdAt).toISOString().slice(0, 10),
  }));

  return new NextResponse(toCSV(rows), {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="leads-${Date.now()}.csv"`,
    },
  });
});
