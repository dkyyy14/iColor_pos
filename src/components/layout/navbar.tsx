"use client"

import { Menu } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useMobileMenu } from "./MobileMenuContext"

export function Navbar() {
  const { setIsOpen, isOpen } = useMobileMenu()

  return (
    <header className="flex h-16 shrink-0 items-center gap-4 border-b bg-card px-6 sticky top-0 z-20">
      <Button 
        variant="ghost" 
        size="icon" 
        className="md:hidden" 
        onClick={() => setIsOpen(!isOpen)}
      >
        <Menu className="h-5 w-5" />
        <span className="sr-only">Toggle navigation menu</span>
      </Button>
      <div className="flex flex-1 items-center justify-end">
        {/* User profile dropdown or other items can go here */}
      </div>
    </header>
  )
}
