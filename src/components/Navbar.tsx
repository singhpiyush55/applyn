"use client";

import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { useState } from "react";
import { User, LogOut, ChevronDown } from "lucide-react";

export default function Navbar() {
  const { data: session } = useSession();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  return (
    <nav className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between">
      <Link href="/dashboard" className="font-semibold text-gray-900 text-lg">
        ApplyFast
      </Link>

      <div className="relative">
        <button
          onClick={() => setDropdownOpen(!dropdownOpen)}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
        >
          {session?.user?.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={session.user.image} alt="avatar" className="w-8 h-8 rounded-full" />
          ) : (
            <User size={18} />
          )}
          <ChevronDown size={14} />
        </button>

        {dropdownOpen && (
          <div className="absolute right-0 mt-2 w-44 bg-white border border-gray-200 rounded-md shadow-md z-10">
            <div className="p-3 text-sm text-gray-700">{session?.user?.name}</div>
            <div className="border-t" />
            <button
              onClick={() => signOut({ callbackUrl: "/" })}
              className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
            >
              <LogOut size={14} /> Sign out
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
