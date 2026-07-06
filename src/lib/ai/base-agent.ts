import { z } from "zod";
import { complete } from "./client";
import { extractJson } from "@/lib/utils";
import { connectDB } from "@/lib/db";
import { AgentHistory, type AgentName } from "@/models/AgentHistory";

export interface AgentContext {
  userId: string;
  workspaceId: string;
}

export interface AgentRunResult<TOutput> {
  output: TOutput;
  latencyMs: number;
  inputTokens: number;
  outputTokens: number;
}

/**
 * BaseAgent — every agent declares:
 *  - a name (for history/auditing)
 *  - a system prompt
 *  - zod input + output schemas
 * The base class handles: input validation, LLM call, JSON extraction,
 * output validation, one automatic repair retry, error handling, and
 * persistence of every run to AgentHistory (long-term memory / audit log).
 */
export abstract class BaseAgent<TInput, TOutput> {
  abstract readonly name: AgentName;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  abstract readonly inputSchema: z.ZodType<TInput, z.ZodTypeDef, any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  abstract readonly outputSchema: z.ZodType<TOutput, z.ZodTypeDef, any>;
  protected temperature = 0.7;
  protected maxTokens = 4096;

  abstract systemPrompt(): string;
  abstract userPrompt(input: TInput, memory?: string): string;

  async run(rawInput: unknown, ctx: AgentContext, memory?: string): Promise<AgentRunResult<TOutput>> {
    const input = this.inputSchema.parse(rawInput);
    const started = Date.now();
    let model = "unknown";

    try {
      const first = await complete({
        system: this.systemPrompt(),
        messages: [{ role: "user", content: this.userPrompt(input, memory) }],
        temperature: this.temperature,
        maxTokens: this.maxTokens,
      });
      model = first.model;

      let output: TOutput;
      let tokens = { in: first.inputTokens, out: first.outputTokens };

      try {
        output = this.outputSchema.parse(extractJson(first.text));
      } catch (parseErr) {
        // One repair attempt: show the model its own output + the validation error
        const repair = await complete({
          system: this.systemPrompt(),
          messages: [
            { role: "user", content: this.userPrompt(input, memory) },
            { role: "assistant", content: first.text },
            {
              role: "user",
              content: `Your previous response failed validation: ${(parseErr as Error).message}. Respond again with ONLY valid JSON matching the required schema. No prose, no code fences.`,
            },
          ],
          temperature: 0.2,
          maxTokens: this.maxTokens,
        });
        tokens = { in: tokens.in + repair.inputTokens, out: tokens.out + repair.outputTokens };
        output = this.outputSchema.parse(extractJson(repair.text));
      }

      const latencyMs = Date.now() - started;
      await this.persist(ctx, input, output, null, model, latencyMs, tokens);
      return { output, latencyMs, inputTokens: tokens.in, outputTokens: tokens.out };
    } catch (err) {
      const latencyMs = Date.now() - started;
      await this.persist(ctx, input, null, err, model, latencyMs, { in: 0, out: 0 });
      throw err;
    }
  }

  private async persist(
    ctx: AgentContext,
    input: TInput,
    output: TOutput | null,
    error: unknown,
    model: string,
    latencyMs: number,
    tokens: { in: number; out: number }
  ) {
    try {
      await connectDB();
      await AgentHistory.create({
        workspace: ctx.workspaceId,
        user: ctx.userId,
        agent: this.name,
        input: input as Record<string, unknown>,
        output: (output ?? undefined) as Record<string, unknown> | undefined,
        status: error ? "error" : "success",
        error: error ? String((error as Error).message ?? error) : undefined,
        model,
        latencyMs,
        inputTokens: tokens.in,
        outputTokens: tokens.out,
      });
    } catch {
      // History persistence must never break the primary flow
      console.error(`[${this.name}] failed to persist agent history`);
    }
  }
}
