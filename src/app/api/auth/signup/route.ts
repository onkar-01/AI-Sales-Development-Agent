import { NextResponse, type NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { Workspace } from "@/models/Workspace";
import { signupSchema } from "@/lib/validations";
import { withErrorHandling } from "@/lib/api-helpers";

export const POST = withErrorHandling(async (req: NextRequest) => {
  const body = await req.json();
  const data = signupSchema.parse(body);

  await connectDB();

  const existing = await User.findOne({ email: data.email });
  if (existing) {
    return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });
  }

  const hashed = await bcrypt.hash(data.password, 12);
  const user = await User.create({
    name: data.name,
    email: data.email,
    password: hashed,
    company: data.company || undefined,
    role: data.role || undefined,
    subscriptionPlan: "free",
  });

  const workspace = await Workspace.create({
    name: data.company ? `${data.company} Workspace` : `${data.name}'s Workspace`,
    owner: user._id,
    members: [{ user: user._id, role: "owner" }],
  });
  user.workspace = workspace._id as typeof user.workspace;
  await user.save();

  return NextResponse.json({ ok: true, userId: String(user._id) }, { status: 201 });
});
