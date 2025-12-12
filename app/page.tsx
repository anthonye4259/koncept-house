import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function WelcomePage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F5F0EB] p-4">
      <div className="w-full max-w-sm space-y-12">
        {/* Logo */}
        <div className="flex justify-center">
          <div className="w-24 h-24 rounded-2xl bg-[#BAA68E]/20 flex items-center justify-center">
            <span className="text-5xl font-light text-[#BAA68E]">k</span>
          </div>
        </div>

        {/* Welcome Text */}
        <div className="text-center">
          <h1 className="text-2xl font-light tracking-[0.2em] text-[#2D2A26]">WELCOME</h1>
        </div>

        {/* Action Buttons */}
        <div className="space-y-4">
          <Link href="/login" className="block">
            <Button
              variant="outline"
              className="w-full h-14 text-sm uppercase tracking-[0.15em] bg-white border-[#BAA68E] text-[#2D2A26] hover:bg-[#BAA68E] hover:text-white transition-all duration-200"
            >
              Login
            </Button>
          </Link>
          <Link href="/signup" className="block">
            <Button
              variant="outline"
              className="w-full h-14 text-sm uppercase tracking-[0.15em] bg-white border-[#BAA68E] text-[#2D2A26] hover:bg-[#BAA68E] hover:text-white transition-all duration-200"
            >
              Sign Up
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
