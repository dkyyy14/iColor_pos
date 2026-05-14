"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Printer } from "lucide-react"

const paymentSchema = z.object({
  payment_method: z.enum(['Cash', 'Transfer', 'QRIS']),
  paid_amount: z.string().min(1, "Jumlah bayar wajib diisi"),
})

type PaymentFormValues = z.infer<typeof paymentSchema>

export default function TransactionDetailClient({ transaction }: { transaction: any }) {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [invoiceId, setInvoiceId] = useState<string | null>(null)

  const { register, handleSubmit, watch, formState: { errors } } = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      payment_method: transaction.payment_method || "Cash",
      paid_amount: transaction.paid_amount ? transaction.paid_amount.toString() : transaction.total_amount.toString(),
    }
  })

  const watchPaid = watch("paid_amount")
  const paid = parseFloat(watchPaid || "0")
  const total = parseFloat(transaction.total_amount)
  const change = Math.max(0, paid - total)

  const onSubmit = async (data: PaymentFormValues) => {
    setLoading(true)
    const paidAmount = parseFloat(data.paid_amount)
    let status = "Belum Dibayar"
    if (paidAmount >= total) status = "Lunas"
    else if (paidAmount > 0) status = "DP"

    const payload = {
      payment_method: data.payment_method,
      paid_amount: paidAmount,
      change_amount: change,
      payment_status: status,
    }
    
    await supabase.from("transactions").update(payload).eq("id", transaction.id)

    // Generate invoice if lunas
    if (status === "Lunas") {
      const invoiceNumber = `INV-${Date.now().toString().slice(-6)}`
      const { data: inv } = await supabase.from("invoices").insert({
        transaction_id: transaction.id,
        invoice_number: invoiceNumber,
      }).select().single()

      if (inv) setInvoiceId(inv.id)
    }

    router.refresh()
    setLoading(false)
  }

  const handlePrint = () => {
    if (invoiceId) {
      window.open(`/invoice/${invoiceId}`, "_blank")
    }
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Rincian Tagihan</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between border-b pb-2">
            <span className="text-muted-foreground">Pelanggan</span>
            <span className="font-medium">{transaction.customers.name}</span>
          </div>
          <div className="flex justify-between border-b pb-2">
            <span className="text-muted-foreground">Perangkat</span>
            <span className="font-medium">{transaction.services.device_type} {transaction.services.device_model}</span>
          </div>
          <div className="flex justify-between border-b pb-2">
            <span className="text-muted-foreground">Total Tagihan</span>
            <span className="font-bold text-xl text-primary">Rp {total.toLocaleString('id-ID')}</span>
          </div>
          <div className="flex justify-between border-b pb-2">
            <span className="text-muted-foreground">Status Pembayaran</span>
            <span className={`font-medium ${transaction.payment_status === 'Lunas' ? 'text-success' : 'text-warning'}`}>
              {transaction.payment_status}
            </span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Proses Pembayaran</CardTitle>
        </CardHeader>
        <CardContent>
          {transaction.payment_status === 'Lunas' ? (
            <div className="text-center space-y-4 py-8">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-success/20 text-success mb-4">
                <Printer className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold text-success">Pembayaran Lunas</h3>
              <p className="text-muted-foreground">Transaksi ini sudah lunas. Anda dapat mencetak nota pembayaran.</p>
              <Button onClick={handlePrint} size="lg" className="w-full mt-4">
                <Printer className="w-4 h-4 mr-2" /> Cetak Nota
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="payment_method">Metode Pembayaran</Label>
                <Select id="payment_method" {...register("payment_method")}>
                  <option value="Cash">Cash</option>
                  <option value="Transfer">Transfer</option>
                  <option value="QRIS">QRIS</option>
                </Select>
                {errors.payment_method && <p className="text-sm text-destructive">{errors.payment_method.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="paid_amount">Jumlah Bayar (Rp)</Label>
                <Input id="paid_amount" type="number" {...register("paid_amount")} />
                {errors.paid_amount && <p className="text-sm text-destructive">{errors.paid_amount.message}</p>}
              </div>
              
              {change > 0 && (
                <div className="p-4 bg-accent/20 rounded-md border border-accent/30 mt-4">
                  <div className="text-sm text-muted-foreground">Kembalian</div>
                  <div className="text-xl font-bold text-accent-foreground">Rp {change.toLocaleString('id-ID')}</div>
                </div>
              )}

              <Button type="submit" disabled={loading} className="w-full mt-4">
                {loading ? "Memproses..." : "Konfirmasi Pembayaran"}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
