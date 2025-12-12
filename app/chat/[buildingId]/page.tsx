"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { ArrowLeft, Send } from "lucide-react"
import { BottomNav } from "@/components/bottom-nav"

export default function BuildingChatPage() {
  const router = useRouter()
  const params = useParams()
  const buildingId = params.buildingId as string
  const [message, setMessage] = useState("")
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Mock messages data
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: "Property Manager",
      text: "Welcome to Building A! Feel free to reach out if you have any questions.",
      timestamp: "10:30 AM",
      isOwner: true,
    },
    {
      id: 2,
      sender: "You",
      text: "Thank you! When is the next community event?",
      timestamp: "10:35 AM",
      isOwner: false,
    },
    {
      id: 3,
      sender: "Property Manager",
      text: "We have a community BBQ scheduled for next Saturday at 2 PM. Check the Events calendar for more details!",
      timestamp: "10:37 AM",
      isOwner: true,
    },
    {
      id: 4,
      sender: "Property Manager",
      text: "Reminder: Pool maintenance is scheduled for tomorrow from 9 AM to 12 PM. The pool will be closed during this time.",
      timestamp: "2h ago",
      isOwner: true,
    },
  ])

  const buildingName = buildingId
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault()
    if (!message.trim()) return

    const newMessage = {
      id: messages.length + 1,
      sender: "You",
      text: message,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      isOwner: false,
    }

    setMessages([...messages, newMessage])
    setMessage("")
  }

  return (
    <div className="min-h-screen bg-background pb-20 flex flex-col">
      {/* Header */}
      <div className="bg-accent border-b border-border p-4 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="font-semibold text-lg">{buildingName}</h1>
            <p className="text-xs text-muted-foreground">Property Manager Chat</p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <main className="flex-1 max-w-2xl mx-auto w-full p-4 space-y-4 overflow-y-auto">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.isOwner ? "justify-start" : "justify-end"}`}>
            <div className={`max-w-[75%] ${msg.isOwner ? "" : "items-end"}`}>
              <Card
                className={`p-3 rounded-2xl border-0 ${msg.isOwner ? "bg-card" : "bg-primary text-primary-foreground"}`}
              >
                {msg.isOwner && <p className="text-xs font-medium mb-1 text-primary">{msg.sender}</p>}
                <p className="text-sm">{msg.text}</p>
              </Card>
              <p className="text-xs text-muted-foreground mt-1 px-2">{msg.timestamp}</p>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </main>

      {/* Input */}
      <div className="border-t border-border bg-background p-4 sticky bottom-16">
        <form onSubmit={handleSend} className="max-w-2xl mx-auto flex gap-2">
          <Input
            type="text"
            placeholder="Type a message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="flex-1 h-12 bg-card border-border rounded-xl"
          />
          <Button
            type="submit"
            size="icon"
            className="h-12 w-12 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            <Send className="w-5 h-5" />
          </Button>
        </form>
      </div>

      <BottomNav />
    </div>
  )
}
