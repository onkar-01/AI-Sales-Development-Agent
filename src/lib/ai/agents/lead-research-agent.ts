import { z } from "zod";
import { BaseAgent } from "../base-agent";

const inputSchema = z.object({
  query: z.string().min(10).max(1000),
  count: z.number().int().min(1).max(25).default(8),
});

const leadSchema = z.object({
  companyName: z.string(),
  website: z.string(),
  industry: z.string(),
  location: z.string(),
  companySize: z.string(),
  decisionMaker: z.object({
    name: z.string(),
    title: z.string(),
    email: z.string(), // placeholder pattern, must be verified before sending
    linkedinUrl: z.string(),
  }),
  fitReasoning: z.string(),
  leadScore: z.number().min(0).max(100),
});

const outputSchema = z.object({
  icp: z.object({
    industry: z.string(),
    companySize: z.string(),
    geography: z.string(),
    buyerPersona: z.string(),
    painPoints: z.array(z.string()),
    triggers: z.array(z.string()),
  }),
  searchStrategy: z.array(z.string()),
  leads: z.array(leadSchema),
});

export type LeadResearchInput = z.infer<typeof inputSchema>;
export type LeadResearchOutput = z.infer<typeof outputSchema>;
export type GeneratedLead = z.infer<typeof leadSchema>;

/**
 * LeadResearchAgent
 * Step 1: analyze the ICP from a natural-language description
 * Step 2: derive a concrete search strategy
 * Step 3: produce realistic candidate companies matching the ICP
 *
 * NOTE: without a live data provider the companies are AI-suggested
 * candidates and contact details are placeholders — the API layer marks
 * them as such and (optionally) enriches via a data provider.
 */
export class LeadResearchAgent extends BaseAgent<LeadResearchInput, LeadResearchOutput> {
  readonly name = "LeadResearchAgent" as const;
  readonly inputSchema = inputSchema;
  readonly outputSchema = outputSchema;
  protected temperature = 0.8;
  protected maxTokens = 8000;

  systemPrompt(): string {
    return `You are an elite B2B sales development researcher. You take a natural-language description of an ideal customer and produce:
1. A structured ICP (Ideal Customer Profile) analysis
2. A concrete lead-search strategy (where and how to find these companies)
3. A list of candidate companies that plausibly match the ICP

Rules:
- Companies must be realistic and plausible for the described segment and geography. Prefer real, well-known companies in that segment when confident; otherwise generate representative, realistically-named companies.
- decisionMaker.email must ALWAYS be a placeholder in the form "firstname@company-domain" — it is a guess to be verified, never presented as confirmed.
- leadScore (0-100) reflects ICP fit: industry match, size match, likelihood of the described pain, buying triggers.
- fitReasoning: one sharp sentence on why this company fits.
- Respond with ONLY valid JSON matching the schema you are given. No prose, no markdown fences.`;
  }

  userPrompt(input: LeadResearchInput): string {
    return `ICP description from the user:
"""
${input.query}
"""

Return JSON with exactly this shape:
{
  "icp": {
    "industry": string,
    "companySize": string,
    "geography": string,
    "buyerPersona": string,        // who to target, e.g. "Founder / Head of Growth"
    "painPoints": string[],        // 3-5
    "triggers": string[]           // 3-5 buying triggers to look for
  },
  "searchStrategy": string[],      // 4-6 concrete steps (sources, filters, keywords)
  "leads": [                       // exactly ${input.count} entries
    {
      "companyName": string,
      "website": string,           // https://...
      "industry": string,
      "location": string,
      "companySize": string,       // e.g. "10-50 employees"
      "decisionMaker": { "name": string, "title": string, "email": string, "linkedinUrl": string },
      "fitReasoning": string,
      "leadScore": number          // 0-100
    }
  ]
}`;
  }
}

export const leadResearchAgent = new LeadResearchAgent();
