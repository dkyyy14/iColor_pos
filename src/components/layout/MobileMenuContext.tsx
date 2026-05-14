"use client"

import * as React from "react"

interface MobileMenuContextType {
  isOpen: boolean
  setIsOpen: (value: boolean) => void
}

const MobileMenuContext = React.createContext<MobileMenuContextType | undefined>(undefined)

export function MobileMenuProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = React.useState(false)

  return (
    <MobileMenuContext.Provider value={{ isOpen, setIsOpen }}>
      {children}
    </MobileMenuContext.Provider>
  )
}

export function useMobileMenu() {
  const context = React.useContext(MobileMenuContext)
  if (!context) {
    throw new Error("useMobileMenu must be used within a MobileMenuProvider")
  }
  return context
}
