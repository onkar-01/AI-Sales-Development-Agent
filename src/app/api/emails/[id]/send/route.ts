import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { Email } from "@/models/Email";
import { Lead } from "@/models/Lead";
import { Campaign } from "@/models/Campaign";
import { requireSession } from "@/lib/auth";
import { withErrorHandling, checkAndTrackUsage } from "@/lib/api-helpers";
import { sendEmail } from "@/lib/integrations/google";

type Params = { params: Promise<{ id: string }> };

/**
 * POST /api/emails/:id/send — sends a draft via the user's connected Gmail.
 */
export const POST = withErrorHandling(async (_req: NextRequest, { params }: Params) => {
  const session = await requireSession();
  const { id } = await params;
  await connectDB();

  const email = await Email.findOne({ _id: id, workspace: session.user.workspaceId }).populate("lead");
  if (!email) return NextResponse.json({ error: "Email not found" }, { status: 404 });
  if (email.status === "sent") return NextResponse.json({ error: "Email already sent" }, { status: 409 });

  const lead = email.lead as unknown as { _id: string; decisionMaker?: { email?: string } };
  const to = lead?.decisionMaker?.email;
  if (!to || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) {
    return NextResponse.json(
      { error: "Lead has no verified contact email. Add one on the lead before sending." },
      { status: 422 }
    );
  }

  const usage = await checkAndTrackUsage(session.user.id, "emailsSent");
  if (!usage.ok) return usage.response;

  const { messageId, threadId } = await sendEmail(session.user.id, {
    to,
    subject: email.subject,
    body: email.body,
    threadId: email.gmailThreadId,
  });

  email.status = "sent";
  email.sentAt = new Date();
  email.gmailMessageId = messageId;
  email.gmailThreadId = threadId;
  await email.save();

  await Lead.updateOne({ _id: lead._id }, { $set: { status: "sent" } });
  if (email.campaign) {
    await Campaign.updateOne({ _id: email.campaign }, { $inc: { "stats.sent": 1 } });
  }

  return NextResponse.json({ ok: true, messageId, threadId });
});
