import mongoose, { Schema, type Model } from "mongoose";

export type AgentName =
  | "LeadResearchAgent"
  | "CompanyAnalysisAgent"
  | "EmailWriterAgent"
  | "FollowUpAgent"
  | "LeadScoringAgent";

export interface IAgentHistory {
  workspace: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  agent: AgentName;
  input: Record<string, unknown>;
  output?: Record<string, unknown>;
  status: "success" | "error";
  error?: string;
  model: string;
  latencyMs: number;
  inputTokens?: number;
  outputTokens?: number;
  createdAt: Date;
}

const AgentHistorySchema = new Schema<IAgentHistory>(
  {
    workspace: { type: Schema.Types.ObjectId, ref: "Workspace", required: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    agent: {
      type: String,
      enum: ["LeadResearchAgent", "CompanyAnalysisAgent", "EmailWriterAgent", "FollowUpAgent", "LeadScoringAgent"],
      required: true,
      index: true,
    },
    input: { type: Schema.Types.Mixed, required: true },
    output: Schema.Types.Mixed,
    status: { type: String, enum: ["success", "error"], required: true },
    error: String,
    model: { type: String, required: true },
    latencyMs: { type: Number, required: true },
    inputTokens: Number,
    outputTokens: Number,
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const AgentHistory: Model<IAgentHistory> =
  mongoose.models.AgentHistory || mongoose.model<IAgentHistory>("AgentHistory", AgentHistorySchema);
