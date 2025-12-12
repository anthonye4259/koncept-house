"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Header } from "@/components/header"
import { BottomNav } from "@/components/bottom-nav"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { LogOut } from "lucide-react"

export default function SettingsPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [password, setPassword] = useState("")
  const [unit, setUnit] = useState("")

  useEffect(() => {
    const userData = localStorage.getItem("user")
    if (!userData) {
      router.push("/login")
    } else {
      const parsedUser = JSON.parse(userData)
      setUser(parsedUser)
      setName(parsedUser.username || "")
      setEmail(parsedUser.email || "kai@koncept.com")
      setPhone(parsedUser.phone || "")
      setUnit(parsedUser.unit || "Unit 204, Building A")
    }
  }, [router])

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    const updatedUser = {
      ...user,
      username: name,
      email,
      phone,
      unit,
    }
    localStorage.setItem("user", JSON.stringify(updatedUser))
    alert("Settings saved successfully!")
  }

  const handleLogout = () => {
    localStorage.removeItem("user")
    router.push("/")
  }

  if (!user) return null

  return (
    <div className="min-h-screen bg-background pb-20">
      <Header title="ACCOUNT SETTINGS" />

      <main className="max-w-2xl mx-auto p-4 space-y-6 mt-6">
        <form onSubmit={handleSave} className="space-y-6">
          <Card className="bg-card border-border p-6 rounded-2xl space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-xs uppercase tracking-wider text-muted-foreground">
                Name
              </Label>
              <Input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-12 bg-background border-border"
                placeholder="Kai Doe"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-xs uppercase tracking-wider text-muted-foreground">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-12 bg-background border-border"
                placeholder="kai@koncept.com"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone" className="text-xs uppercase tracking-wider text-muted-foreground">
                Phone
              </Label>
              <Input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="h-12 bg-background border-border"
                placeholder="(555) 123-4567"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="unit" className="text-xs uppercase tracking-wider text-muted-foreground">
                Unit
              </Label>
              <Input
                id="unit"
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="h-12 bg-background border-border"
                placeholder="Unit 204, Building A"
                disabled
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
                className="h-12 bg-background border-border"
                placeholder="••••••••"
              />
            </div>
          </Card>

          <Button
            type="submit"
            className="w-full h-12 bg-foreground hover:bg-foreground/90 text-background font-medium uppercase tracking-wider rounded-xl"
          >
            Save Changes
          </Button>
        </form>

        {/* Logout Button */}
        <Button
          onClick={handleLogout}
          variant="outline"
          className="w-full h-12 border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground font-medium uppercase tracking-wider rounded-xl bg-transparent"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Logout
        </Button>
      </main>

      <BottomNav />
    </div>
  )
}
