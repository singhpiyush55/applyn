import axios from "axios";

type EmailDraft = {
  subject: string;
  body: string;
};

export async function generateApplicationEmail(
  jobDescription: string,
  userProfileText: string
): Promise<EmailDraft> {
  const provider = process.env.ACTIVE_LLM_PROVIDER || "openrouter";

  if (provider === "openrouter") {
    return callOpenRouter(jobDescription, userProfileText);
  } else if (provider === "groq") {
    return callGroq(jobDescription, userProfileText);
  } else if (provider === "gemini") {
    return callGemini(jobDescription, userProfileText);
  } else {
    throw new Error(`Unknown LLM provider: ${provider}`);
  }
}

function buildPrompt(jobDescription: string, userProfileText: string): string {
  return `
You are a professional job application email writer.

I will give you a job description and my background details.
Write a concise, professional job application email.

Rules:
- Subject line should be clear and mention the role
- Email body should be 3-4 short paragraphs max
- Highlight only the skills and experience that are relevant to the job
- Tone: professional but not robotic
- Do NOT add any placeholder text like [Your Name] — use the actual name from my details
- End with a polite call to action

Return your answer in this exact JSON format, nothing else:
{
  "subject": "the email subject line here",
  "body": "the full email body here"
}

--- JOB DESCRIPTION ---
${jobDescription}

--- MY DETAILS ---
${userProfileText}
`.trim();
}

function parseResponse(responseText: string): EmailDraft {
  const cleaned = responseText
    .replace(/```json/g, "")
    .replace(/```/g, "")
    .trim();

  const parsed = JSON.parse(cleaned);

  if (!parsed.subject || !parsed.body) {
    throw new Error("LLM response missing subject or body");
  }

  return { subject: parsed.subject, body: parsed.body };
}

async function callOpenRouter(
  jobDescription: string,
  userProfileText: string
): Promise<EmailDraft> {
  const prompt = buildPrompt(jobDescription, userProfileText);

  const response = await axios.post(
    "https://openrouter.ai/api/v1/chat/completions",
    {
      model: "mistralai/mistral-7b-instruct:free",
      messages: [{ role: "user", content: prompt }],
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
      },
    }
  );

  const text = response.data.choices[0].message.content;
  return parseResponse(text);
}

async function callGroq(
  jobDescription: string,
  userProfileText: string
): Promise<EmailDraft> {
  const prompt = buildPrompt(jobDescription, userProfileText);

  const response = await axios.post(
    "https://api.groq.com/openai/v1/chat/completions",
    {
      model: "llama3-8b-8192",
      messages: [{ role: "user", content: prompt }],
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        "Content-Type": "application/json",
      },
    }
  );

  const text = response.data.choices[0].message.content;
  return parseResponse(text);
}

async function callGemini(
  jobDescription: string,
  userProfileText: string
): Promise<EmailDraft> {
  const prompt = buildPrompt(jobDescription, userProfileText);

  const response = await axios.post(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.GOOGLE_GEMINI_API_KEY}`,
    {
      contents: [{ parts: [{ text: prompt }] }],
    }
  );

  const text = response.data.candidates[0].content.parts[0].text;
  return parseResponse(text);
}
