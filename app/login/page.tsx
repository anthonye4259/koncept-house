"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/contexts/auth-context"
import { Loader2 } from "lucide-react"

export default function LoginPage() {
  const router = useRouter()
  const { login, error: authError } = useAuth()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Check if email is admin
  const isAdminEmail = (email: string) => {
    const adminEmails = ['kai@koncepthouse.com', 'anthony@koncepthouse.com']
    return adminEmails.some(admin => email.toLowerCase() === admin.toLowerCase())
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      await login(email, password)
      // Redirect admins to admin dashboard, tenants to tenant dashboard
      if (isAdminEmail(email)) {
        router.push("/admin")
      } else {
        router.push("/dashboard")
      }
    } catch (err: any) {
      setError(err.message || "Failed to login. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F5F0EB] p-4">
      <div className="w-full max-w-sm space-y-8">
        {/* Logo */}
        <div className="flex justify-center">
          <div className="w-20 h-20 rounded-2xl bg-[#BAA68E]/20 flex items-center justify-center">
            <span className="text-4xl font-light text-[#BAA68E]">k</span>
          </div>
        </div>

        {/* Error Message */}
        {(error || authError) && (
          <div className="bg-red-100 text-red-700 text-sm p-3 rounded-lg text-center">
            {error || authError}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-xs uppercase tracking-wider text-muted-foreground">
                Email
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

            <div className="space-y-2">
              <Label htmlFor="password" className="text-xs uppercase tracking-wider text-muted-foreground">
                Password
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
          </div>

          <div className="flex gap-3 text-xs uppercase tracking-wider">
            <Link href="/" className="flex-1">
              <Button type="button" variant="outline" className="w-full h-10 bg-transparent" disabled={loading}>
                Cancel
              </Button>
            </Link>
            <Button type="submit" variant="outline" className="flex-1 h-10 bg-transparent" disabled={loading}>
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Login"}
            </Button>
          </div>
        </form>

        <div className="text-center">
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

