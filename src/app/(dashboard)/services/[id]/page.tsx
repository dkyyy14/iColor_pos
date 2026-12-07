import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import ServiceDetailClient from "./ServiceDetailClient"

export default async function ServiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { id } = await params

  const { data: service } = await supabase
    .from("services")
    .select("*, customers(*)")
    .eq("id", id)
    .single()

  if (!service) {
    notFound()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Detail Service</h1>
      </div>
      <ServiceDetailClient service={service} />
    </div>
  )
}
