"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, Mail, MailOpen, AlertTriangle } from "lucide-react"
import type { ProcessedEmail, RawEmail } from "@/types/email"
import { EmailDashboard } from "@/components/email-dashboard"

export default function EmailAssistant() {
  const [emailInput, setEmailInput] = useState("")
  const [processedEmails, setProcessedEmails] = useState<ProcessedEmail[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState("")

  const sampleEmails = `[
  {
    "sender": "sarah.johnson@techcorp.com",
    "subject": "Login Issues - Urgent Support Needed",
    "body": "Hi Support Team, I've been unable to access my account since this morning. I've tried resetting my password multiple times but keep getting an error message. This is blocking my work as I need to access client files urgently. My phone number is 555-0123 if you need to call me directly. Please help ASAP!"
  },
  {
    "sender": "mike.chen@startup.io",
    "subject": "Product Demo Request",
    "body": "Hello, I'm interested in scheduling a demo of your enterprise solution. We're a growing startup with about 50 employees and looking to streamline our workflow. Could you send me information about pricing and available features? You can also reach me at mike.chen.alt@gmail.com if needed."
  },
  {
    "sender": "operations@retailchain.com",
    "subject": "CRITICAL: Payment Processing Down",
    "body": "Our entire payment processing system has been down for the past 2 hours. This is affecting all our retail locations and we're losing significant revenue. We need immediate assistance! Contact our emergency line at 1-800-555-9999 or reach out to emergency@retailchain.com. This is extremely urgent!"
  }
]`

  const handleAnalyzeEmails = async () => {
    if (!emailInput.trim()) {
      setError("Please enter email data to analyze")
      return
    }

    setIsProcessing(true)
    setError("")

    try {
      let emails: RawEmail[]

      try {
        emails = JSON.parse(emailInput)
        if (!Array.isArray(emails)) {
          throw new Error("Input must be an array of emails")
        }
      } catch (parseError) {
        // If not valid JSON, treat as plain text
        emails = [
          {
            sender: "customer@example.com",
            subject: "Support Request",
            body: emailInput.trim(),
          },
        ]
      }

      const response = await fetch("/api/analyze-emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ emails }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || `Server error: ${response.status}`)
      }

      const data = await response.json()

      if (!data.processedEmails || !Array.isArray(data.processedEmails)) {
        throw new Error("Invalid response format from server")
      }

      setProcessedEmails(data.processedEmails)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Unknown error occurred"
      setError(`Analysis failed: ${errorMessage}`)
      console.error("Email analysis error:", err)
    } finally {
      setIsProcessing(false)
    }
  }

  const handleEditReply = (index: number, newReply: string) => {
    setProcessedEmails((prev) => prev.map((email, i) => (i === index ? { ...email, ai_reply: newReply } : email)))
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="text-center space-y-4 py-8">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="p-3 bg-blue-600 rounded-lg">
              <MailOpen className="h-8 w-8 text-white" />
            </div>
            <div className="text-left">
              <h1 className="text-4xl font-bold text-gray-900">Email Assistant</h1>
              <p className="text-lg text-blue-600 font-medium">AI-Powered Support Analytics</p>
            </div>
          </div>
          <p className="text-gray-600 max-w-3xl mx-auto text-lg leading-relaxed">
            Automatically analyze support emails to extract sentiment, priority levels, and key information. Generate
            professional draft responses to streamline your customer support workflow.
          </p>
        </div>

        <Card className="shadow-sm border-0 bg-white">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-xl">
              <Mail className="h-5 w-5 text-blue-600" />
              Email Input
            </CardTitle>
            <CardDescription className="text-base">
              Paste your emails as a JSON array or enter plain text. Use the sample data to see how it works.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <label htmlFor="email-input" className="text-sm font-medium text-gray-700">
                Email Data
              </label>
              <Textarea
                id="email-input"
                placeholder="Paste your email data here..."
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                className="min-h-40 font-mono text-sm resize-none border-gray-200 focus:border-blue-500 focus:ring-blue-500"
              />
            </div>

            <div className="flex gap-3 flex-wrap">
              <Button
                onClick={handleAnalyzeEmails}
                disabled={isProcessing || !emailInput.trim()}
                className="bg-blue-600 hover:bg-blue-700 px-6 py-2 h-auto"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Analyzing Emails...
                  </>
                ) : (
                  <>
                    <MailOpen className="h-4 w-4 mr-2" />
                    Analyze Emails
                  </>
                )}
              </Button>

              <Button
                variant="outline"
                onClick={() => setEmailInput(sampleEmails)}
                className="px-6 py-2 h-auto border-gray-300 hover:bg-gray-50"
              >
                Load Sample Data
              </Button>

              {emailInput && (
                <Button
                  variant="ghost"
                  onClick={() => setEmailInput("")}
                  className="px-4 py-2 h-auto text-gray-500 hover:text-gray-700"
                >
                  Clear
                </Button>
              )}
            </div>

            {error && (
              <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
                <AlertTriangle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-red-800 font-medium">Analysis Error</p>
                  <p className="text-red-700 text-sm mt-1">{error}</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Results Section */}
        <EmailDashboard emails={processedEmails} onEditReply={handleEditReply} />
      </div>
    </div>
  )
}
