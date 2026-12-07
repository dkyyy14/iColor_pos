import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import InvoicePrintClient from "./InvoicePrintClient"

export default async function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { id } = await params

  const { data: invoice } = await supabase
    .from("invoices")
    .select("*, transactions(*, customers(*), services(*))")
    .eq("id", id)
    .single()

  if (!invoice) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-white text-black p-8 max-w-3xl mx-auto">
      <InvoicePrintClient invoice={invoice} />
    </div>
  )
}
