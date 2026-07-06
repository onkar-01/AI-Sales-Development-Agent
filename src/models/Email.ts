import mongoose, { Schema, type Document, type Model } from "mongoose";

export type EmailStatus = "draft" | "scheduled" | "sent" | "opened" | "replied" | "bounced" | "failed";
export type EmailVariant = "friendly" | "professional" | "short";

export interface IEmail extends Document {
  workspace: mongoose.Types.ObjectId;
  createdBy: mongoose.Types.ObjectId;
  lead: mongoose.Types.ObjectId;
  campaign?: mongoose.Types.ObjectId;
  sequenceStep?: number;
  variant: EmailVariant;
  subject: string;
  body: string;
  cta?: string;
  status: EmailStatus;
  gmailMessageId?: string;
  gmailThreadId?: string;
  scheduledFor?: Date;
  sentAt?: Date;
  openedAt?: Date;
  repliedAt?: Date;
  replySnippet?: string;
  createdAt: Date;
  updatedAt: Date;
}

const EmailSchema = new Schema<IEmail>(
  {
    workspace: { type: Schema.Types.ObjectId, ref: "Workspace", required: true, index: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    lead: { type: Schema.Types.ObjectId, ref: "Lead", required: true, index: true },
    campaign: { type: Schema.Types.ObjectId, ref: "Campaign", index: true },
    sequenceStep: Number,
    variant: { type: String, enum: ["friendly", "professional", "short"], default: "professional" },
    subject: { type: String, required: true, maxlength: 300 },
    body: { type: String, required: true },
    cta: String,
    status: {
      type: String,
      enum: ["draft", "scheduled", "sent", "opened", "replied", "bounced", "failed"],
      default: "draft",
      index: true,
    },
    gmailMessageId: String,
    gmailThreadId: String,
    scheduledFor: Date,
    sentAt: Date,
    openedAt: Date,
    repliedAt: Date,
    replySnippet: String,
  },
  { timestamps: true }
);

export const Email: Model<IEmail> =
  mongoose.models.Email || mongoose.model<IEmail>("Email", EmailSchema);
