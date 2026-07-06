import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { Lead } from "@/models/Lead";
import { requireSession } from "@/lib/auth";
import { withErrorHandling } from "@/lib/api-helpers";

type Params = { params: Promise<{ id: string }> };

/** GET /api/leads/:id */
export const GET = withErrorHandling(async (_req: NextRequest, { params }: Params) => {
  const session = await requireSession();
  const { id } = await params;
  await connectDB();
  const lead = await Lead.findOne({ _id: id, workspace: session.user.workspaceId }).lean();
  if (!lead) return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  return NextResponse.json({ lead });
});

/** PATCH /api/leads/:id — update status / fields */
export const PATCH = withErrorHandling(async (req: NextRequest, { params }: Params) => {
  const session = await requireSession();
  const { id } = await params;
  const body = await req.json();

  const allowed = ["status", "tags", "decisionMaker", "companyName", "website", "industry", "location", "companySize"];
  const update: Record<string, unknown> = {};
  for (const key of allowed) if (key in body) update[key] = body[key];

  await connectDB();
  const lead = await Lead.findOneAndUpdate(
    { _id: id, workspace: session.user.workspaceId },
    { $set: update },
    { new: true }
  ).lean();
  if (!lead) return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  return NextResponse.json({ lead });
});

/** DELETE /api/leads/:id */
export const DELETE = withErrorHandling(async (_req: NextRequest, { params }: Params) => {
  const session = await requireSession();
  const { id } = await params;
  await connectDB();
  const res = await Lead.deleteOne({ _id: id, workspace: session.user.workspaceId });
  if (res.deletedCount === 0) return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
});
