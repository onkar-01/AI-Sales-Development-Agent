import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { requireSession } from "@/lib/auth";
import { withErrorHandling } from "@/lib/api-helpers";
import { PLANS } from "@/lib/plans";
import type { SubscriptionPlan } from "@/models/User";

/** GET /api/usage — current plan, usage counters, and limits */
export const GET = withErrorHandling(async () => {
  const session = await requireSession();
  await connectDB();
  const user = await User.findById(session.user.id).lean();
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  const plan = user.subscriptionPlan as SubscriptionPlan;
  const limits = PLANS[plan];

  return NextResponse.json({
    plan,
    planName: limits.name,
    usage: user.usage,
    limits: {
      leadsFound: limits.leadsPerMonth,
      emailsGenerated: limits.emailsGeneratedPerMonth,
      emailsSent: limits.emailsSentPerMonth,
      researchRuns: limits.researchRunsPerMonth,
    },
    gmailConnected: Boolean(user.integrations?.gmail?.connected),
    gmailEmail: user.integrations?.gmail?.email,
  });
});
