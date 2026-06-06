"use client";

import { useState, useEffect } from "react";
import { Loader2, Save } from "lucide-react";

export default function ProfileForm() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    linkedinUrl: "",
    resumeDriveLink: "",
    ugCollege: "",
    ugCourse: "",
    pgCollege: "",
    pgCourse: "",
    skills: "",
    experience: "",
    projects: "",
    extraInfo: "",
  });

  useEffect(() => {
    fetch("/api/profile")
      .then((res) => res.json())
      .then((data) => {
        if (data.profile) {
          setForm({
            fullName: data.profile.fullName || "",
            phone: data.profile.phone || "",
            linkedinUrl: data.profile.linkedinUrl || "",
            resumeDriveLink: data.profile.resumeDriveLink || "",
            ugCollege: data.profile.ugCollege || "",
            ugCourse: data.profile.ugCourse || "",
            pgCollege: data.profile.pgCollege || "",
            pgCourse: data.profile.pgCourse || "",
            skills: data.profile.skills || "",
            experience: data.profile.experience || "",
            projects: data.profile.projects || "",
            extraInfo: data.profile.extraInfo || "",
          });
        }
        setLoading(false);
      });
  }, []);

  function updateField(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSave() {
    setSaving(true);
    setSaved(false);

    await fetch("/api/profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  if (loading) {
    return <p className="text-gray-400 text-sm">Loading profile...</p>;
  }

  function Field({
    label,
    field,
    placeholder,
    textarea = false,
  }: {
    label: string;
    field: keyof typeof form;
    placeholder?: string;
    textarea?: boolean;
  }) {
    return (
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
        {textarea ? (
          <textarea
            value={form[field]}
            onChange={(e) => updateField(field as string, e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400"
            placeholder={placeholder}
          />
        ) : (
          <input
            value={form[field]}
            onChange={(e) => updateField(field as string, e.target.value)}
            placeholder={placeholder}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400"
          />
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <Field label="Full Name *" field="fullName" placeholder="Piyush Kumar Singh" />
      <Field label="Phone" field="phone" placeholder="+91 98765 43210" />
      <Field label="LinkedIn URL" field="linkedinUrl" placeholder="https://linkedin.com/in/yourprofile" />
      <Field
        label="Resume / Portfolio Drive Link *"
        field="resumeDriveLink"
        placeholder="https://drive.google.com/drive/folders/..."
      />

      <div className="grid grid-cols-2 gap-4">
        <Field label="UG College" field="ugCollege" placeholder="Banaras Hindu University" />
        <Field label="UG Course" field="ugCourse" placeholder="MCA" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Field label="PG College (if any)" field="pgCollege" placeholder="Leave blank if not applicable" />
        <Field label="PG Course (if any)" field="pgCourse" />
      </div>

      <Field
        label="Skills *"
        field="skills"
        placeholder="Node.js, Express.js, PostgreSQL, React, JWT, REST APIs"
      />
      <Field
        label="Work Experience *"
        field="experience"
        textarea
        placeholder="Describe your work experience. Be detailed — this is sent to the LLM to tailor your email."
      />
      <Field
        label="Projects"
        field="projects"
        textarea
        placeholder="Describe key projects with technologies used and outcomes."
      />
      <Field
        label="Anything else? (certifications, achievements, etc.)"
        field="extraInfo"
        textarea
      />

      <button
        onClick={handleSave}
        disabled={saving}
        className="w-full bg-gray-900 text-white py-2.5 rounded-lg font-medium flex items-center justify-center gap-2 hover:bg-gray-700 disabled:opacity-50 transition-colors"
      >
        {saving ? (
          <>
            <Loader2 className="animate-spin" size={16} /> Saving...
          </>
        ) : saved ? (
          <>
            <Save size={16} /> Saved
          </>
        ) : (
          <>
            <Save size={16} /> Save
          </>
        )}
      </button>
    </div>
  );
}
