import { NextResponse, type NextRequest } from "next/server";
import { requireSession } from "@/lib/auth";
import { withErrorHandling } from "@/lib/api-helpers";
import { listInbox } from "@/lib/integrations/google";
import { connectDB } from "@/lib/db";
import { Email } from "@/models/Email";
import { Lead } from "@/models/Lead";
import { Campaign } from "@/models/Campaign";

/**
 * GET /api/inbox — recent Gmail threads; marks tracked outreach as replied
 * when an inbound message matches a sent thread.
 */
export const GET = withErrorHandling(async (_req: NextRequest) => {
  const session = await requireSession();
  let threads: Awaited<ReturnType<typeof listInbox>> = [];
  let gmailConnected = true;

  try {
    threads = await listInbox(session.user.id, 25);
  } catch {
    gmailConnected = false;
  }

  if (gmailConnected && threads.length) {
    await connectDB();
    const threadIds = threads.map((t) => t.threadId);
    const matched = await Email.find({
      workspace: session.user.workspaceId,
      gmailThreadId: { $in: threadIds },
      status: { $in: ["sent", "opened"] },
    });
    for (const email of matched) {
      email.status = "replied";
      email.repliedAt = new Date();
      email.replySnippet = threads.find((t) => t.threadId === email.gmailThreadId)?.snippet;
      await email.save();
      await Lead.updateOne({ _id: email.lead }, { $set: { status: "replied" } });
      if (email.campaign) await Campaign.updateOne({ _id: email.campaign }, { $inc: { "stats.replied": 1 } });
    }
  }

  return NextResponse.json({ gmailConnected, threads });
});
