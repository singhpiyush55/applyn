import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { SignInButton } from "@/components/SignInButton";

export default async function LandingPage() {
  const session = await getServerSession();

  if (session) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white px-4">
      <div className="max-w-md w-full text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-3">ApplyFast</h1>
        <p className="text-gray-500 text-lg mb-8">
          Paste a job description. We write the email. You get the interview.
        </p>

        <SignInButton />

        <p className="text-xs text-gray-400 mt-6">
          We only request permission to send emails. We never read your inbox.
        </p>
      </div>
    </div>
  );
}
