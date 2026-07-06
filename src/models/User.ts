import mongoose, { Schema, type Document, type Model } from "mongoose";

export type SubscriptionPlan = "free" | "starter" | "growth" | "scale";

export interface IUser extends Document {
  name: string;
  email: string;
  password: string; // bcrypt hash
  company?: string;
  role?: string;
  subscriptionPlan: SubscriptionPlan;
  workspace: mongoose.Types.ObjectId;
  usage: {
    leadsFound: number;
    emailsGenerated: number;
    emailsSent: number;
    researchRuns: number;
    periodStart: Date;
  };
  integrations: {
    gmail?: {
      connected: boolean;
      email?: string;
      accessToken?: string;
      refreshToken?: string;
      expiryDate?: number;
    };
  };
  resetToken?: string;
  resetTokenExpiry?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    password: { type: String, required: true, select: false },
    company: { type: String, trim: true, maxlength: 120 },
    role: { type: String, trim: true, maxlength: 80 },
    subscriptionPlan: { type: String, enum: ["free", "starter", "growth", "scale"], default: "free" },
    workspace: { type: Schema.Types.ObjectId, ref: "Workspace" },
    usage: {
      leadsFound: { type: Number, default: 0 },
      emailsGenerated: { type: Number, default: 0 },
      emailsSent: { type: Number, default: 0 },
      researchRuns: { type: Number, default: 0 },
      periodStart: { type: Date, default: Date.now },
    },
    integrations: {
      gmail: {
        connected: { type: Boolean, default: false },
        email: String,
        accessToken: { type: String, select: false },
        refreshToken: { type: String, select: false },
        expiryDate: Number,
      },
    },
    resetToken: { type: String, select: false },
    resetTokenExpiry: { type: Date, select: false },
  },
  { timestamps: true }
);

export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", UserSchema);
