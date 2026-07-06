import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { Campaign } from "@/models/Campaign";
import { Lead } from "@/models/Lead";
import { requireSession } from "@/lib/auth";
import { withErrorHandling } from "@/lib/api-helpers";
import { createCampaignSchema } from "@/lib/validations";

/** GET /api/campaigns — list workspace campaigns */
export const GET = withErrorHandling(async (_req: NextRequest) => {
  const session = await requireSession();
  await connectDB();
  const campaigns = await Campaign.find({ workspace: session.user.workspaceId })
    .sort({ createdAt: -1 })
    .populate("leads", "companyName status leadScore")
    .lean();
  return NextResponse.json({ campaigns });
});

/** POST /api/campaigns — create a campaign */
export const POST = withErrorHandling(async (req: NextRequest) => {
  const session = await requireSession();
  const data = createCampaignSchema.parse(await req.json());
  await connectDB();

  // Ensure all leads belong to this workspace
  const validLeads = await Lead.find({
    _id: { $in: data.leadIds },
    workspace: session.user.workspaceId,
  }).select("_id");

  const campaign = await Campaign.create({
    workspace: session.user.workspaceId,
    createdBy: session.user.id,
    name: data.name,
    description: data.description,
    offer: data.offer,
    tone: data.tone,
    leads: validLeads.map((l) => l._id),
    sequence: data.sequence,
    status: "draft",
  });

  await Lead.updateMany(
    { _id: { $in: validLeads.map((l) => l._id) } },
    { $addToSet: { campaigns: campaign._id }, $set: { status: "not_contacted" } }
  );

  return NextResponse.json({ campaign }, { status: 201 });
});
