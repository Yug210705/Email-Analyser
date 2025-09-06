"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input, Textarea } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Search,
  Grid,
  List,
  Phone,
  Mail,
  AlertCircle,
  CheckCircle,
  Clock,
  Edit3,
  Save,
  X,
  Copy,
  Check,
  TrendingUp,
  MessageSquare,
} from "lucide-react"
import type { ProcessedEmail } from "@/types/email"

interface EmailDashboardProps {
  emails: ProcessedEmail[]
  onEditReply?: (index: number, newReply: string) => void
}

export function EmailDashboard({ emails, onEditReply }: EmailDashboardProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [sentimentFilter, setSentimentFilter] = useState("all")
  const [priorityFilter, setPriorityFilter] = useState("all")
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards")
  const [editingReply, setEditingReply] = useState<number | null>(null)
  const [editedReplies, setEditedReplies] = useState<{ [key: number]: string }>({})
  const [copiedReplies, setCopiedReplies] = useState<{ [key: number]: boolean }>({})

  const filteredEmails = emails.filter((email) => {
    const matchesSearch =
      email.sender.toLowerCase().includes(searchTerm.toLowerCase()) ||
      email.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
      email.body.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesSentiment = sentimentFilter === "all" || email.sentiment === sentimentFilter
    const matchesPriority = priorityFilter === "all" || email.priority === priorityFilter

    return matchesSearch && matchesSentiment && matchesPriority
  })

  const stats = {
    total: emails.length,
    urgent: emails.filter((e) => e.priority === "Urgent").length,
    positive: emails.filter((e) => e.sentiment === "Positive").length,
    negative: emails.filter((e) => e.sentiment === "Negative").length,
    neutral: emails.filter((e) => e.sentiment === "Neutral").length,
  }

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case "Positive":
        return "bg-green-100 text-green-800"
      case "Negative":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getPriorityColor = (priority: string) => {
    return priority === "Urgent" ? "bg-orange-100 text-orange-800" : "bg-blue-100 text-blue-800"
  }

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment) {
      case "Positive":
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case "Negative":
        return <AlertCircle className="h-4 w-4 text-red-600" />
      default:
        return <Clock className="h-4 w-4 text-gray-600" />
    }
  }

  const handleEditReply = (index: number, currentReply: string) => {
    setEditingReply(index)
    setEditedReplies((prev) => ({
      ...prev,
      [index]: prev[index] || currentReply,
    }))
  }

  const handleSaveReply = (index: number) => {
    const newReply = editedReplies[index]
    if (newReply && onEditReply) {
      onEditReply(index, newReply)
    }
    setEditingReply(null)
  }

  const handleCancelEdit = () => {
    setEditingReply(null)
  }

  const handleCopyReply = async (reply: string, index: number) => {
    try {
      await navigator.clipboard.writeText(reply)
      setCopiedReplies((prev) => ({ ...prev, [index]: true }))
      setTimeout(() => {
        setCopiedReplies((prev) => ({ ...prev, [index]: false }))
      }, 2000)
    } catch (err) {
      console.error("Failed to copy reply:", err)
    }
  }

  const getCurrentReply = (index: number, originalReply: string) => {
    return editedReplies[index] || originalReply
  }

  if (emails.length === 0) {
    return null
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card className="border-0 shadow-sm bg-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                <p className="text-sm text-gray-600 font-medium">Total Emails</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <MessageSquare className="h-5 w-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-orange-600">{stats.urgent}</p>
                <p className="text-sm text-gray-600 font-medium">Urgent</p>
              </div>
              <div className="p-3 bg-orange-100 rounded-lg">
                <AlertCircle className="h-5 w-5 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-green-600">{stats.positive}</p>
                <p className="text-sm text-gray-600 font-medium">Positive</p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <TrendingUp className="h-5 w-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-red-600">{stats.negative}</p>
                <p className="text-sm text-gray-600 font-medium">Negative</p>
              </div>
              <div className="p-3 bg-red-100 rounded-lg">
                <AlertCircle className="h-5 w-5 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-gray-600">{stats.neutral}</p>
                <p className="text-sm text-gray-600 font-medium">Neutral</p>
              </div>
              <div className="p-3 bg-gray-100 rounded-lg">
                <Clock className="h-5 w-5 text-gray-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-0 shadow-sm bg-white">
        <CardHeader className="pb-4">
          <CardTitle className="text-xl">Email Management Dashboard</CardTitle>
          <CardDescription className="text-base">
            Review processed emails and manage AI-generated responses
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col lg:flex-row gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search by sender, subject, or content..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 h-10 border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <Select value={sentimentFilter} onValueChange={setSentimentFilter}>
                <SelectTrigger className="w-40 h-10 border-gray-200">
                  <SelectValue placeholder="Sentiment" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sentiments</SelectItem>
                  <SelectItem value="Positive">Positive</SelectItem>
                  <SelectItem value="Negative">Negative</SelectItem>
                  <SelectItem value="Neutral">Neutral</SelectItem>
                </SelectContent>
              </Select>

              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger className="w-40 h-10 border-gray-200">
                  <SelectValue placeholder="Priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priorities</SelectItem>
                  <SelectItem value="Urgent">Urgent</SelectItem>
                  <SelectItem value="Not urgent">Not Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-600">
              Showing <span className="font-medium">{filteredEmails.length}</span> of{" "}
              <span className="font-medium">{emails.length}</span> emails
            </p>

            <Tabs value={viewMode} onValueChange={(value) => setViewMode(value as "cards" | "table")}>
              <TabsList className="grid w-full grid-cols-2 h-9">
                <TabsTrigger value="cards" className="flex items-center gap-2">
                  <Grid className="h-4 w-4" />
                  Cards
                </TabsTrigger>
                <TabsTrigger value="table" className="flex items-center gap-2">
                  <List className="h-4 w-4" />
                  Table
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </CardContent>
      </Card>

      <Tabs value={viewMode} onValueChange={(value) => setViewMode(value as "cards" | "table")}>
        <TabsContent value="cards" className="space-y-4 mt-0">
          {filteredEmails.map((email, index) => (
            <Card key={index} className="border-0 shadow-sm bg-white hover:shadow-md transition-shadow">
              <CardHeader className="pb-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-lg truncate flex items-center gap-2">
                      {getSentimentIcon(email.sentiment)}
                      {email.subject}
                    </CardTitle>
                    <CardDescription className="truncate text-base">From: {email.sender}</CardDescription>
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    <Badge className={getSentimentColor(email.sentiment)}>{email.sentiment}</Badge>
                    <Badge className={getPriorityColor(email.priority)}>{email.priority}</Badge>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-6">
                <div>
                  <h4 className="font-semibold text-sm text-gray-800 mb-3">Original Message</h4>
                  <p className="text-sm text-gray-700 bg-gray-50 p-4 rounded-lg leading-relaxed">{email.body}</p>
                </div>

                <div>
                  <h4 className="font-semibold text-sm text-gray-800 mb-3">Extracted Information</h4>
                  <div className="bg-blue-50 p-4 rounded-lg space-y-3 border border-blue-100">
                    <p className="text-sm">
                      <span className="font-medium text-gray-800">Request:</span>{" "}
                      <span className="text-gray-700">{email.key_info.customer_request}</span>
                    </p>
                    {email.key_info.phone_numbers.length > 0 && (
                      <p className="text-sm flex items-center gap-2">
                        <Phone className="h-4 w-4 text-blue-600" />
                        <span className="font-medium text-gray-800">Phone:</span>
                        <span className="text-gray-700">{email.key_info.phone_numbers.join(", ")}</span>
                      </p>
                    )}
                    {email.key_info.alternate_emails.length > 0 && (
                      <p className="text-sm flex items-center gap-2">
                        <Mail className="h-4 w-4 text-blue-600" />
                        <span className="font-medium text-gray-800">Alt Emails:</span>
                        <span className="text-gray-700">{email.key_info.alternate_emails.join(", ")}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold text-sm text-gray-800 flex items-center gap-2">
                      <MessageSquare className="h-4 w-4 text-green-600" />
                      AI Draft Reply
                    </h4>
                    <div className="flex gap-2">
                      {editingReply === index ? (
                        <>
                          <Button
                            size="sm"
                            onClick={() => handleSaveReply(index)}
                            className="h-8 px-3 bg-green-600 hover:bg-green-700"
                          >
                            <Save className="h-3 w-3 mr-1" />
                            Save
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={handleCancelEdit}
                            className="h-8 px-3 border-gray-300 bg-transparent"
                          >
                            <X className="h-3 w-3 mr-1" />
                            Cancel
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEditReply(index, email.ai_reply)}
                            className="h-8 px-3 border-gray-300 hover:bg-gray-50"
                          >
                            <Edit3 className="h-3 w-3 mr-1" />
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleCopyReply(getCurrentReply(index, email.ai_reply), index)}
                            className="h-8 px-3 border-gray-300 hover:bg-gray-50"
                          >
                            {copiedReplies[index] ? (
                              <>
                                <Check className="h-3 w-3 mr-1 text-green-600" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3 mr-1" />
                                Copy
                              </>
                            )}
                          </Button>
                        </>
                      )}
                    </div>
                  </div>

                  {editingReply === index ? (
                    <div className="space-y-3">
                      <Textarea
                        value={editedReplies[index] || email.ai_reply}
                        onChange={(e) =>
                          setEditedReplies((prev) => ({
                            ...prev,
                            [index]: e.target.value,
                          }))
                        }
                        className="min-h-32 text-sm border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                        placeholder="Edit your reply..."
                      />
                      <p className="text-xs text-gray-500">
                        Customize the AI-generated reply to match your brand voice and specific requirements.
                      </p>
                    </div>
                  ) : (
                    <div className="bg-green-50 p-4 rounded-lg border border-green-100">
                      <p className="text-sm text-gray-800 leading-relaxed">{getCurrentReply(index, email.ai_reply)}</p>
                      {editedReplies[index] && editedReplies[index] !== email.ai_reply && (
                        <div className="mt-3 pt-3 border-t border-green-200">
                          <p className="text-xs text-green-700 font-medium flex items-center gap-1">
                            <Check className="h-3 w-3" />
                            Reply has been customized
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="table" className="mt-0">
          <Card className="border-0 shadow-sm bg-white">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="border-gray-200">
                    <TableHead className="font-semibold text-gray-800">Sender</TableHead>
                    <TableHead className="font-semibold text-gray-800">Subject</TableHead>
                    <TableHead className="font-semibold text-gray-800">Sentiment</TableHead>
                    <TableHead className="font-semibold text-gray-800">Priority</TableHead>
                    <TableHead className="font-semibold text-gray-800">Request</TableHead>
                    <TableHead className="font-semibold text-gray-800">Contact Info</TableHead>
                    <TableHead className="font-semibold text-gray-800">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredEmails.map((email, index) => (
                    <TableRow key={index} className="border-gray-100 hover:bg-gray-50">
                      <TableCell className="font-medium text-gray-900">{email.sender}</TableCell>
                      <TableCell className="max-w-xs truncate text-gray-700">{email.subject}</TableCell>
                      <TableCell>
                        <Badge className={getSentimentColor(email.sentiment)}>{email.sentiment}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={getPriorityColor(email.priority)}>{email.priority}</Badge>
                      </TableCell>
                      <TableCell className="max-w-sm truncate text-gray-700">
                        {email.key_info.customer_request}
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          {email.key_info.phone_numbers.map((phone, i) => (
                            <div key={i} className="text-xs flex items-center gap-1 text-gray-600">
                              <Phone className="h-3 w-3" />
                              {phone}
                            </div>
                          ))}
                          {email.key_info.alternate_emails.map((altEmail, i) => (
                            <div key={i} className="text-xs flex items-center gap-1 text-gray-600">
                              <Mail className="h-3 w-3" />
                              {altEmail}
                            </div>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEditReply(index, email.ai_reply)}
                            className="h-8 w-8 p-0 border-gray-300 hover:bg-gray-50"
                          >
                            <Edit3 className="h-3 w-3" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleCopyReply(getCurrentReply(index, email.ai_reply), index)}
                            className="h-8 w-8 p-0 border-gray-300 hover:bg-gray-50"
                          >
                            {copiedReplies[index] ? (
                              <Check className="h-3 w-3 text-green-600" />
                            ) : (
                              <Copy className="h-3 w-3" />
                            )}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {filteredEmails.length === 0 && (
        <Card className="border-0 shadow-sm bg-white">
          <CardContent className="p-12 text-center">
            <div className="flex flex-col items-center gap-4">
              <div className="p-4 bg-gray-100 rounded-full">
                <Search className="h-8 w-8 text-gray-400" />
              </div>
              <div>
                <p className="text-gray-900 font-medium text-lg">No emails found</p>
                <p className="text-gray-500 mt-1">Try adjusting your search criteria or filters</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
