import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateApplicationEmail } from "@/lib/llm";
import { sendEmail } from "@/lib/gmail";

export async function POST(request: Request) {
  const session = await getServerSession();

  if (!session?.user?.email) {
    return NextResponse.json({ error: "Not logged in" }, { status: 401 });
  }

  const { jobDescription, recruiterEmail } = await request.json();

  if (!jobDescription || !recruiterEmail) {
    return NextResponse.json(
      { error: "Job description and recruiter email are required" },
      { status: 400 }
    );
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email as string },
    include: {
      profile: true,
      accounts: {
        where: { provider: "google" },
      },
    },
  });

  if (!user?.profile) {
    return NextResponse.json(
      { error: "Please complete your profile first" },
      { status: 400 }
    );
  }

  const googleAccount = user.accounts[0];
  if (!googleAccount?.access_token) {
    return NextResponse.json(
      { error: "Google account not connected properly. Please log out and log in again." },
      { status: 400 }
    );
  }

  const userProfileText = buildProfileText(user.profile);

  const { subject, body } = await generateApplicationEmail(
    jobDescription,
    userProfileText
  );

  await sendEmail({
    accessToken: googleAccount.access_token,
    to: recruiterEmail,
    subject,
    body,
    resumeLink: user.profile.resumeDriveLink,
  });

  return NextResponse.json({ success: true, subject, body });
}

function buildProfileText(profile: any): string {
  return `
Name: ${profile.fullName}
Phone: ${profile.phone || "Not provided"}
LinkedIn: ${profile.linkedinUrl || "Not provided"}
Undergraduate: ${profile.ugCourse} at ${profile.ugCollege}
Postgraduate: ${profile.pgCourse ? `${profile.pgCourse} at ${profile.pgCollege}` : "Not applicable"}
Skills: ${profile.skills}
Experience: ${profile.experience}
Projects: ${profile.projects || "Not provided"}
Additional Info: ${profile.extraInfo || "None"}
`.trim();
}
