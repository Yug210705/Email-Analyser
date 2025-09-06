export interface RawEmail {
  sender: string
  subject: string
  body: string
}

export interface ProcessedEmail {
  sender: string
  subject: string
  body: string
  sentiment: "Positive" | "Negative" | "Neutral"
  priority: "Urgent" | "Not urgent"
  key_info: {
    phone_numbers: string[]
    alternate_emails: string[]
    customer_request: string
  }
  ai_reply: string
}
