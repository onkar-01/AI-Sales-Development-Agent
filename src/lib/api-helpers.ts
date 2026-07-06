import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { getLimit, type UsageKey } from "@/lib/plans";
import type { SubscriptionPlan } from "@/models/User";

/** Wraps a route handler with uniform error handling. */
export function withErrorHandling<T extends unknown[]>(
  handler: (...args: T) => Promise<NextResponse>
) {
  return async (...args: T): Promise<NextResponse> => {
    try {
      return await handler(...args);
    } catch (err) {
      if (err instanceof Response) return NextResponse.json(await err.json(), { status: err.status });
      if (err instanceof ZodError) {
        return NextResponse.json(
          { error: "Validation failed", details: err.flatten().fieldErrors },
          { status: 400 }
        );
      }
      console.error("[api]", err);
      const message = err instanceof Error ? err.message : "Internal server error";
      return NextResponse.json({ error: message }, { status: 500 });
    }
  };
}

/**
 * Checks plan limits and atomically increments usage.
 * Returns 402-style error info when over limit.
 */
export async function checkAndTrackUsage(
  userId: string,
  key: UsageKey,
  increment = 1
): Promise<{ ok: true } | { ok: false; response: NextResponse }> {
  await connectDB();
  const user = await User.findById(userId);
  if (!user) {
    return { ok: false, response: NextResponse.json({ error: "User not found" }, { status: 404 }) };
  }

  // Reset the usage window monthly
  const periodStart = user.usage?.periodStart ?? new Date();
  const monthMs = 30 * 24 * 60 * 60 * 1000;
  if (Date.now() - new Date(periodStart).getTime() > monthMs) {
    user.usage = { leadsFound: 0, emailsGenerated: 0, emailsSent: 0, researchRuns: 0, periodStart: new Date() };
  }

  const plan = user.subscriptionPlan as SubscriptionPlan;
  const current = user.usage?.[key] ?? 0;
  const limit = getLimit(plan, key);

  if (current + increment > limit) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error: `You've reached your ${plan} plan limit for this action (${limit}/month). Upgrade to continue.`,
          code: "USAGE_LIMIT",
          limit,
          current,
        },
        { status: 402 }
      ),
    };
  }

  user.usage[key] = current + increment;
  await user.save();
  return { ok: true };
}
