import { NextResponse, type NextRequest } from "next/server";
import crypto from "crypto";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { forgotPasswordSchema } from "@/lib/validations";
import { withErrorHandling } from "@/lib/api-helpers";

export const POST = withErrorHandling(async (req: NextRequest) => {
  const data = forgotPasswordSchema.parse(await req.json());
  await connectDB();

  const user = await User.findOne({ email: data.email });
  if (user) {
    const token = crypto.randomBytes(32).toString("hex");
    user.set("resetToken", crypto.createHash("sha256").update(token).digest("hex"));
    user.set("resetTokenExpiry", new Date(Date.now() + 60 * 60 * 1000));
    await user.save();
    // In production, email the link. We log it server-side for development.
    console.info(`[auth] Password reset link: ${process.env.NEXT_PUBLIC_APP_URL}/reset-password?token=${token}`);
  }

  // Always return success to prevent account enumeration
  return NextResponse.json({ ok: true, message: "If that email exists, a reset link has been sent." });
});
