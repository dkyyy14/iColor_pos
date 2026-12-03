import { connection } from "next/server"
import { Sidebar } from "@/components/layout/sidebar"
import { Navbar } from "@/components/layout/navbar"
import { MobileMenuProvider } from "@/components/layout/MobileMenuContext"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await connection()

  return (
    <MobileMenuProvider>
      <div className="min-h-screen bg-background flex">
        <Sidebar />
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
