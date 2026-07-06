import { z } from "zod";
import { BaseAgent } from "../base-agent";

const inputSchema = z.object({
  companyName: z.string().min(1),
  website: z.string().optional(),
  industry: z.string().optional(),
  location: z.string().optional(),
  companySize: z.string().optional(),
  icpQuery: z.string().optional(),
  websiteContent: z.string().optional(), // optional scraped homepage text for grounding
});

const outputSchema = z.object({
  summary: z.string(),
  products: z.array(z.string()),
  recentUpdates: z.array(z.string()),
  likelyProblems: z.array(z.string()),
  painPoints: z.array(z.string()),
  salesOpportunities: z.array(z.string()),
  personalizationHooks: z.array(z.string()),
  report: z.string(), // full markdown Company Intelligence Report
});

export type CompanyAnalysisInput = z.infer<typeof inputSchema>;
export type CompanyAnalysisOutput = z.infer<typeof outputSchema>;

/**
 * CompanyAnalysisAgent — produces a Company Intelligence Report for a
 * selected lead: what they do, products, likely problems, pain points,
 * sales opportunities, and hooks usable for personalization.
 */
export class CompanyAnalysisAgent extends BaseAgent<CompanyAnalysisInput, CompanyAnalysisOutput> {
  readonly name = "CompanyAnalysisAgent" as const;
  readonly inputSchema = inputSchema;
  readonly outputSchema = outputSchema;
  protected temperature = 0.6;
  protected maxTokens = 6000;

  systemPrompt(): string {
    return `You are a B2B account researcher preparing pre-call intelligence for a sales development rep.
Given basic firmographic data about a company (and optionally its website content), produce a rigorous analysis.

Rules:
- If website content is provided, ground every claim in it.
- If NOT provided, reason from the firmographics and industry norms, and phrase claims as informed hypotheses ("likely", "typically for companies at this stage") — never invent specific facts like funding rounds, exact revenue, or named executives.
- painPoints must connect to what the seller could plausibly fix.
- personalizationHooks: specific, non-generic observations an email could open with.
- "report" is a complete, well-structured markdown document titled "Company Intelligence Report: <name>" with sections: Overview, Products & Services, Recent Signals, Likely Challenges, Pain Points, Sales Opportunities, Recommended Angle.
- Respond with ONLY valid JSON. No prose outside the JSON, no code fences. Escape newlines in the report string properly.`;
  }

  userPrompt(input: CompanyAnalysisInput): string {
    return `Research target:
- Company: ${input.companyName}
- Website: ${input.website || "unknown"}
- Industry: ${input.industry || "unknown"}
- Location: ${input.location || "unknown"}
- Size: ${input.companySize || "unknown"}
${input.icpQuery ? `- Why we targeted them (our ICP): ${input.icpQuery}` : ""}
${input.websiteContent ? `\nHomepage content (ground truth):\n"""\n${input.websiteContent.slice(0, 6000)}\n"""` : ""}

Return JSON:
{
  "summary": string,               // 2-3 sentences: what the company does
  "products": string[],            // main products/services
  "recentUpdates": string[],       // recent signals or likely current initiatives
  "likelyProblems": string[],      // operational/growth problems they may face
  "painPoints": string[],          // pains relevant to selling to them
  "salesOpportunities": string[],  // concrete angles for our offer
  "personalizationHooks": string[],// 3-5 specific email-opener hooks
  "report": string                 // full markdown Company Intelligence Report
}`;
  }
}

export const companyAnalysisAgent = new CompanyAnalysisAgent();
