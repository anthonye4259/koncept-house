"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, DollarSign, Wrench, User, Calendar, MessageSquare } from "lucide-react"
import { cn } from "@/lib/utils"

export function BottomNav() {
  const pathname = usePathname()

  const navItems = [
    { href: "/dashboard", icon: Home, label: "Home" },
    { href: "/payments", icon: DollarSign, label: "Payments" },
    { href: "/maintenance", icon: Wrench, label: "Maintenance" },
    { href: "/chat", icon: MessageSquare, label: "Chat" },
    { href: "/events", icon: Calendar, label: "Events" },
    { href: "/settings", icon: User, label: "Settings" },
  ]

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#D4C4B0]">
      <div className="flex justify-around items-center h-16 max-w-2xl mx-auto px-4">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-1 flex-1 h-full transition-colors",
                isActive ? "text-[#BAA68E]" : "text-[#7A746B] hover:text-[#BAA68E]",
              )}
            >
              <Icon className={cn("w-5 h-5", isActive && "stroke-[2.5px]")} />
              <span className="text-[10px] uppercase tracking-[0.1em]">{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
