"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useForm, useWatch } from "react-hook-form"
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

function generateInvoiceNumber() {
  return `INV-${Date.now().toString().slice(-6)}`
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]!)
}

interface TransactionDetail {
  id: string
  payment_method: PaymentFormValues["payment_method"] | null
  paid_amount: number
  change_amount: number | null
  total_amount: number
  payment_status: string
  transaction_date: string
  customers: { name: string } | null
  services: { device_type: string; device_model: string } | null
}

export default function TransactionDetailClient({ transaction }: { transaction: TransactionDetail }) {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [invoiceId, setInvoiceId] = useState<string | null>(null)
  const [receiptError, setReceiptError] = useState<string | null>(null)
  const [receiptLoading, setReceiptLoading] = useState(false)

  const { control, register, handleSubmit, formState: { errors } } = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      payment_method: transaction.payment_method || "Cash",
      paid_amount: transaction.paid_amount ? transaction.paid_amount.toString() : transaction.total_amount.toString(),
    }
  })

  const watchPaid = useWatch({ control, name: "paid_amount" })
  const paid = parseFloat(watchPaid || "0")
  const total = Number(transaction.total_amount)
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
    
    const { error: paymentError } = await supabase.from("transactions").update(payload).eq("id", transaction.id)
    if (paymentError) {
      setReceiptError("Pembayaran gagal disimpan. Silakan coba lagi.")
      setLoading(false)
      return
    }

    // Generate invoice if lunas
    if (status === "Lunas") {
      const { data: inv, error: invoiceError } = await supabase.from("invoices").insert({
        transaction_id: transaction.id,
        invoice_number: generateInvoiceNumber(),
      }).select().single()

      if (inv) setInvoiceId(inv.id)
      if (invoiceError) setReceiptError("Pembayaran tersimpan, tetapi nota belum dibuat. Gunakan Cetak Nota untuk mencoba lagi.")
    }

    router.refresh()
    setLoading(false)
  }

  const handlePrint = async () => {
    const printWindow = window.open("about:blank", "_blank")
    if (!printWindow) {
      setReceiptError("Browser memblokir jendela nota. Izinkan pop-up lalu coba lagi.")
      return
    }
    setReceiptLoading(true)
    setReceiptError(null)
    let resolvedInvoiceId = invoiceId

    if (!resolvedInvoiceId) {
      const { data: existingInvoice, error: lookupError } = await supabase
        .from("invoices")
        .select("id")
        .eq("transaction_id", transaction.id)
        .maybeSingle()

      if (lookupError) {
        setReceiptError("Nota tidak dapat dimuat. Periksa koneksi lalu coba lagi.")
        printWindow.close()
        setReceiptLoading(false)
        return
      }

      resolvedInvoiceId = existingInvoice?.id ?? null
      if (!resolvedInvoiceId) {
        const { data: createdInvoice, error: createError } = await supabase
          .from("invoices")
          .insert({ transaction_id: transaction.id, invoice_number: generateInvoiceNumber() })
          .select("id")
          .single()

        if (createError || !createdInvoice) {
          setReceiptError("Nota gagal dibuat. Silakan coba lagi.")
          printWindow.close()
          setReceiptLoading(false)
          return
        }
        resolvedInvoiceId = createdInvoice.id
      }
      setInvoiceId(resolvedInvoiceId)
    }

    printWindow.location.href = `/invoice/${resolvedInvoiceId}`
    setReceiptLoading(false)
  }

  const handleExcelExport = () => {
    const rows = [
      ["NOTA PEMBAYARAN iCOLOR", ""],
      ["No. Transaksi", transaction.id],
      ["Tanggal", new Date(transaction.transaction_date).toLocaleString("id-ID")],
      ["Pelanggan", transaction.customers?.name ?? "-"],
      ["Perangkat", transaction.services ? `${transaction.services.device_type} ${transaction.services.device_model}` : "-"],
      ["Status Pembayaran", transaction.payment_status],
      ["Metode Pembayaran", transaction.payment_method ?? "-"],
      ["Total Tagihan (Rp)", total],
      ["Jumlah Dibayar (Rp)", Number(transaction.paid_amount)],
      ["Kembalian (Rp)", Number(transaction.change_amount ?? 0)],
    ]
    const table = rows.map(([label, value], index) => `<tr>${index === 0
      ? `<th colspan="2">${escapeHtml(String(label))}</th>`
      : `<td>${escapeHtml(String(label))}</td><td>${escapeHtml(String(value))}</td>`}</tr>`).join("")
    const workbook = `<html><head><meta charset="utf-8"></head><body><table>${table}</table></body></html>`
    const file = new Blob(["\ufeff", workbook], { type: "application/vnd.ms-excel;charset=utf-8" })
    const url = URL.createObjectURL(file)
    const link = document.createElement("a")
    link.href = url
    link.download = `nota-${transaction.id.slice(0, 8)}.xls`
    link.click()
    URL.revokeObjectURL(url)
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
            <span className="font-medium">{transaction.customers?.name ?? "-"}</span>
          </div>
          <div className="flex justify-between border-b pb-2">
            <span className="text-muted-foreground">Perangkat</span>
            <span className="font-medium">
              {transaction.services
                ? `${transaction.services.device_type} ${transaction.services.device_model}`
                : "-"}
            </span>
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
                <Printer className="w-4 h-4 mr-2" /> {receiptLoading ? "Menyiapkan Nota..." : "Cetak Nota"}
              </Button>
              {receiptError && <p role="alert" className="text-sm text-destructive">{receiptError}</p>}
              <Button type="button" variant="outline" onClick={handleExcelExport} className="w-full">
                Unduh Nota untuk Excel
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
