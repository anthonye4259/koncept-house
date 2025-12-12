"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useAuth } from "@/contexts/auth-context"
import { Loader2 } from "lucide-react"

// Building data
const BUILDINGS = [
  { id: 'capitol-view', name: 'Koncept House Capitol View', address: 'Capitol View, Atlanta, GA' },
  { id: 'castleberry-hill', name: 'Koncept House Castleberry Hill', address: 'Castleberry Hill, Atlanta, GA' },
]

export default function SignupPage() {
  const router = useRouter()
  const { signup, error: authError } = useAuth()
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [buildingId, setBuildingId] = useState("")
  const [unitNumber, setUnitNumber] = useState("")
  const [businessName, setBusinessName] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    // Validate required fields
    if (!buildingId) {
      setError("Please select your building")
      setLoading(false)
      return
    }

    if (!unitNumber) {
      setError("Please enter your unit number")
      setLoading(false)
      return
    }

    // Validate passwords match
    if (password !== confirmPassword) {
      setError("Passwords do not match")
      setLoading(false)
      return
    }

    // Validate password length
    if (password.length < 6) {
      setError("Password must be at least 6 characters")
      setLoading(false)
      return
    }

    try {
      // Pass additional data to signup
      await signup(email, password, firstName, lastName, {
        buildingId,
        unitNumber,
        businessName,
      })
      router.push("/dashboard")
    } catch (err: any) {
      setError(err.message || "Failed to create account. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F5F0EB] p-4">
      <div className="w-full max-w-sm space-y-6">
        {/* Logo */}
        <div className="flex justify-center">
          <div className="w-16 h-16 rounded-2xl bg-[#BAA68E]/20 flex items-center justify-center">
            <span className="text-3xl font-light text-[#BAA68E]">k</span>
          </div>
        </div>

        <div className="text-center">
          <h1 className="text-lg font-medium text-[#2D2A26]">Create Your Account</h1>
          <p className="text-sm text-[#7A746B]">Join Koncept House</p>
        </div>

        {/* Error Message */}
        {(error || authError) && (
          <div className="bg-red-100 text-red-700 text-sm p-3 rounded-lg text-center">
            {error || authError}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSignup} className="space-y-4">
          {/* Building Selection */}
          <div className="space-y-2">
            <Label className="text-xs uppercase tracking-wider text-muted-foreground">
              Select Your Building *
            </Label>
            <Select value={buildingId} onValueChange={setBuildingId} disabled={loading}>
              <SelectTrigger className="h-12 bg-card border-border">
                <SelectValue placeholder="Choose your building" />
              </SelectTrigger>
              <SelectContent>
                {BUILDINGS.map((building) => (
                  <SelectItem key={building.id} value={building.id}>
                    {building.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Unit Number */}
          <div className="space-y-2">
            <Label htmlFor="unitNumber" className="text-xs uppercase tracking-wider text-muted-foreground">
              Unit Number *
            </Label>
            <Input
              id="unitNumber"
              type="text"
              value={unitNumber}
              onChange={(e) => setUnitNumber(e.target.value)}
              className="h-12 bg-card border-border"
              placeholder="e.g., 101, 2A"
              required
              disabled={loading}
            />
          </div>

          {/* Business Name */}
          <div className="space-y-2">
            <Label htmlFor="businessName" className="text-xs uppercase tracking-wider text-muted-foreground">
              Business Name (Optional)
            </Label>
            <Input
              id="businessName"
              type="text"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              className="h-12 bg-card border-border"
              placeholder="Your business name"
              disabled={loading}
            />
          </div>

          {/* Name Fields */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="firstName" className="text-xs uppercase tracking-wider text-muted-foreground">
                First Name *
              </Label>
              <Input
                id="firstName"
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="h-12 bg-card border-border"
                required
                disabled={loading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName" className="text-xs uppercase tracking-wider text-muted-foreground">
                Last Name *
              </Label>
              <Input
                id="lastName"
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="h-12 bg-card border-border"
                required
                disabled={loading}
              />
            </div>
          </div>

          {/* Email */}
          <div className="space-y-2">
            <Label htmlFor="email" className="text-xs uppercase tracking-wider text-muted-foreground">
              Email *
            </Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-12 bg-card border-border"
              placeholder="your@email.com"
              required
              disabled={loading}
            />
          </div>

          {/* Password Fields */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="password" className="text-xs uppercase tracking-wider text-muted-foreground">
                Password *
              </Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-12 bg-card border-border"
                required
                disabled={loading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword" className="text-xs uppercase tracking-wider text-muted-foreground">
                Confirm *
              </Label>
              <Input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="h-12 bg-card border-border"
                required
                disabled={loading}
              />
            </div>
          </div>

          {/* Submit */}
          <Button
            type="submit"
            className="w-full h-12 bg-primary hover:bg-primary/90 text-primary-foreground font-medium uppercase tracking-wider rounded-xl"
            disabled={loading}
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Create Account"}
          </Button>
        </form>

        <div className="text-center space-y-2">
          <p className="text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/login" className="text-primary hover:underline">
              Login
            </Link>
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <span>←</span>
            <span className="uppercase tracking-wider">Back</span>
          </Link>
        </div>
      </div>
    </div>
  )
}
