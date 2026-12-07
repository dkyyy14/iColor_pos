import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import TransactionDetailClient from "./TransactionDetailClient"

export default async function TransactionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { id } = await params

  const { data: transaction } = await supabase
    .from("transactions")
    .select("*, customers(*), services(*)")
    .eq("id", id)
    .single()

  if (!transaction) {
    notFound()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Proses Pembayaran</h1>
      </div>
      <TransactionDetailClient transaction={transaction} />
    </div>
  )
}
