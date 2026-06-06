import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import ApplicationForm from "@/components/ApplicationForm";

export default async function DashboardPage() {
  const session = await getServerSession();

  if (!session) {
    redirect("/");
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <h2 className="text-2xl font-semibold text-gray-900 mb-1">Send Application</h2>
      <p className="text-gray-400 text-sm mb-8">Paste the job description and recruiter's email. We'll do the rest.</p>

      <ApplicationForm />
    </div>
  );
}
