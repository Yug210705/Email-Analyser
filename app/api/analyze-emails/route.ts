import { generateObject } from "ai"
import { groq } from "@ai-sdk/groq"
import { z } from "zod"
import { type NextRequest, NextResponse } from "next/server"

const emailSchema = z.object({
  sender: z.string(),
  subject: z.string(),
  body: z.string(),
  sentiment: z.enum(["Positive", "Negative", "Neutral"]),
  priority: z.enum(["Urgent", "Not urgent"]),
  key_info: z.object({
    phone_numbers: z.array(z.string()),
    alternate_emails: z.array(z.string()),
    customer_request: z.string(),
  }),
  ai_reply: z.string(),
})

const emailsArraySchema = z.array(emailSchema)

export async function POST(request: NextRequest) {
  try {
    const { emails } = await request.json()

    if (!emails || !Array.isArray(emails) || emails.length === 0) {
      return NextResponse.json({ error: "Invalid input: Please provide a non-empty array of emails" }, { status: 400 })
    }

    for (const email of emails) {
      if (!email.sender || !email.subject || !email.body) {
        return NextResponse.json(
          { error: "Invalid email format: Each email must have sender, subject, and body" },
          { status: 400 },
        )
      }
    }

    const { object: processedEmails } = await generateObject({
      model: groq("moonshotai/kimi-k2-instruct"),
      schema: emailsArraySchema,
      prompt: `You are a professional customer support AI assistant. Analyze each email with these specific requirements:

ANALYSIS REQUIREMENTS:
1. Extract sender's email, subject, body (preserve original values exactly)
2. Sentiment Analysis: Classify as "Positive", "Negative", or "Neutral" based on:
   - Positive: Thank you messages, compliments, satisfied customers
   - Negative: Complaints, frustration, anger, dissatisfaction
   - Neutral: Questions, requests, factual inquiries
3. Priority Detection: Classify as "Urgent" or "Not urgent" based on:
   - Urgent indicators: "immediately", "asap", "urgent", "critical", "emergency", "cannot access", "down", "broken", "losing money", time-sensitive language
   - Consider business impact and customer tone
4. Key Information Extraction:
   - phone_numbers: Extract all phone numbers (format: XXX-XXX-XXXX or similar)
   - alternate_emails: Find any additional email addresses mentioned
   - customer_request: Concise 1-2 sentence summary of what they need
5. Professional Reply Generation:
   - Acknowledge their specific concern or request
   - Provide helpful next steps or solutions
   - Maintain professional, empathetic tone
   - Keep responses 2-4 sentences
   - Match urgency level in response timing language

Email data to process:
${JSON.stringify(emails, null, 2)}

Return as JSON array with exact schema structure.`,
    })

    if (!processedEmails || processedEmails.length !== emails.length) {
      throw new Error("AI processing returned invalid results")
    }

    return NextResponse.json({ processedEmails })
  } catch (error) {
    console.error("Email processing error:", error)

    if (error instanceof Error) {
      return NextResponse.json({ error: `Processing failed: ${error.message}` }, { status: 500 })
    }

    return NextResponse.json({ error: "An unexpected error occurred during email processing" }, { status: 500 })
  }
}
