import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Banknote, CheckCircle2, ReceiptText } from "lucide-react"

export default async function ReportsPage() {
  const supabase = await createClient()

  // In a real app we'd filter by date, but for now we aggregate all
  const { data: transactions } = await supabase
    .from("transactions")
    .select("*, customers(name), services(device_type, device_model)")
    .order("transaction_date", { ascending: false })

  const { data: completedServices } = await supabase
    .from("services")
    .select("id")
    .in("status", ["Selesai", "Sudah Diambil"])

  const totalTransactions = transactions?.length || 0
  const totalIncome = transactions?.reduce((sum, trx) => sum + (trx.paid_amount >= trx.total_amount ? trx.total_amount : trx.paid_amount), 0) || 0
  const completedCount = completedServices?.length || 0

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Laporan</h1>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="bg-gradient-to-br from-primary/10 to-transparent border-primary/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Transaksi</CardTitle>
            <ReceiptText className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalTransactions}</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-success/10 to-transparent border-success/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Pendapatan</CardTitle>
            <Banknote className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Rp {totalIncome.toLocaleString('id-ID')}</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-secondary/10 to-transparent border-secondary/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Service Selesai</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-secondary-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedCount}</div>
          </CardContent>
        </Card>
      </div>

      <h2 className="text-xl font-bold mt-8 mb-4">Daftar Transaksi</h2>
      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>No. Transaksi</TableHead>
              <TableHead>Pelanggan</TableHead>
              <TableHead>Total Tagihan</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Tanggal</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions && transactions.length > 0 ? (
              transactions.map((trx) => (
                <TableRow key={trx.id}>
                  <TableCell className="font-mono text-xs">{trx.id.slice(0,8)}</TableCell>
                  <TableCell className="font-medium">{trx.customers?.name}</TableCell>
                  <TableCell>Rp {trx.total_amount.toLocaleString('id-ID')}</TableCell>
                  <TableCell>
                    <Badge variant={trx.payment_status === 'Lunas' ? 'success' : trx.payment_status === 'DP' ? 'warning' : 'destructive'}>
                      {trx.payment_status}
                    </Badge>
                  </TableCell>
                  <TableCell>{new Date(trx.created_at).toLocaleDateString('id-ID')}</TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">
                  Belum ada data transaksi.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
