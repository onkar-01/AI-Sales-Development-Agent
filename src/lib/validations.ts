import { z } from "zod";

// ---------- Auth ----------
export const signupSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
  company: z.string().max(120).optional().or(z.literal("")),
  role: z.string().max(80).optional().or(z.literal("")),
});
export type SignupInput = z.infer<typeof signupSchema>;

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const forgotPasswordSchema = z.object({
  email: z.string().email("Enter a valid email"),
});
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

// ---------- Leads ----------
export const leadFinderSchema = z.object({
  query: z.string().min(10, "Describe your ideal customer in more detail").max(1000),
  count: z.number().int().min(1).max(25).default(8),
});
export type LeadFinderInput = z.infer<typeof leadFinderSchema>;

export const createLeadSchema = z.object({
  companyName: z.string().min(1).max(200),
  website: z.string().url().optional().or(z.literal("")),
  industry: z.string().max(100).optional(),
  location: z.string().max(120).optional(),
  companySize: z.string().max(50).optional(),
  decisionMaker: z
    .object({
      name: z.string().max(100).optional(),
      title: z.string().max(120).optional(),
      email: z.string().email().optional().or(z.literal("")),
      linkedinUrl: z.string().url().optional().or(z.literal("")),
    })
    .optional(),
  tags: z.array(z.string()).optional(),
});
export type CreateLeadInput = z.infer<typeof createLeadSchema>;

// ---------- Email generation ----------
export const emailGenerateSchema = z.object({
  leadId: z.string().min(1, "Select a lead"),
  offer: z.string().min(10, "Describe your offer").max(2000),
  tone: z.enum(["friendly", "professional", "short"]).default("professional"),
  senderName: z.string().max(100).optional(),
  senderCompany: z.string().max(120).optional(),
  allVariants: z.boolean().default(true),
});
export type EmailGenerateInput = z.infer<typeof emailGenerateSchema>;

// ---------- Follow-up sequence ----------
export const followUpSchema = z.object({
  leadId: z.string().min(1),
  offer: z.string().min(10).max(2000),
  tone: z.enum(["friendly", "professional", "short"]).default("professional"),
  firstEmailSubject: z.string().optional(),
  firstEmailBody: z.string().optional(),
});
export type FollowUpInput = z.infer<typeof followUpSchema>;

// ---------- Campaigns ----------
export const createCampaignSchema = z.object({
  name: z.string().min(2, "Campaign name is too short").max(160),
  description: z.string().max(1000).optional(),
  offer: z.string().max(2000).optional(),
  tone: z.enum(["friendly", "professional", "short"]).default("professional"),
  leadIds: z.array(z.string()).default([]),
  sequence: z
    .array(
      z.object({
        day: z.number().int().min(0).max(60),
        label: z.string().min(1).max(120),
        subject: z.string().max(300).optional(),
        body: z.string().optional(),
      })
    )
    .default([]),
});
export type CreateCampaignInput = z.infer<typeof createCampaignSchema>;

export const updateCampaignSchema = createCampaignSchema.partial().extend({
  status: z.enum(["draft", "active", "paused", "completed"]).optional(),
});
export type UpdateCampaignInput = z.infer<typeof updateCampaignSchema>;
