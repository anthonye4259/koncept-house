"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Header } from "@/components/header"
import { BottomNav } from "@/components/bottom-nav"
import { Card } from "@/components/ui/card"
import { Building2, MessageSquare, Loader2 } from "lucide-react"
import Link from "next/link"
import { useAuth } from "@/contexts/auth-context"

// Building chat data for Koncept House
const BUILDING_CHATS = [
  {
    id: "capitol-view",
    name: "Capitol View",
    fullName: "Koncept House Capitol View",
    lastMessage: "Reminder: Pool maintenance scheduled for tomorrow",
    timestamp: "2h ago",
    unread: 2,
  },
  {
    id: "castleberry-hill",
    name: "Castleberry Hill",
    fullName: "Koncept House Castleberry Hill",
    lastMessage: "Parking lot resurfacing is complete!",
    timestamp: "1d ago",
    unread: 0,
  },
]

export default function ChatPage() {
  const router = useRouter()
  const { user, tenant, loading } = useAuth()
  const [chats, setChats] = useState(BUILDING_CHATS)

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login")
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  // Filter to show only tenant's building, or all in demo mode
  const filteredChats = tenant?.buildingId
    ? chats.filter(c => c.id === tenant.buildingId)
    : chats

  return (
    <div className="min-h-screen bg-background pb-20">
      <Header title="MESSAGES" />

      <main className="max-w-2xl mx-auto p-4 space-y-4 mt-6">
        <p className="text-sm text-muted-foreground px-2">
          Messages from your property manager
        </p>

        <div className="space-y-3">
          {filteredChats.map((chat) => (
            <Link key={chat.id} href={`/chat/${chat.id}`}>
              <Card className="bg-card border-border p-4 rounded-2xl hover:bg-accent transition-colors cursor-pointer">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Building2 className="w-6 h-6 text-primary" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-semibold text-base">{chat.name}</h3>
                      <span className="text-xs text-muted-foreground">{chat.timestamp}</span>
                    </div>
                    <p className="text-sm text-muted-foreground truncate">{chat.lastMessage}</p>
                  </div>

                  {chat.unread > 0 && (
                    <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                      <span className="text-xs text-primary-foreground font-medium">{chat.unread}</span>
                    </div>
                  )}
                </div>
              </Card>
            </Link>
          ))}
        </div>

        {filteredChats.length === 0 && (
          <Card className="bg-card border-border p-8 rounded-2xl text-center">
            <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-sm text-muted-foreground">No messages yet</p>
          </Card>
        )}
      </main>

      <BottomNav />
    </div>
  )
}
