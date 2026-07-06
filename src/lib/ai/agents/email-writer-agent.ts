import { z } from "zod";
import { BaseAgent } from "../base-agent";

const inputSchema = z.object({
  lead: z.object({
    companyName: z.string(),
    industry: z.string().optional(),
    location: z.string().optional(),
    companySize: z.string().optional(),
    decisionMakerName: z.string().optional(),
    decisionMakerTitle: z.string().optional(),
  }),
  research: z
    .object({
      summary: z.string().optional(),
      painPoints: z.array(z.string()).optional(),
      personalizationHooks: z.array(z.string()).optional(),
    })
    .optional(),
  offer: z.string().min(10),
  tone: z.enum(["friendly", "professional", "short"]),
  senderName: z.string().optional(),
  senderCompany: z.string().optional(),
  allVariants: z.boolean().default(false),
});

const variantSchema = z.object({
  variant: z.enum(["friendly", "professional", "short"]),
  subject: z.string(),
  body: z.string(),
  cta: z.string(),
});

const outputSchema = z.object({
  variants: z.array(variantSchema).min(1),
});

export type EmailWriterInput = z.infer<typeof inputSchema>;
export type EmailWriterOutput = z.infer<typeof outputSchema>;
export type EmailVariantOutput = z.infer<typeof variantSchema>;

/**
 * EmailWriterAgent — generates personalized cold emails from lead data,
 * company research, and the seller's offer. Produces one variant or all
 * three (friendly / professional / short).
 */
export class EmailWriterAgent extends BaseAgent<EmailWriterInput, EmailWriterOutput> {
  readonly name = "EmailWriterAgent" as const;
  readonly inputSchema = inputSchema;
  readonly outputSchema = outputSchema;
  protected temperature = 0.8;
  protected maxTokens = 4000;

  systemPrompt(): string {
    return `You are a world-class SDR copywriter. You write cold emails that get replies because they are specific, short, and about the PROSPECT — not the sender.

Hard rules:
- 50-120 words for friendly/professional; under 60 words for short.
- Open with a specific observation about the prospect (use provided hooks/research). Never open with "I hope this finds you well" or "My name is".
- One idea per email. One CTA — low-friction (a question or a 15-min call).
- No buzzwords ("synergy", "cutting-edge", "revolutionize"), no fake scarcity, no exclamation marks in subject lines.
- Subject lines: 2-6 words, lowercase-casual or sentence case, curiosity without clickbait.
- If research is missing, personalize from industry + company size honestly; do not fabricate specific facts.
- Sign with the sender name if given, else "[Your name]".
- Respond with ONLY valid JSON. No prose, no code fences. Use \\n for line breaks inside body strings.`;
  }

  userPrompt(input: EmailWriterInput): string {
    const dm = input.lead.decisionMakerName
      ? `${input.lead.decisionMakerName} (${input.lead.decisionMakerTitle || "decision maker"})`
      : "the decision maker (name unknown — use a natural generic greeting)";
    const variants = input.allVariants ? `all three variants: "friendly", "professional", "short"` : `exactly one variant: "${input.tone}"`;

    return `Write ${variants} of a cold email.

Prospect:
- Recipient: ${dm}
- Company: ${input.lead.companyName} (${input.lead.industry || "industry unknown"}, ${input.lead.companySize || "size unknown"}, ${input.lead.location || "location unknown"})
${input.research?.summary ? `- What they do: ${input.research.summary}` : ""}
${input.research?.painPoints?.length ? `- Their likely pains: ${input.research.painPoints.join("; ")}` : ""}
${input.research?.personalizationHooks?.length ? `- Personalization hooks: ${input.research.personalizationHooks.join("; ")}` : ""}

Sender:
- Name: ${input.senderName || "[Your name]"}
- Company: ${input.senderCompany || "our company"}
- Offer: ${input.offer}

Return JSON:
{ "variants": [ { "variant": "friendly" | "professional" | "short", "subject": string, "body": string, "cta": string } ] }`;
  }
}

export const emailWriterAgent = new EmailWriterAgent();
