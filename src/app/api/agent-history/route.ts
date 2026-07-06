import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { AgentHistory } from "@/models/AgentHistory";
import { requireSession } from "@/lib/auth";
import { withErrorHandling } from "@/lib/api-helpers";

/** GET /api/agent-history?agent= — AI run history for the workspace */
export const GET = withErrorHandling(async (req: NextRequest) => {
  const session = await requireSession();
  await connectDB();
  const { searchParams } = new URL(req.url);
  const agent = searchParams.get("agent");

  const filter: Record<string, unknown> = { workspace: session.user.workspaceId };
  if (agent && agent !== "all") filter.agent = agent;

  const history = await AgentHistory.find(filter).sort({ createdAt: -1 }).limit(50).lean();
  return NextResponse.json({ history });
});
