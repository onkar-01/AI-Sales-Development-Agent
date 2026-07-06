import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { Lead } from "@/models/Lead";
import { requireSession } from "@/lib/auth";
import { withErrorHandling } from "@/lib/api-helpers";
import { createLeadSchema } from "@/lib/validations";

/** GET /api/leads?status=&q=&page=&limit= — list workspace leads */
export const GET = withErrorHandling(async (req: NextRequest) => {
  const session = await requireSession();
  await connectDB();

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const q = searchParams.get("q");
  const page = Math.max(1, Number(searchParams.get("page") ?? 1));
  const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit") ?? 25)));

  const filter: Record<string, unknown> = { workspace: session.user.workspaceId };
  if (status && status !== "all") filter.status = status;
  if (q) filter.companyName = { $regex: q, $options: "i" };

  const [leads, total] = await Promise.all([
    Lead.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Lead.countDocuments(filter),
  ]);

  return NextResponse.json({ leads, total, page, pages: Math.ceil(total / limit) });
});

/** POST /api/leads — manually add a lead */
export const POST = withErrorHandling(async (req: NextRequest) => {
  const session = await requireSession();
  const data = createLeadSchema.parse(await req.json());
  await connectDB();

  const lead = await Lead.create({
    ...data,
    workspace: session.user.workspaceId,
    createdBy: session.user.id,
    source: "manual",
    status: "new",
  });

  return NextResponse.json({ lead }, { status: 201 });
});
