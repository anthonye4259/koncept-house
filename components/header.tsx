"use client"

import { User } from "lucide-react"

interface HeaderProps {
  title?: string
  userName?: string
}

export function Header({ title, userName = "KAI" }: HeaderProps) {
  return (
    <header className="bg-[#D4C4B0] text-[#2D2A26] p-4 rounded-b-3xl">
      <div className="flex items-center justify-between max-w-2xl mx-auto">
        <div>
          <p className="text-xs uppercase tracking-[0.15em] text-[#7A746B]">HI,</p>
          <h1 className="text-2xl font-semibold tracking-wide">{userName}</h1>
        </div>
        <div className="w-12 h-12 rounded-full bg-[#BAA68E]/30 flex items-center justify-center">
          <User className="w-6 h-6 text-[#7A746B]" />
        </div>
      </div>
      {title && (
        <div className="mt-4 max-w-2xl mx-auto">
          <h2 className="text-sm uppercase tracking-[0.15em] text-[#7A746B]">{title}</h2>
        </div>
      )}
    </header>
  )
}
