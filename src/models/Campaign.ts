import mongoose, { Schema, type Document, type Model } from "mongoose";

export type CampaignStatus = "draft" | "active" | "paused" | "completed";

export interface ISequenceStep {
  day: number; // days after campaign start (0 = first email)
  label: string; // e.g. "First email", "Follow up", "Value email", "Final email"
  subject?: string;
  body?: string;
}

export interface ICampaign extends Document {
  workspace: mongoose.Types.ObjectId;
  createdBy: mongoose.Types.ObjectId;
  name: string;
  description?: string;
  offer?: string;
  tone: "friendly" | "professional" | "short";
  status: CampaignStatus;
  leads: mongoose.Types.ObjectId[];
  sequence: ISequenceStep[];
  stats: {
    sent: number;
    opened: number;
    replied: number;
    meetings: number;
  };
  startedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const CampaignSchema = new Schema<ICampaign>(
  {
    workspace: { type: Schema.Types.ObjectId, ref: "Workspace", required: true, index: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true, trim: true, maxlength: 160 },
    description: String,
    offer: String,
    tone: { type: String, enum: ["friendly", "professional", "short"], default: "professional" },
    status: { type: String, enum: ["draft", "active", "paused", "completed"], default: "draft", index: true },
    leads: [{ type: Schema.Types.ObjectId, ref: "Lead" }],
    sequence: [
      {
        day: { type: Number, required: true, min: 0 },
        label: { type: String, required: true },
        subject: String,
        body: String,
      },
    ],
    stats: {
      sent: { type: Number, default: 0 },
      opened: { type: Number, default: 0 },
      replied: { type: Number, default: 0 },
      meetings: { type: Number, default: 0 },
    },
    startedAt: Date,
  },
  { timestamps: true }
);

export const Campaign: Model<ICampaign> =
  mongoose.models.Campaign || mongoose.model<ICampaign>("Campaign", CampaignSchema);
