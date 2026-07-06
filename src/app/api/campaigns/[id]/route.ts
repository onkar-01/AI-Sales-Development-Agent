import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { Campaign } from "@/models/Campaign";
import { requireSession } from "@/lib/auth";
import { withErrorHandling } from "@/lib/api-helpers";
import { updateCampaignSchema } from "@/lib/validations";

type Params = { params: Promise<{ id: string }> };

/** GET /api/campaigns/:id */
export const GET = withErrorHandling(async (_req: NextRequest, { params }: Params) => {
  const session = await requireSession();
  const { id } = await params;
  await connectDB();
  const campaign = await Campaign.findOne({ _id: id, workspace: session.user.workspaceId })
    .populate("leads")
    .lean();
  if (!campaign) return NextResponse.json({ error: "Campaign not found" }, { status: 404 });
  return NextResponse.json({ campaign });
});

/** PATCH /api/campaigns/:id — update fields / status transitions */
export const PATCH = withErrorHandling(async (req: NextRequest, { params }: Params) => {
  const session = await requireSession();
  const { id } = await params;
  const data = updateCampaignSchema.parse(await req.json());
  await connectDB();

  const update: Record<string, unknown> = { ...data };
  delete update.leadIds;
  if (data.leadIds) update.leads = data.leadIds;
  if (data.status === "active") update.startedAt = new Date();

  const campaign = await Campaign.findOneAndUpdate(
    { _id: id, workspace: session.user.workspaceId },
    { $set: update },
    { new: true }
  ).lean();
  if (!campaign) return NextResponse.json({ error: "Campaign not found" }, { status: 404 });
  return NextResponse.json({ campaign });
});

/** DELETE /api/campaigns/:id */
export const DELETE = withErrorHandling(async (_req: NextRequest, { params }: Params) => {
  const session = await requireSession();
  const { id } = await params;
  await connectDB();
  const res = await Campaign.deleteOne({ _id: id, workspace: session.user.workspaceId });
  if (res.deletedCount === 0) return NextResponse.json({ error: "Campaign not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
});
