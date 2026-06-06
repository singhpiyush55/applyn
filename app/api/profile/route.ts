import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession();

  if (!session?.user?.email) {
    return NextResponse.json({ error: "Not logged in" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email as string },
    include: { profile: true },
  });

  return NextResponse.json({ profile: user?.profile || null });
}

export async function POST(request: Request) {
  const session = await getServerSession();

  if (!session?.user?.email) {
    return NextResponse.json({ error: "Not logged in" }, { status: 401 });
  }

  const body = await request.json();

  const user = await prisma.user.findUnique({
    where: { email: session.user.email as string },
  });

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const profile = await prisma.profile.upsert({
    where: { userId: user.id },
    update: {
      fullName: body.fullName,
      phone: body.phone,
      linkedinUrl: body.linkedinUrl,
      resumeDriveLink: body.resumeDriveLink,
      ugCollege: body.ugCollege,
      ugCourse: body.ugCourse,
      pgCollege: body.pgCollege,
      pgCourse: body.pgCourse,
      skills: body.skills,
      experience: body.experience,
      projects: body.projects,
      extraInfo: body.extraInfo,
    },
    create: {
      userId: user.id,
      fullName: body.fullName,
      phone: body.phone,
      linkedinUrl: body.linkedinUrl,
      resumeDriveLink: body.resumeDriveLink,
      ugCollege: body.ugCollege,
      ugCourse: body.ugCourse,
      pgCollege: body.pgCollege,
      pgCourse: body.pgCourse,
      skills: body.skills,
      experience: body.experience,
      projects: body.projects,
      extraInfo: body.extraInfo,
    },
  });

  return NextResponse.json({ profile });
}
