import { NextResponse, type NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { Lead } from "@/models/Lead";
import { Email } from "@/models/Email";
import { Campaign } from "@/models/Campaign";
import { requireSession } from "@/lib/auth";
import { withErrorHandling } from "@/lib/api-helpers";

/** GET /api/analytics — dashboard stats + chart series */
export const GET = withErrorHandling(async (_req: NextRequest) => {
  const session = await requireSession();
  await connectDB();
  const ws = session.user.workspaceId;
  const wsId = mongoose.Types.ObjectId.createFromHexString(ws);

  const [totalLeads, emailsGenerated, sentAgg, statusCounts, weeklySeries, topEmails, campaigns, meetings] =
    await Promise.all([
      Lead.countDocuments({ workspace: ws }),
      Email.countDocuments({ workspace: ws }),
      Email.aggregate([
        { $match: { workspace: wsId } },
        {
          $group: {
            _id: null,
            sent: { $sum: { $cond: [{ $in: ["$status", ["sent", "opened", "replied"]] }, 1, 0] } },
            opened: { $sum: { $cond: [{ $in: ["$status", ["opened", "replied"]] }, 1, 0] } },
            replied: { $sum: { $cond: [{ $eq: ["$status", "replied"] }, 1, 0] } },
          },
        },
      ]),
      Lead.aggregate([
        { $match: { workspace: wsId } },
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
      Email.aggregate([
        { $match: { workspace: wsId, createdAt: { $gte: new Date(Date.now() - 8 * 7 * 24 * 3600 * 1000) } } },
        {
          $group: {
            _id: { $dateTrunc: { date: "$createdAt", unit: "week" } },
            generated: { $sum: 1 },
            sent: { $sum: { $cond: [{ $in: ["$status", ["sent", "opened", "replied"]] }, 1, 0] } },
            replied: { $sum: { $cond: [{ $eq: ["$status", "replied"] }, 1, 0] } },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Email.find({ workspace: ws, status: "replied" })
        .sort({ repliedAt: -1 })
        .limit(5)
        .select("subject variant lead")
        .populate("lead", "companyName")
        .lean(),
      Campaign.find({ workspace: ws }).select("name stats status").lean(),
      Lead.countDocuments({ workspace: ws, status: "meeting_booked" }),
    ]);

  const s = (sentAgg[0] as { sent: number; opened: number; replied: number } | undefined) ?? {
    sent: 0,
    opened: 0,
    replied: 0,
  };

  return NextResponse.json({
    cards: {
      totalLeads,
      emailsGenerated,
      emailsSent: s.sent,
      replyRate: s.sent ? (s.replied / s.sent) * 100 : 0,
      openRate: s.sent ? (s.opened / s.sent) * 100 : 0,
      meetingsBooked: meetings,
    },
    pipeline: (statusCounts as { _id: string; count: number }[]).map((x) => ({ status: x._id, count: x.count })),
    weekly: (weeklySeries as { _id: Date; generated: number; sent: number; replied: number }[]).map((w) => ({
      week: new Date(w._id).toISOString().slice(0, 10),
      generated: w.generated,
      sent: w.sent,
      replied: w.replied,
    })),
    topEmails,
    campaigns,
  });
});
