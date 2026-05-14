import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, Wrench, CheckCircle2, CircleDashed, ReceiptText, Banknote } from "lucide-react"
import { DashboardCharts } from "./DashboardCharts"
import { createClient } from "@/lib/supabase/server"

export default async function DashboardPage() {
  const supabase = await createClient()

  // --- 1. Basic Stats ---
  const { count: totalCustomers } = await supabase
    .from('customers')
    .select('*', { count: 'exact', head: true })

  const { count: totalServices } = await supabase
    .from('services')
    .select('*', { count: 'exact', head: true })

  const { count: servicesCompleted } = await supabase
    .from('services')
    .select('*', { count: 'exact', head: true })
    .in('status', ['Selesai', 'Sudah Diambil'])

  const { count: servicesActive } = await supabase
    .from('services')
    .select('*', { count: 'exact', head: true })
    .in('status', ['Dalam Perbaikan', 'Menunggu Sparepart', 'Dicek', 'Menunggu'])

  // --- 2. Today's Transactions & Revenue ---
  const todayStart = new Date()
  todayStart.setHours(0, 0, 0, 0)
  const todayEnd = new Date()
  todayEnd.setHours(23, 59, 59, 999)

  const { data: todayTransactionsData } = await supabase
    .from('transactions')
    .select('paid_amount')
    .gte('transaction_date', todayStart.toISOString())
    .lte('transaction_date', todayEnd.toISOString())

  const todayTransactionsCount = todayTransactionsData?.length || 0
  const todayRevenue = todayTransactionsData?.reduce((sum, t) => sum + Number(t.paid_amount || 0), 0) || 0

  // --- 3. Last 7 Days Data for Charts ---
  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6)
  sevenDaysAgo.setHours(0, 0, 0, 0)

  const { data: recentTransactions } = await supabase
    .from('transactions')
    .select('transaction_date, paid_amount')
    .gte('transaction_date', sevenDaysAgo.toISOString())

  const { data: recentServices } = await supabase
    .from('services')
    .select('created_at, status')
    .gte('created_at', sevenDaysAgo.toISOString())

  const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']
  const revenueData = []
  const serviceData = []

  // Group data day by day
  for (let i = 0; i < 7; i++) {
    const currentDay = new Date(sevenDaysAgo)
    currentDay.setDate(currentDay.getDate() + i)
    const dayStr = days[currentDay.getDay()]
    
    const dStart = new Date(currentDay)
    const dEnd = new Date(currentDay)
    dEnd.setHours(23, 59, 59, 999)

    // Calculate revenue for this day
    const dayTxs = recentTransactions?.filter(t => {
      const txDate = new Date(t.transaction_date)
      return txDate >= dStart && txDate <= dEnd
    }) || []
    const totalRev = dayTxs.reduce((sum, t) => sum + Number(t.paid_amount || 0), 0)
    revenueData.push({ name: dayStr, total: totalRev })

    // Calculate services for this day
    const daySvcs = recentServices?.filter(s => {
      const svDate = new Date(s.created_at)
      return svDate >= dStart && svDate <= dEnd
    }) || []
    const masuk = daySvcs.length
    const selesai = daySvcs.filter(s => s.status === 'Selesai' || s.status === 'Sudah Diambil').length
    serviceData.push({ name: dayStr, masuk, selesai })
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card className="bg-card border-border shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Pelanggan</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCustomers || 0}</div>
            <p className="text-xs text-muted-foreground">Orang</p>
          </CardContent>
        </Card>
        
        <Card className="bg-card border-border shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Service</CardTitle>
            <Wrench className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalServices || 0}</div>
            <p className="text-xs text-muted-foreground">Unit</p>
          </CardContent>
        </Card>

        <Card className="bg-card border-border shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Service Selesai</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{servicesCompleted || 0}</div>
            <p className="text-xs text-muted-foreground">Unit</p>
          </CardContent>
        </Card>

        <Card className="bg-card border-border shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Service Berjalan</CardTitle>
            <CircleDashed className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{servicesActive || 0}</div>
            <p className="text-xs text-muted-foreground">Dalam perbaikan</p>
          </CardContent>
        </Card>

        <Card className="bg-card border-border shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Transaksi Hari Ini</CardTitle>
            <ReceiptText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{todayTransactionsCount}</div>
            <p className="text-xs text-muted-foreground">Transaksi</p>
          </CardContent>
        </Card>

        <Card className="bg-card border-border shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pendapatan Hari Ini</CardTitle>
            <Banknote className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Rp {todayRevenue.toLocaleString('id-ID')}</div>
            <p className="text-xs text-muted-foreground">Omzet</p>
          </CardContent>
        </Card>
      </div>

      <DashboardCharts revenueData={revenueData} serviceData={serviceData} />
    </div>
  )
}
