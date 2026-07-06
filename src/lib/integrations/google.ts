import { google } from "googleapis";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";

const SCOPES = [
  "https://www.googleapis.com/auth/gmail.send",
  "https://www.googleapis.com/auth/gmail.readonly",
  "https://www.googleapis.com/auth/calendar.events",
  "https://www.googleapis.com/auth/userinfo.email",
];

export function getOAuthClient() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  if (!clientId || !clientSecret) {
    throw new Error("Google OAuth is not configured (GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET)");
  }
  return new google.auth.OAuth2(clientId, clientSecret, `${appUrl}/api/integrations/google/callback`);
}

export function getAuthUrl(state: string): string {
  return getOAuthClient().generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: SCOPES,
    state,
  });
}

/** Returns an authorized OAuth2 client for a user, refreshing tokens as needed. */
export async function getAuthorizedClient(userId: string) {
  await connectDB();
  const user = await User.findById(userId).select(
    "+integrations.gmail.accessToken +integrations.gmail.refreshToken integrations.gmail.expiryDate integrations.gmail.connected"
  );
  const gmail = user?.integrations?.gmail;
  if (!user || !gmail?.connected || !gmail.refreshToken) {
    throw new Error("Gmail is not connected for this user");
  }
  const client = getOAuthClient();
  client.setCredentials({
    access_token: gmail.accessToken,
    refresh_token: gmail.refreshToken,
    expiry_date: gmail.expiryDate,
  });
  client.on("tokens", async (tokens) => {
    // Persist refreshed tokens
    await User.findByIdAndUpdate(userId, {
      $set: {
        "integrations.gmail.accessToken": tokens.access_token,
        ...(tokens.expiry_date ? { "integrations.gmail.expiryDate": tokens.expiry_date } : {}),
      },
    });
  });
  return client;
}

function encodeMessage(to: string, from: string, subject: string, body: string, threadId?: string): string {
  const lines = [
    `To: ${to}`,
    `From: ${from}`,
    `Subject: ${subject}`,
    "MIME-Version: 1.0",
    'Content-Type: text/plain; charset="UTF-8"',
    "",
    body,
  ];
  void threadId;
  return Buffer.from(lines.join("\r\n")).toString("base64url");
}

export async function sendEmail(
  userId: string,
  opts: { to: string; subject: string; body: string; threadId?: string }
): Promise<{ messageId: string; threadId: string }> {
  const auth = await getAuthorizedClient(userId);
  const gmail = google.gmail({ version: "v1", auth });
  const profile = await gmail.users.getProfile({ userId: "me" });
  const from = profile.data.emailAddress!;
  const res = await gmail.users.messages.send({
    userId: "me",
    requestBody: {
      raw: encodeMessage(opts.to, from, opts.subject, opts.body),
      ...(opts.threadId ? { threadId: opts.threadId } : {}),
    },
  });
  return { messageId: res.data.id!, threadId: res.data.threadId! };
}

export interface InboxThread {
  threadId: string;
  snippet: string;
  from: string;
  subject: string;
  date: string;
  unread: boolean;
}

/** Lists recent inbox threads (used to detect replies to outreach). */
export async function listInbox(userId: string, maxResults = 20): Promise<InboxThread[]> {
  const auth = await getAuthorizedClient(userId);
  const gmail = google.gmail({ version: "v1", auth });
  const list = await gmail.users.messages.list({ userId: "me", labelIds: ["INBOX"], maxResults });
  const messages = list.data.messages ?? [];
  const threads: InboxThread[] = [];
  for (const m of messages) {
    const msg = await gmail.users.messages.get({
      userId: "me",
      id: m.id!,
      format: "metadata",
      metadataHeaders: ["From", "Subject", "Date"],
    });
    const headers = msg.data.payload?.headers ?? [];
    const h = (name: string) => headers.find((x) => x.name?.toLowerCase() === name.toLowerCase())?.value ?? "";
    threads.push({
      threadId: msg.data.threadId!,
      snippet: msg.data.snippet ?? "",
      from: h("From"),
      subject: h("Subject"),
      date: h("Date"),
      unread: (msg.data.labelIds ?? []).includes("UNREAD"),
    });
  }
  return threads;
}

/** Creates a calendar event (meeting booked with a prospect). */
export async function createMeeting(
  userId: string,
  opts: { summary: string; description?: string; start: Date; durationMinutes?: number; attendeeEmail?: string }
): Promise<{ eventId: string; htmlLink: string }> {
  const auth = await getAuthorizedClient(userId);
  const calendar = google.calendar({ version: "v3", auth });
  const end = new Date(opts.start.getTime() + (opts.durationMinutes ?? 30) * 60_000);
  const res = await calendar.events.insert({
    calendarId: "primary",
    requestBody: {
      summary: opts.summary,
      description: opts.description,
      start: { dateTime: opts.start.toISOString() },
      end: { dateTime: end.toISOString() },
      ...(opts.attendeeEmail ? { attendees: [{ email: opts.attendeeEmail }] } : {}),
    },
  });
  return { eventId: res.data.id!, htmlLink: res.data.htmlLink! };
}
