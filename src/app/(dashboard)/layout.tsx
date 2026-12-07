import { connection } from "next/server"
import { Sidebar } from "@/components/layout/sidebar"
import { Navbar } from "@/components/layout/navbar"
import { MobileMenuProvider } from "@/components/layout/MobileMenuContext"
import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { isAppRole } from "@/lib/auth/roles"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await connection()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  const { data: profile } = await supabase.from("profiles").select("role, name").eq("id", user.id).maybeSingle()
  if (!profile || !isAppRole(profile.role)) redirect("/login?error=profile")
  const role = profile.role

  return (
    <MobileMenuProvider>
      <div className="min-h-screen bg-background flex">
        <Sidebar role={role} name={profile.name ?? user.email ?? ""} />
        <div className="flex flex-col flex-1 w-full md:pl-64 h-screen">
          <Navbar />
          <main className="flex-1 overflow-auto p-4 md:p-8">
            <div className="mx-auto max-w-6xl">
              {children}
            </div>
          </main>
        </div>
      </div>
    </MobileMenuProvider>
  )
}
