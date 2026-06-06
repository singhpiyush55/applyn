import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import ProfileForm from "@/components/ProfileForm";

export default async function ProfilePage() {
  const session = await getServerSession();

  if (!session) {
    redirect("/");
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <h2 className="text-2xl font-semibold text-gray-900 mb-1">Your Profile</h2>
      <p className="text-gray-400 text-sm mb-8">
        This info is used to write your application emails. Fill it out once, reuse forever.
      </p>
      <ProfileForm />
    </div>
  );
}
