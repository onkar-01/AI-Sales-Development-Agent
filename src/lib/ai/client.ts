import Anthropic from "@anthropic-ai/sdk";
import { spawn } from "child_process";

/**
 * AI client with two backends, auto-detected:
 *
 * 1. "api"         — ANTHROPIC_API_KEY is set → official Anthropic SDK.
 * 2. "claude-code" — no API key → shells out to the locally installed
 *                    Claude Code CLI (`claude -p`), which authenticates with
 *                    your claude.ai subscription login (Pro/Max plan).
 *                    Setup:  npm install -g @anthropic-ai/claude-code
 *                            claude   (once, to log in with your claude.ai account)
 *
 * Force a backend with AI_PROVIDER=api | claude-code
 */
export type AIProvider = "api" | "claude-code";

export function getProvider(): AIProvider {
  const forced = process.env.AI_PROVIDER as AIProvider | undefined;
  if (forced === "api" || forced === "claude-code") return forced;
  return process.env.ANTHROPIC_API_KEY ? "api" : "claude-code";
}

export const DEFAULT_MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-5";
// Claude Code accepts aliases like "sonnet" / "opus" as well as full model ids
const CLAUDE_CODE_MODEL = process.env.CLAUDE_CODE_MODEL || "sonnet";

export interface CompletionResult {
  text: string;
  inputTokens: number;
  outputTokens: number;
  model: string;
}

export interface CompletionOptions {
  system: string;
  messages: { role: "user" | "assistant"; content: string }[];
  maxTokens?: number;
  temperature?: number;
  model?: string;
}

// ---------------------------------------------------------------- API backend

let _client: Anthropic | null = null;

function getAIClient(): Anthropic {
  if (!_client) {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) throw new Error("ANTHROPIC_API_KEY is not set");
    _client = new Anthropic({ apiKey });
  }
  return _client;
}

async function completeViaAPI(opts: CompletionOptions): Promise<CompletionResult> {
  const client = getAIClient();
  const model = opts.model || DEFAULT_MODEL;
  const res = await client.messages.create({
    model,
    system: opts.system,
    messages: opts.messages,
    max_tokens: opts.maxTokens ?? 4096,
    temperature: opts.temperature ?? 0.7,
  });
  const text = res.content
    .filter((b): b is Anthropic.TextBlock => b.type === "text")
    .map((b) => b.text)
    .join("");
  return { text, inputTokens: res.usage.input_tokens, outputTokens: res.usage.output_tokens, model };
}

// ---------------------------------------------------- Claude Code CLI backend

interface ClaudeCodeResult {
  type?: string;
  subtype?: string;
  is_error?: boolean;
  result?: string;
  usage?: { input_tokens?: number; output_tokens?: number };
}

function runClaudeCode(prompt: string, system: string, model: string): Promise<ClaudeCodeResult> {
  return new Promise((resolve, reject) => {
    const args = [
      "-p", // headless (print) mode; prompt is read from stdin
      "--output-format", "json",
      "--model", model,
      "--max-turns", "1", // single completion, no agentic tool loops
      "--append-system-prompt", system,
    ];
    const child = spawn("claude", args, {
      stdio: ["pipe", "pipe", "pipe"],
      env: { ...process.env },
    });

    let stdout = "";
    let stderr = "";
    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      reject(new Error("Claude Code timed out after 300s"));
    }, 300_000);

    child.stdout.on("data", (d) => (stdout += d));
    child.stderr.on("data", (d) => (stderr += d));
    child.on("error", (err) => {
      clearTimeout(timer);
      if ((err as NodeJS.ErrnoException).code === "ENOENT") {
        reject(
          new Error(
            "Claude Code CLI not found. Install it with `npm install -g @anthropic-ai/claude-code`, then run `claude` once to log in with your claude.ai account — or set ANTHROPIC_API_KEY to use the API instead."
          )
        );
      } else {
        reject(err);
      }
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      if (code !== 0 && !stdout) {
        reject(new Error(`Claude Code exited with code ${code}: ${stderr.slice(0, 500)}`));
        return;
      }
      try {
        resolve(JSON.parse(stdout) as ClaudeCodeResult);
      } catch {
        reject(new Error(`Could not parse Claude Code output: ${stdout.slice(0, 300)}`));
      }
    });

    child.stdin.write(prompt);
    child.stdin.end();
  });
}

async function completeViaClaudeCode(opts: CompletionOptions): Promise<CompletionResult> {
  // Flatten the (short) message history into a single prompt — the repair
  // retry in BaseAgent is the only multi-message case we use.
  const prompt = opts.messages
    .map((m) => (m.role === "assistant" ? `[Your previous response]:\n${m.content}` : m.content))
    .join("\n\n---\n\n");

  const model = opts.model || CLAUDE_CODE_MODEL;
  const res = await runClaudeCode(prompt, opts.system, model);

  if (res.is_error || typeof res.result !== "string") {
    throw new Error(`Claude Code error: ${res.result ?? res.subtype ?? "unknown"}`);
  }
  return {
    text: res.result,
    inputTokens: res.usage?.input_tokens ?? 0,
    outputTokens: res.usage?.output_tokens ?? 0,
    model: `claude-code/${model}`,
  };
}

// ------------------------------------------------------------------ Dispatch

/** Single completion call with retry on transient failures. */
export async function complete(opts: CompletionOptions): Promise<CompletionResult> {
  const provider = getProvider();
  const maxRetries = 2;
  let lastError: unknown;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return provider === "api" ? await completeViaAPI(opts) : await completeViaClaudeCode(opts);
    } catch (err) {
      lastError = err;
      const status = (err as { status?: number })?.status;
      const message = String((err as Error)?.message ?? "");
      const transient =
        status === 429 || (typeof status === "number" && status >= 500) || /overloaded|timed out/i.test(message);
      if (transient && attempt < maxRetries) {
        await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}
