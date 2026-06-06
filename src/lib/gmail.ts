import { google } from "googleapis";

type SendEmailParams = {
  accessToken: string;
  to: string;
  subject: string;
  body: string;
  resumeLink: string;
};

export async function sendEmail(params: SendEmailParams): Promise<void> {
  const { accessToken, to, subject, body, resumeLink } = params;

  const auth = new google.auth.OAuth2();
  auth.setCredentials({ access_token: accessToken });

  const gmail = google.gmail({ version: "v1", auth });

  const fullBody = `${body}\n\n---\nResume / Portfolio: ${resumeLink}`;

  const emailLines = [
    `To: ${to}`,
    `Subject: ${subject}`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=utf-8",
    "",
    fullBody,
  ];

  const emailString = emailLines.join("\n");
  const encodedEmail = Buffer.from(emailString)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

  await gmail.users.messages.send({
    userId: "me",
    requestBody: {
      raw: encodedEmail,
    },
  });
}
