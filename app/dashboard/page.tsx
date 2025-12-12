"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Header } from "@/components/header"
import { BottomNav } from "@/components/bottom-nav"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { FileText, Loader2 } from "lucide-react"
import { useAuth } from "@/contexts/auth-context"
import { getUnit, getPayments } from "@/lib/firestore"
import type { Unit, Payment } from "@/types"

export default function DashboardPage() {
  const router = useRouter()
  const { user, tenant, loading: authLoading } = useAuth()
  const [unit, setUnit] = useState<Unit | null>(null)
  const [payments, setPayments] = useState<Payment[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Redirect to login if not authenticated
    if (!authLoading && !user) {
      router.push("/login")
      return
    }

    async function fetchData() {
      if (!tenant) {
        setLoading(false)
        return
      }

      try {
        // Fetch unit data
        if (tenant.unitId) {
          const unitData = await getUnit(tenant.unitId)
          setUnit(unitData)
        }

        // Fetch payment history
        const paymentData = await getPayments(tenant.id, 5)
        setPayments(paymentData)
      } catch (error) {
        console.error("Error fetching dashboard data:", error)
      } finally {
        setLoading(false)
      }
    }

    if (tenant) {
      fetchData()
    }
  }, [user, tenant, authLoading, router])

  // Show loading state
  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  // Demo data for users not yet assigned to a unit
  const displayName = tenant
    ? `${tenant.firstName} ${tenant.lastName}`.toUpperCase()
    : user?.email?.split('@')[0]?.toUpperCase() || 'GUEST'

  const balance = tenant?.balance ?? 0
  const dueDate = tenant?.leaseEnd
    ? new Date(tenant.leaseEnd.getTime() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'numeric', day: 'numeric', year: '2-digit' })
    : 'N/A'

  const unitInfo = unit
    ? `Unit ${unit.number}, Building ${unit.buildingId.slice(0, 1).toUpperCase()}`
    : tenant?.unitId
      ? 'Loading unit...'
      : 'No unit assigned'

  const transactions = payments.length > 0
    ? payments.map(p => ({
      date: p.date.toLocaleDateString('en-US', { month: 'numeric', day: 'numeric', year: '2-digit' }),
      amount: p.amount
    }))
    : [
      { date: "Demo", amount: 0 }
    ]

  return (
    <div className="min-h-screen bg-background pb-20">
      <Header userName={displayName} title="LEASE" />

      <main className="max-w-2xl mx-auto p-4 space-y-6 mt-6">
        {/* Balance Card */}
        <Card className="bg-accent border-0 p-6 rounded-3xl">
          <div className="space-y-4">
            <div>
              <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">Balance</p>
              <p className="text-4xl font-semibold">$ {balance.toLocaleString()}</p>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-xs uppercase tracking-wider text-muted-foreground">Due</span>
              <span className="font-medium">{dueDate}</span>
            </div>

            <Button
              className="w-full h-12 bg-[#ffd952] hover:bg-[#ffd952]/90 text-foreground font-medium uppercase tracking-wider rounded-xl"
              onClick={() => router.push("/payments")}
              disabled={balance === 0}
            >
              {balance > 0 ? 'Pay Now' : 'No Balance Due'}
            </Button>
          </div>
        </Card>

        {/* Unit Info */}
        <div className="px-2">
          <p className="text-sm text-muted-foreground">{unitInfo}</p>
        </div>

        {/* Transaction History */}
        <div className="space-y-3">
          <h3 className="text-xs uppercase tracking-wider text-muted-foreground px-2">Transaction History</h3>

          <Card className="bg-card border-border rounded-2xl overflow-hidden">
            {transactions.length === 0 || (transactions.length === 1 && transactions[0].date === "Demo") ? (
              <div className="p-4 text-center text-sm text-muted-foreground">
                No transactions yet
              </div>
            ) : (
              transactions.map((transaction, index) => (
                <div
                  key={index}
                  className={`flex items-center justify-between p-4 ${index !== transactions.length - 1 ? "border-b border-border" : ""
                    }`}
                >
                  <span className="text-sm">{transaction.date}</span>
                  <span className="font-medium">$ {transaction.amount.toLocaleString()}</span>
                </div>
              ))
            )}
          </Card>
        </div>

        {/* View Lease Document */}
        <div className="pt-4">
          <Card className="bg-card border-border rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <FileText className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium">Lease Agreement</p>
                  <p className="text-xs text-muted-foreground">View your full lease document</p>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="uppercase tracking-wider text-xs bg-transparent"
                onClick={() => {
                  alert("Lease document viewer would open here")
                }}
              >
                View
              </Button>
            </div>
          </Card>
        </div>
      </main>

      <BottomNav />
    </div>
  )
}

