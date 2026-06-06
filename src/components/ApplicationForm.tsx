"use client";

import { useState } from "react";
import { Send, Loader2 } from "lucide-react";

type Status = "idle" | "loading" | "success" | "error";

export default function ApplicationForm() {
  const [jobDescription, setJobDescription] = useState("");
  const [recruiterEmail, setRecruiterEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [result, setResult] = useState<{ subject: string; body: string } | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit() {
    if (!jobDescription.trim() || !recruiterEmail.trim()) {
      setErrorMessage("Please fill in both fields.");
      return;
    }

    setStatus("loading");
    setErrorMessage("");
    setResult(null);

    try {
      const response = await fetch("/api/send-application", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobDescription, recruiterEmail }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong");
      }

      setResult({ subject: data.subject, body: data.body });
      setStatus("success");
    } catch (err: any) {
      setErrorMessage(err.message);
      setStatus("error");
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Recruiter's Email</label>
        <input
          type="email"
          value={recruiterEmail}
          onChange={(e) => setRecruiterEmail(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Job Description</label>
        <textarea
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm h-40 resize-y focus:outline-none focus:ring-2 focus:ring-gray-400"
        />
      </div>

      {errorMessage && <p className="text-red-500 text-sm">{errorMessage}</p>}

      <button
        onClick={handleSubmit}
        className="w-full bg-gray-900 text-white py-2.5 rounded-lg font-medium flex items-center justify-center gap-2 hover:bg-gray-700 disabled:opacity-50 transition-colors"
      >
        {status === "loading" ? (
          <>
            <Loader2 className="animate-spin" size={16} /> Sending...
          </>
        ) : (
          <>
            <Send size={16} /> Send Application
          </>
        )}
      </button>

      {status === "success" && result && (
        <div className="border border-green-200 bg-green-50 rounded-lg p-4 space-y-3">
          <div className="font-semibold">Preview</div>
          <div className="text-sm">
            <div className="font-medium">Subject</div>
            <div className="whitespace-pre-wrap">{result.subject}</div>
          </div>
          <div className="text-sm">
            <div className="font-medium">Body</div>
            <div className="whitespace-pre-wrap">{result.body}</div>
          </div>
        </div>
      )}
    </div>
  );
}
