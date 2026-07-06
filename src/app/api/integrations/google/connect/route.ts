import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { withErrorHandling } from "@/lib/api-helpers";
import { getAuthUrl } from "@/lib/integrations/google";

/** GET /api/integrations/google/connect — redirect to Google consent screen */
export const GET = withErrorHandling(async () => {
  const session = await requireSession();
  const url = getAuthUrl(session.user.id);
  return NextResponse.redirect(url);
});
