"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, Users, Wrench, ReceiptText, BarChart3, LogOut, Power, X } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { useMobileMenu } from "./MobileMenuContext"
import { canAccessPath, type AppRole } from "@/lib/auth/roles"

export function Sidebar({ role, name }: { role: AppRole; name: string }) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()
  const { isOpen, setIsOpen } = useMobileMenu()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push("/login")
  }

  const allLinks = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/customers", label: "Pelanggan", icon: Users },
    { href: "/services", label: "Service", icon: Wrench },
    { href: "/transactions", label: "Transaksi", icon: ReceiptText },
    { href: "/reports", label: "Laporan", icon: BarChart3 },
  ]
  const links = allLinks.filter((link) => canAccessPath(role, link.href))

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/80 md:hidden backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside 
        className={`fixed inset-y-0 left-0 z-50 w-64 border-r bg-card text-card-foreground flex flex-col transition-transform duration-300 ease-in-out md:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b px-6">
          <h1 className="font-bold text-lg tracking-tight flex items-center gap-2">
            <div className="bg-primary text-primary-foreground p-1 rounded-md">
              <Power className="w-5 h-5" />
            </div>
            iCOLOR
          </h1>
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setIsOpen(false)}>
            <X className="w-5 h-5" />
          </Button>
        </div>
        <div className="flex-1 overflow-auto py-4">
          <div className="px-6 pb-3 text-xs text-muted-foreground">{name} · {role}</div>
          <nav className="grid gap-1 px-4">
            {links.map((link) => {
              const isActive = pathname === link.href || pathname.startsWith(`${link.href}/`)
              const Icon = link.icon
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-muted"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {link.label}
                </Link>
              )
            })}
          </nav>
        </div>
        <div className="border-t p-4">
          <Button variant="outline" className="w-full justify-start gap-3" onClick={handleLogout}>
            <LogOut className="w-4 h-4" />
            Logout
          </Button>
        </div>
      </aside>
    </>
  )
}
