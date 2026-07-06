import { NextResponse, type NextRequest } from "next/server";
import { google } from "googleapis";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { withErrorHandling } from "@/lib/api-helpers";
import { getOAuthClient } from "@/lib/integrations/google";

/** GET /api/integrations/google/callback — OAuth redirect URI */
export const GET = withErrorHandling(async (req: NextRequest) => {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const userId = searchParams.get("state"); // we passed the user id as state
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  if (!code || !userId) {
    return NextResponse.redirect(`${appUrl}/settings?gmail=error`);
  }

  const client = getOAuthClient();
  const { tokens } = await client.getToken(code);
  client.setCredentials(tokens);

  // Fetch the connected account's email
  const oauth2 = google.oauth2({ version: "v2", auth: client });
  const me = await oauth2.userinfo.get();

  await connectDB();
  await User.findByIdAndUpdate(userId, {
    $set: {
      "integrations.gmail.connected": true,
      "integrations.gmail.email": me.data.email,
      "integrations.gmail.accessToken": tokens.access_token,
      "integrations.gmail.refreshToken": tokens.refresh_token,
      "integrations.gmail.expiryDate": tokens.expiry_date,
    },
  });

  return NextResponse.redirect(`${appUrl}/settings?gmail=connected`);
});
