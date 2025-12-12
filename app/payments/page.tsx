"use client"

import React, { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { loadStripe } from "@stripe/stripe-js"
import { Elements, CardElement, useStripe, useElements } from "@stripe/react-stripe-js"
import { Header } from "@/components/header"
import { BottomNav } from "@/components/bottom-nav"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useAuth } from "@/contexts/auth-context"
import {
  Check,
  CreditCard,
  Loader2,
  Trash2,
  Plus,
  Calendar,
  Shield
} from "lucide-react"

// Initialize Stripe
const stripePromise = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
  ? loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY)
  : null

interface SavedCard {
  id: string
  brand: string
  last4: string
  expMonth: number
  expYear: number
}

// Card Element Styles
const cardElementOptions = {
  style: {
    base: {
      fontSize: '16px',
      color: '#1a1a1a',
      '::placeholder': { color: '#9ca3af' },
      fontFamily: 'Inter, system-ui, sans-serif',
    },
    invalid: { color: '#ef4444' },
  },
}

// Payment Form Component
function PaymentForm() {
  const router = useRouter()
  const stripe = useStripe()
  const elements = useElements()
  const { user, tenant } = useAuth()

  const [loading, setLoading] = useState(false)
  const [pageLoading, setPageLoading] = useState(true)
  const [paymentComplete, setPaymentComplete] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Saved cards
  const [savedCards, setSavedCards] = useState<SavedCard[]>([])
  const [selectedCard, setSelectedCard] = useState<string | null>(null)
  const [showNewCard, setShowNewCard] = useState(false)
  const [saveCard, setSaveCard] = useState(true)

  // AutoPay
  const [autoPayEnabled, setAutoPayEnabled] = useState(false)
  const [autoPayDay, setAutoPayDay] = useState("1")
  const [subscriptionStatus, setSubscriptionStatus] = useState<any>(null)
  const [settingUpAutoPay, setSettingUpAutoPay] = useState(false)

  // Customer ID (would come from Firebase/backend in production)
  const [customerId, setCustomerId] = useState<string | null>(null)

  // Balance from tenant data
  const balance = tenant?.balance ?? 2500
  const dueDate = tenant?.leaseEnd
    ? new Date(tenant.leaseEnd.getTime() + 30 * 24 * 60 * 60 * 1000)
    : new Date()

  useEffect(() => {
    loadPaymentData()
  }, [])

  const loadPaymentData = async () => {
    try {
      // In production, get customerId from user profile
      const storedCustomerId = localStorage.getItem('stripeCustomerId')
      if (storedCustomerId) {
        setCustomerId(storedCustomerId)

        // Load saved cards
        const cardsRes = await fetch(`/api/stripe/payment-methods?customerId=${storedCustomerId}`)
        const cardsData = await cardsRes.json()
        if (cardsData.success && cardsData.paymentMethods.length > 0) {
          setSavedCards(cardsData.paymentMethods)
          setSelectedCard(cardsData.paymentMethods[0].id)
        } else {
          setShowNewCard(true)
        }

        // Load subscription status
        const subRes = await fetch(`/api/stripe/subscription?customerId=${storedCustomerId}`)
        const subData = await subRes.json()
        if (subData.success && subData.subscription) {
          setSubscriptionStatus(subData.subscription)
          setAutoPayEnabled(true)
        }
      } else {
        setShowNewCard(true)
      }
    } catch (err) {
      console.error('Error loading payment data:', err)
      setShowNewCard(true)
    } finally {
      setPageLoading(false)
    }
  }

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!stripe) {
      setError('Stripe not loaded. Please check your configuration.')
      return
    }

    setLoading(true)
    setError(null)

    try {
      let paymentMethodId = selectedCard

      // If using new card, create payment method
      if (showNewCard || !selectedCard) {
        if (!elements) {
          setError('Payment form not loaded')
          setLoading(false)
          return
        }

        const cardElement = elements.getElement(CardElement)
        if (!cardElement) {
          setError('Card input not found')
          setLoading(false)
          return
        }

        const { error: pmError, paymentMethod } = await stripe.createPaymentMethod({
          type: 'card',
          card: cardElement,
        })

        if (pmError) {
          setError(pmError.message || 'Failed to process card')
          setLoading(false)
          return
        }

        paymentMethodId = paymentMethod.id
      }

      // Process payment
      const response = await fetch('/api/stripe/create-payment-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: balance,
          customerId,
          paymentMethodId,
          saveCard: saveCard && showNewCard,
        }),
      })

      const data = await response.json()

      if (!data.success) {
        setError(data.error || 'Payment failed')
        setLoading(false)
        return
      }

      // Store customer ID for future use
      if (data.customerId) {
        localStorage.setItem('stripeCustomerId', data.customerId)
        setCustomerId(data.customerId)
      }

      setPaymentComplete(true)

      // Reload cards if saved
      if (saveCard && showNewCard) {
        setTimeout(() => loadPaymentData(), 1000)
      }

      // Redirect after success
      setTimeout(() => router.push('/dashboard'), 2500)

    } catch (err: any) {
      setError(err.message || 'Payment failed')
    } finally {
      setLoading(false)
    }
  }

  const handleSetupAutoPay = async () => {
    if (!selectedCard && !showNewCard) {
      setError('Please add a payment method first')
      return
    }

    setSettingUpAutoPay(true)
    setError(null)

    try {
      let paymentMethodId = selectedCard

      // If using new card for autopay, need to save it first
      if (showNewCard && stripe && elements) {
        const cardElement = elements.getElement(CardElement)
        if (cardElement) {
          // Create setup intent to save card
          const setupRes = await fetch('/api/stripe/create-setup-intent', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ customerId, email: user?.email }),
          })
          const setupData = await setupRes.json()

          if (!setupData.success) {
            setError(setupData.error || 'Failed to set up payment method')
            setSettingUpAutoPay(false)
            return
          }

          // Confirm setup
          const { error: confirmError, setupIntent } = await stripe.confirmCardSetup(
            setupData.clientSecret,
            { payment_method: { card: cardElement } }
          )

          if (confirmError) {
            setError(confirmError.message || 'Failed to save card')
            setSettingUpAutoPay(false)
            return
          }

          paymentMethodId = setupIntent?.payment_method as string
          localStorage.setItem('stripeCustomerId', setupData.customerId)
          setCustomerId(setupData.customerId)
        }
      }

      // Create subscription
      const subRes = await fetch('/api/stripe/subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerId: customerId || localStorage.getItem('stripeCustomerId'),
          paymentMethodId,
          amount: balance || 2500,
          dayOfMonth: parseInt(autoPayDay),
        }),
      })

      const subData = await subRes.json()

      if (!subData.success) {
        setError(subData.error || 'Failed to enable AutoPay')
        setSettingUpAutoPay(false)
        return
      }

      setSubscriptionStatus(subData)
      setAutoPayEnabled(true)
      await loadPaymentData()

    } catch (err: any) {
      setError(err.message || 'Failed to set up AutoPay')
    } finally {
      setSettingUpAutoPay(false)
    }
  }

  const handleCancelAutoPay = async () => {
    if (!subscriptionStatus?.id) return

    setSettingUpAutoPay(true)

    try {
      const res = await fetch('/api/stripe/subscription', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subscriptionId: subscriptionStatus.id }),
      })

      const data = await res.json()
      if (data.success) {
        setAutoPayEnabled(false)
        setSubscriptionStatus(null)
      }
    } catch (err) {
      console.error('Cancel error:', err)
    } finally {
      setSettingUpAutoPay(false)
    }
  }

  const handleDeleteCard = async (cardId: string) => {
    try {
      await fetch('/api/stripe/payment-methods', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentMethodId: cardId }),
      })

      setSavedCards(savedCards.filter(c => c.id !== cardId))
      if (selectedCard === cardId) {
        setSelectedCard(savedCards.find(c => c.id !== cardId)?.id || null)
        if (savedCards.length <= 1) setShowNewCard(true)
      }
    } catch (err) {
      console.error('Delete card error:', err)
    }
  }

  if (pageLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  if (paymentComplete) {
    return (
      <div className="min-h-screen bg-background pb-20">
        <Header title="PAYMENT" />
        <main className="max-w-2xl mx-auto p-4 flex items-center justify-center min-h-[60vh]">
          <Card className="bg-accent border-0 p-8 rounded-3xl text-center space-y-6 w-full">
            <div className="w-16 h-16 rounded-full bg-[#7adb4d] flex items-center justify-center mx-auto">
              <Check className="w-8 h-8 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-semibold mb-2">PAYMENT SUCCESSFUL</h2>
              <p className="text-sm text-muted-foreground">$ {balance.toLocaleString()} paid</p>
            </div>
            <p className="text-xs text-muted-foreground">
              A receipt has been sent to your email.
            </p>
          </Card>
        </main>
        <BottomNav />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      <Header title="PAYMENTS" />

      <main className="max-w-2xl mx-auto p-4 space-y-6 mt-6">
        {/* Balance Card */}
        <Card className="bg-accent border-0 p-6 rounded-3xl">
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-wider text-muted-foreground">Balance Due</p>
            <p className="text-4xl font-semibold">$ {balance.toLocaleString()}</p>
            <div className="flex items-center justify-between text-sm pt-2">
              <span className="text-xs uppercase tracking-wider text-muted-foreground">Due Date</span>
              <span className="font-medium">{dueDate.toLocaleDateString()}</span>
            </div>
          </div>
        </Card>

        {/* Error Display */}
        {error && (
          <div className="bg-destructive/10 text-destructive p-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        {/* AutoPay Section */}
        <Card className="bg-card border-border p-6 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Calendar className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-medium">AutoPay</p>
                <p className="text-xs text-muted-foreground">
                  {subscriptionStatus
                    ? `Next payment: ${new Date(subscriptionStatus.currentPeriodEnd).toLocaleDateString()}`
                    : 'Set up automatic monthly payments'}
                </p>
              </div>
            </div>
            <Switch
              checked={autoPayEnabled}
              onCheckedChange={(checked) => {
                if (checked) {
                  // Show autopay setup
                } else {
                  handleCancelAutoPay()
                }
              }}
              disabled={settingUpAutoPay}
            />
          </div>

          {!autoPayEnabled && (
            <div className="pt-2 space-y-3">
              <div className="flex items-center gap-3">
                <Label className="text-sm text-muted-foreground whitespace-nowrap">Pay on day</Label>
                <Select value={autoPayDay} onValueChange={setAutoPayDay}>
                  <SelectTrigger className="w-24">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[1, 5, 10, 15, 20, 25].map(day => (
                      <SelectItem key={day} value={day.toString()}>{day}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <span className="text-sm text-muted-foreground">of each month</span>
              </div>
              <Button
                onClick={handleSetupAutoPay}
                disabled={settingUpAutoPay || (!selectedCard && !showNewCard)}
                variant="outline"
                className="w-full"
              >
                {settingUpAutoPay ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                Enable AutoPay
              </Button>
            </div>
          )}
        </Card>

        {/* Payment Methods */}
        <div className="space-y-3">
          <h3 className="text-xs uppercase tracking-wider text-muted-foreground px-2 flex items-center gap-2">
            <CreditCard className="w-4 h-4" />
            Payment Method
          </h3>

          {/* Saved Cards */}
          {savedCards.length > 0 && !showNewCard && (
            <Card className="bg-card border-border rounded-2xl divide-y divide-border">
              {savedCards.map((card) => (
                <div
                  key={card.id}
                  className={`p-4 flex items-center justify-between cursor-pointer transition-colors ${selectedCard === card.id ? 'bg-primary/5' : 'hover:bg-muted/50'
                    }`}
                  onClick={() => setSelectedCard(card.id)}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${selectedCard === card.id ? 'border-primary' : 'border-muted-foreground'
                      }`}>
                      {selectedCard === card.id && (
                        <div className="w-2.5 h-2.5 rounded-full bg-primary" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium capitalize">{card.brand} •••• {card.last4}</p>
                      <p className="text-xs text-muted-foreground">Expires {card.expMonth}/{card.expYear}</p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-muted-foreground hover:text-destructive"
                    onClick={(e) => { e.stopPropagation(); handleDeleteCard(card.id); }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
              <div
                className="p-4 flex items-center gap-3 cursor-pointer hover:bg-muted/50 text-muted-foreground"
                onClick={() => { setShowNewCard(true); setSelectedCard(null); }}
              >
                <Plus className="w-5 h-5" />
                <span className="text-sm">Add new card</span>
              </div>
            </Card>
          )}

          {/* New Card Form */}
          {showNewCard && (
            <Card className="bg-card border-border p-6 rounded-2xl space-y-4">
              {savedCards.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => { setShowNewCard(false); setSelectedCard(savedCards[0].id); }}
                  className="text-muted-foreground -ml-2"
                >
                  ← Use saved card
                </Button>
              )}

              <div className="p-4 border border-border rounded-xl bg-background">
                <CardElement options={cardElementOptions} />
              </div>

              <div className="flex items-center gap-2">
                <Switch checked={saveCard} onCheckedChange={setSaveCard} />
                <Label className="text-sm">Save card for future payments</Label>
              </div>
            </Card>
          )}
        </div>

        {/* Pay Button */}
        <form onSubmit={handlePayment}>
          <Button
            type="submit"
            className="w-full h-14 bg-[#ffd952] hover:bg-[#ffd952]/90 text-foreground font-medium text-lg uppercase tracking-wider rounded-xl"
            disabled={loading || balance === 0}
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : balance === 0 ? (
              'No Balance Due'
            ) : (
              `Pay $ ${balance.toLocaleString()}`
            )}
          </Button>
        </form>

        {/* Security Note */}
        <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <Shield className="w-4 h-4" />
          <span>Secured by Stripe</span>
        </div>

        {/* Transaction History */}
        <div className="space-y-3">
          <h3 className="text-xs uppercase tracking-wider text-muted-foreground px-2">Recent Payments</h3>
          <Card className="bg-card border-border rounded-2xl overflow-hidden">
            {[
              { date: "11/1/24", amount: 2500, status: "Paid" },
              { date: "10/1/24", amount: 2500, status: "Paid" },
              { date: "9/1/24", amount: 2500, status: "Paid" },
            ].map((transaction, index) => (
              <div
                key={index}
                className={`flex items-center justify-between p-4 ${index !== 2 ? "border-b border-border" : ""}`}
              >
                <div>
                  <span className="text-sm">{transaction.date}</span>
                  <span className="text-xs text-green-600 ml-2">✓ {transaction.status}</span>
                </div>
                <span className="font-medium">$ {transaction.amount.toLocaleString()}</span>
              </div>
            ))}
          </Card>
        </div>
      </main>

      <BottomNav />
    </div>
  )
}

// Wrap with Stripe Elements
export default function PaymentsPage() {
  const router = useRouter()
  const { user, loading } = useAuth()

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login')
    }
  }, [user, loading, router])

  if (!stripePromise) {
    return (
      <div className="min-h-screen bg-background pb-20">
        <Header title="PAYMENTS" />
        <main className="max-w-2xl mx-auto p-4 mt-6">
          <Card className="bg-yellow-500/10 border-yellow-500/30 p-6 rounded-2xl text-center space-y-4">
            <p className="text-yellow-700 font-medium">Stripe Not Configured</p>
            <p className="text-sm text-muted-foreground">
              Add NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY and STRIPE_SECRET_KEY to your .env.local file.
            </p>
          </Card>
        </main>
        <BottomNav />
      </div>
    )
  }

  return (
    <Elements stripe={stripePromise}>
      <PaymentForm />
    </Elements>
  )
}
