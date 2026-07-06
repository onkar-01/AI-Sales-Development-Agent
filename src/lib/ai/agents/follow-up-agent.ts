import { z } from "zod";
import { BaseAgent } from "../base-agent";

const inputSchema = z.object({
  lead: z.object({
    companyName: z.string(),
    decisionMakerName: z.string().optional(),
    industry: z.string().optional(),
  }),
  offer: z.string().min(10),
  tone: z.enum(["friendly", "professional", "short"]),
  firstEmail: z
    .object({
      subject: z.string(),
      body: z.string(),
    })
    .optional(),
  painPoints: z.array(z.string()).optional(),
});

const stepSchema = z.object({
  day: z.number().int().min(0),
  label: z.string(),
  subject: z.string(),
  body: z.string(),
  strategy: z.string(), // why this email exists in the sequence
});

const outputSchema = z.object({
  sequence: z.array(stepSchema).length(4),
});

export type FollowUpInput = z.infer<typeof inputSchema>;
export type FollowUpOutput = z.infer<typeof outputSchema>;

/**
 * FollowUpAgent — builds the 4-touch sequence:
 * Day 1 first email, Day 3 follow-up, Day 7 value email, Day 14 final/breakup.
 */
export class FollowUpAgent extends BaseAgent<FollowUpInput, FollowUpOutput> {
  readonly name = "FollowUpAgent" as const;
  readonly inputSchema = inputSchema;
  readonly outputSchema = outputSchema;
  protected temperature = 0.8;
  protected maxTokens = 5000;

  systemPrompt(): string {
    return `You design cold outreach follow-up sequences that don't annoy prospects.

Sequence structure (fixed):
- Day 1  — "First email": the opener (if one is provided, reuse it verbatim).
- Day 3  — "Follow up": short bump referencing the first email, adds one new angle. Under 50 words.
- Day 7  — "Value email": leads with something useful (insight, benchmark, relevant idea) with NO ask beyond a soft question.
- Day 14 — "Final email": polite breakup. Gives an easy out, leaves the door open. Under 60 words.

Rules:
- Each email must stand alone but feel like one coherent thread (same subject thread: follow-ups may use "Re:" + first subject).
- Never guilt-trip ("you haven't replied"), never fake urgency.
- "strategy" explains in one sentence the psychological purpose of the touch.
- Respond with ONLY valid JSON. Use \\n for line breaks in bodies.`;
  }

  userPrompt(input: FollowUpInput): string {
    return `Build the 4-step sequence.

Prospect: ${input.lead.decisionMakerName || "decision maker"} at ${input.lead.companyName}${input.lead.industry ? ` (${input.lead.industry})` : ""}
Offer: ${input.offer}
Tone: ${input.tone}
${input.painPoints?.length ? `Known pain points: ${input.painPoints.join("; ")}` : ""}
${input.firstEmail ? `First email already written — reuse verbatim as Day 1:\nSubject: ${input.firstEmail.subject}\nBody:\n${input.firstEmail.body}` : "No first email provided — write the Day 1 opener too."}

Return JSON:
{ "sequence": [ { "day": 1|3|7|14, "label": string, "subject": string, "body": string, "strategy": string } ] }
Exactly 4 items with days 1, 3, 7, 14 in order.`;
  }
}

export const followUpAgent = new FollowUpAgent();
