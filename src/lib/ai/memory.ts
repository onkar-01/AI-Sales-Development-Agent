import { connectDB } from "@/lib/db";
import { AgentHistory, type AgentName } from "@/models/AgentHistory";

/**
 * Long-term memory: summarizes a workspace's recent successful agent runs
 * so agents can stay consistent with prior ICP analyses, tone choices, and
 * what worked before. Injected into prompts as optional context.
 */
export async function recallMemory(
  workspaceId: string,
  agent: AgentName,
  limit = 5
): Promise<string | undefined> {
  await connectDB();
  const runs = await AgentHistory.find({ workspace: workspaceId, agent, status: "success" })
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();

  if (runs.length === 0) return undefined;

  const lines = runs.map((r) => {
    const input = JSON.stringify(r.input).slice(0, 300);
    return `- [${new Date(r.createdAt).toISOString().slice(0, 10)}] input: ${input}`;
  });

  return `Recent ${agent} activity in this workspace (for consistency — do not repeat identical leads or copy):\n${lines.join("\n")}`;
}
