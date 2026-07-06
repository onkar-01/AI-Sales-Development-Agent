import mongoose, { Schema, type Document, type Model } from "mongoose";

export type LeadStatus =
  | "new"
  | "researched"
  | "not_contacted"
  | "sent"
  | "opened"
  | "replied"
  | "meeting_booked"
  | "disqualified";

export interface ILead extends Document {
  workspace: mongoose.Types.ObjectId;
  createdBy: mongoose.Types.ObjectId;
  companyName: string;
  website?: string;
  industry?: string;
  location?: string;
  companySize?: string;
  decisionMaker?: {
    name?: string;
    title?: string;
    email?: string;
    linkedinUrl?: string;
  };
  leadScore: number;
  scoreReasoning?: string;
  status: LeadStatus;
  source: "ai_finder" | "manual" | "import";
  icpQuery?: string;
  research?: {
    summary?: string;
    products?: string[];
    recentUpdates?: string[];
    painPoints?: string[];
    opportunities?: string[];
    report?: string; // full markdown intelligence report
    researchedAt?: Date;
  };
  campaigns: mongoose.Types.ObjectId[];
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

const LeadSchema = new Schema<ILead>(
  {
    workspace: { type: Schema.Types.ObjectId, ref: "Workspace", required: true, index: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    companyName: { type: String, required: true, trim: true, maxlength: 200 },
    website: { type: String, trim: true },
    industry: { type: String, trim: true },
    location: { type: String, trim: true },
    companySize: { type: String, trim: true },
    decisionMaker: {
      name: String,
      title: String,
      email: String,
      linkedinUrl: String,
    },
    leadScore: { type: Number, min: 0, max: 100, default: 50 },
    scoreReasoning: String,
    status: {
      type: String,
      enum: ["new", "researched", "not_contacted", "sent", "opened", "replied", "meeting_booked", "disqualified"],
      default: "new",
      index: true,
    },
    source: { type: String, enum: ["ai_finder", "manual", "import"], default: "ai_finder" },
    icpQuery: String,
    research: {
      summary: String,
      products: [String],
      recentUpdates: [String],
      painPoints: [String],
      opportunities: [String],
      report: String,
      researchedAt: Date,
    },
    campaigns: [{ type: Schema.Types.ObjectId, ref: "Campaign" }],
    tags: [String],
  },
  { timestamps: true }
);

LeadSchema.index({ workspace: 1, companyName: 1 });

export const Lead: Model<ILead> =
  mongoose.models.Lead || mongoose.model<ILead>("Lead", LeadSchema);
