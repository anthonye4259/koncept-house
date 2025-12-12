"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Header } from "@/components/header"
import { BottomNav } from "@/components/bottom-nav"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Check, Lock, Key, Wind, Droplet, Lightbulb, Wrench, Loader2 } from "lucide-react"
import { useAuth } from "@/contexts/auth-context"
import { getMaintenanceRequests, createMaintenanceRequest } from "@/lib/firestore"
import type { MaintenanceRequest } from "@/types"

export default function MaintenancePage() {
  const router = useRouter()
  const { user, tenant, loading: authLoading } = useAuth()
  const [requestSubmitted, setRequestSubmitted] = useState(false)
  const [request, setRequest] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<MaintenanceRequest['category']>('other')
  const [previousRequests, setPreviousRequests] = useState<MaintenanceRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const quickActions = [
    { label: "Locked Out", icon: Lock, text: "I am locked out of my unit and need assistance.", category: 'lockout' as const },
    { label: "Need a Key", icon: Key, text: "I need a replacement key for my unit.", category: 'key' as const },
    { label: "AC is Broke", icon: Wind, text: "The air conditioning in my unit is not working properly.", category: 'hvac' as const },
    { label: "Plumbing Issue", icon: Droplet, text: "I have a plumbing issue that needs attention.", category: 'plumbing' as const },
    { label: "Electrical Issue", icon: Lightbulb, text: "I have an electrical issue in my unit.", category: 'electrical' as const },
    { label: "Other Repair", icon: Wrench, text: "I need assistance with a repair in my unit.", category: 'other' as const },
  ]

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login")
      return
    }

    async function fetchRequests() {
      if (!tenant) {
        setLoading(false)
        return
      }

      try {
        const requests = await getMaintenanceRequests(tenant.id)
        setPreviousRequests(requests)
      } catch (error) {
        console.error("Error fetching maintenance requests:", error)
      } finally {
        setLoading(false)
      }
    }

    if (tenant) {
      fetchRequests()
    }
  }, [user, tenant, authLoading, router])

  const handleQuickAction = (text: string, category: MaintenanceRequest['category']) => {
    setRequest(text)
    setSelectedCategory(category)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!tenant || !request.trim()) return

    setSubmitting(true)

    try {
      await createMaintenanceRequest({
        tenantId: tenant.id,
        unitId: tenant.unitId,
        buildingId: tenant.buildingId,
        category: selectedCategory,
        title: quickActions.find(a => a.category === selectedCategory)?.label || 'Maintenance Request',
        description: request,
        status: 'pending',
        priority: selectedCategory === 'lockout' ? 'emergency' : 'medium',
      })

      setRequestSubmitted(true)

      // Refresh requests and reset form after delay
      setTimeout(async () => {
        setRequestSubmitted(false)
        setRequest("")
        setSelectedCategory('other')

        // Refresh the requests list
        if (tenant) {
          const requests = await getMaintenanceRequests(tenant.id)
          setPreviousRequests(requests)
        }
      }, 2000)
    } catch (error) {
      console.error("Error submitting maintenance request:", error)
      alert("Failed to submit request. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  if (requestSubmitted) {
    return (
      <div className="min-h-screen bg-background pb-20">
        <Header title="MAINTENANCE REQUEST" />

        <main className="max-w-2xl mx-auto p-4 flex items-center justify-center min-h-[60vh]">
          <Card className="bg-[#afced2] border-0 p-8 rounded-3xl text-center space-y-6 w-full">
            <div className="w-16 h-16 rounded-full bg-[#7adb4d] flex items-center justify-center mx-auto">
              <Check className="w-8 h-8 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-semibold mb-2">THANK YOU</h2>
              <p className="text-sm text-muted-foreground uppercase tracking-wider">Request Will Be Processed</p>
            </div>
            <p className="text-xs text-muted-foreground">
              Your maintenance request has been submitted and will be reviewed by our team.
            </p>
          </Card>
        </main>

        <BottomNav />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      <Header title="MAINTENANCE REQUEST" />

      <main className="max-w-2xl mx-auto p-4 space-y-6 mt-6">
        <div className="space-y-3">
          <h3 className="text-xs uppercase tracking-wider text-muted-foreground px-2">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-3">
            {quickActions.map((action) => (
              <Button
                key={action.label}
                type="button"
                variant="outline"
                onClick={() => handleQuickAction(action.text, action.category)}
                className={`h-auto py-4 px-4 flex flex-col items-center gap-2 border-[#baa68e] rounded-xl transition-colors ${selectedCategory === action.category && request === action.text
                    ? 'bg-[#baa68e] text-white'
                    : 'bg-[#ffefdc] hover:bg-[#baa68e] hover:text-white'
                  }`}
              >
                {action.icon && <action.icon className="w-5 h-5" />}
                <span className="text-xs font-medium text-center">{action.label}</span>
              </Button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card className="bg-[#ffefdc] border-[#baa68e] p-6 rounded-2xl">
            <Textarea
              placeholder="Describe your maintenance issue..."
              value={request}
              onChange={(e) => setRequest(e.target.value)}
              className="min-h-[200px] bg-white border-[#baa68e] resize-none focus-visible:ring-[#baa68e]"
              required
              disabled={submitting}
            />
          </Card>

          <Button
            type="submit"
            className="w-full h-12 bg-[#baa68e] hover:bg-[#a89680] text-white font-medium uppercase tracking-wider rounded-xl"
            disabled={submitting || !request.trim()}
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Submit'}
          </Button>
        </form>

        {/* Previous Requests */}
        <div className="space-y-3">
          <h3 className="text-xs uppercase tracking-wider text-muted-foreground px-2">Previous Requests</h3>

          <Card className="bg-card border-border rounded-2xl overflow-hidden">
            {previousRequests.length === 0 ? (
              <div className="p-4 text-center text-sm text-muted-foreground">
                No previous requests
              </div>
            ) : (
              previousRequests.slice(0, 5).map((item, index) => (
                <div key={item.id} className={`p-4 space-y-2 ${index !== Math.min(previousRequests.length, 5) - 1 ? "border-b border-border" : ""}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">
                      {item.createdAt.toLocaleDateString('en-US', { month: 'numeric', day: 'numeric', year: '2-digit' })}
                    </span>
                    <span
                      className={`text-xs px-2 py-1 rounded-full ${item.status === "completed" ? "bg-[#7adb4d]/20 text-[#7adb4d]" :
                          item.status === "in_progress" ? "bg-[#ffd952]/20 text-[#ffd952]" :
                            "bg-muted text-muted-foreground"
                        }`}
                    >
                      {item.status === 'in_progress' ? 'In Progress' :
                        item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                </div>
              ))
            )}
          </Card>
        </div>
      </main>

      <BottomNav />
    </div>
  )
}

