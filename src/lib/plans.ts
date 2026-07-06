import type { SubscriptionPlan } from "@/models/User";

export interface PlanLimits {
  name: string;
  price: number; // USD / month
  leadsPerMonth: number;
  emailsGeneratedPerMonth: number;
  emailsSentPerMonth: number;
  researchRunsPerMonth: number;
  teamSeats: number;
  features: string[];
}

export const PLANS: Record<SubscriptionPlan, PlanLimits> = {
  free: {
    name: "Free",
    price: 0,
    leadsPerMonth: 25,
    emailsGeneratedPerMonth: 50,
    emailsSentPerMonth: 25,
    researchRunsPerMonth: 10,
    teamSeats: 1,
    features: ["25 AI-found leads / mo", "50 generated emails / mo", "10 research reports / mo", "1 seat"],
  },
  starter: {
    name: "Starter",
    price: 49,
    leadsPerMonth: 250,
    emailsGeneratedPerMonth: 500,
    emailsSentPerMonth: 500,
    researchRunsPerMonth: 100,
    teamSeats: 2,
    features: ["250 AI-found leads / mo", "500 generated emails / mo", "100 research reports / mo", "Gmail sending", "2 seats"],
  },
  growth: {
    name: "Growth",
    price: 149,
    leadsPerMonth: 1500,
    emailsGeneratedPerMonth: 3000,
    emailsSentPerMonth: 3000,
    researchRunsPerMonth: 750,
    teamSeats: 5,
    features: ["1,500 AI-found leads / mo", "3,000 generated emails / mo", "750 research reports / mo", "Campaign automation", "Analytics", "5 seats"],
  },
  scale: {
    name: "Scale",
    price: 399,
    leadsPerMonth: 10000,
    emailsGeneratedPerMonth: 20000,
    emailsSentPerMonth: 20000,
    researchRunsPerMonth: 5000,
    teamSeats: 20,
    features: ["10,000 AI-found leads / mo", "Unlimited email generation*", "Priority AI models", "API access", "20 seats", "Dedicated support"],
  },
};

export type UsageKey = "leadsFound" | "emailsGenerated" | "emailsSent" | "researchRuns";

const LIMIT_MAP: Record<UsageKey, keyof PlanLimits> = {
  leadsFound: "leadsPerMonth",
  emailsGenerated: "emailsGeneratedPerMonth",
  emailsSent: "emailsSentPerMonth",
  researchRuns: "researchRunsPerMonth",
};

export function getLimit(plan: SubscriptionPlan, key: UsageKey): number {
  return PLANS[plan][LIMIT_MAP[key]] as number;
}

export function isWithinLimit(plan: SubscriptionPlan, key: UsageKey, current: number, increment = 1): boolean {
  return current + increment <= getLimit(plan, key);
}
