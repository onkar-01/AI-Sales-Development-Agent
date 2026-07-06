import { z } from "zod";
import { BaseAgent } from "../base-agent";

const inputSchema = z.object({
  icpQuery: z.string().min(5),
  lead: z.object({
    companyName: z.string(),
    website: z.string().optional(),
    industry: z.string().optional(),
    location: z.string().optional(),
    companySize: z.string().optional(),
    researchSummary: z.string().optional(),
    painPoints: z.array(z.string()).optional(),
  }),
});

const outputSchema = z.object({
  score: z.number().min(0).max(100),
  breakdown: z.object({
    industryFit: z.number().min(0).max(25),
    sizeFit: z.number().min(0).max(25),
    painLikelihood: z.number().min(0).max(25),
    buyingSignals: z.number().min(0).max(25),
  }),
  reasoning: z.string(),
  recommendation: z.enum(["pursue_now", "pursue", "nurture", "disqualify"]),
});

export type LeadScoringInput = z.infer<typeof inputSchema>;
export type LeadScoringOutput = z.infer<typeof outputSchema>;

/**
 * LeadScoringAgent — re-scores a lead against the ICP using any research
 * gathered since discovery. Produces a transparent 4-factor breakdown.
 */
export class LeadScoringAgent extends BaseAgent<LeadScoringInput, LeadScoringOutput> {
  readonly name = "LeadScoringAgent" as const;
  readonly inputSchema = inputSchema;
  readonly outputSchema = outputSchema;
  protected temperature = 0.3;
  protected maxTokens = 2000;

  systemPrompt(): string {
    return `You are a rigorous lead-qualification analyst. Score leads 0-100 against an ICP using four equally-weighted factors (0-25 each):
1. industryFit — does their industry/vertical match the ICP?
2. sizeFit — does their company size/stage match?
3. painLikelihood — how likely do they feel the pain the seller solves?
4. buyingSignals — evidence of triggers (growth, hiring, launches, gaps).

Be conservative: unknown information lowers confidence, it does not raise scores.
recommendation: pursue_now (>=75), pursue (55-74), nurture (35-54), disqualify (<35).
Respond with ONLY valid JSON.`;
  }

  userPrompt(input: LeadScoringInput): string {
    return `ICP: """${input.icpQuery}"""

Lead:
- Company: ${input.lead.companyName}
- Website: ${input.lead.website || "unknown"}
- Industry: ${input.lead.industry || "unknown"}
- Location: ${input.lead.location || "unknown"}
- Size: ${input.lead.companySize || "unknown"}
${input.lead.researchSummary ? `- Research summary: ${input.lead.researchSummary}` : ""}
${input.lead.painPoints?.length ? `- Identified pains: ${input.lead.painPoints.join("; ")}` : ""}

Return JSON:
{
  "score": number,
  "breakdown": { "industryFit": number, "sizeFit": number, "painLikelihood": number, "buyingSignals": number },
  "reasoning": string,
  "recommendation": "pursue_now" | "pursue" | "nurture" | "disqualify"
}
score must equal the sum of the breakdown.`;
  }
}

export const leadScoringAgent = new LeadScoringAgent();
