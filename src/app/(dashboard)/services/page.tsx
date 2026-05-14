import { createClient } from "@/lib/supabase/server"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { Plus, Eye } from "lucide-react"

function getStatusBadge(status: string) {
  switch (status) {
    case 'Selesai':
    case 'Sudah Diambil':
      return <Badge variant="success">{status}</Badge>
    case 'Menunggu':
    case 'Menunggu Sparepart':
      return <Badge variant="warning">{status}</Badge>
    case 'Dalam Perbaikan':
    case 'Dicek':
      return <Badge variant="default">{status}</Badge>
    case 'Dibatalkan':
      return <Badge variant="destructive">{status}</Badge>
    default:
      return <Badge variant="outline">{status}</Badge>
  }
}

export default async function ServicesPage() {
  const supabase = await createClient()
  
  const { data: services } = await supabase
    .from('services')
    .select('*, customers(name)')
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Data Service</h1>
        <Button asChild>
          <Link href="/services/create">
            <Plus className="mr-2 h-4 w-4" /> Tambah Service
          </Link>
        </Button>
      </div>

      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Pelanggan</TableHead>
              <TableHead>Perangkat</TableHead>
              <TableHead>Keluhan</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Tanggal</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {services && services.length > 0 ? (
              services.map((service) => (
                <TableRow key={service.id}>
                  <TableCell className="font-medium">{service.customers?.name || '-'}</TableCell>
                  <TableCell>
                    {service.device_type} - {service.device_model}
                    <div className="text-xs text-muted-foreground">{service.serial_number}</div>
                  </TableCell>
                  <TableCell className="max-w-[200px] truncate">{service.complaint}</TableCell>
                  <TableCell>{getStatusBadge(service.status)}</TableCell>
                  <TableCell>{new Date(service.created_at).toLocaleDateString('id-ID')}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/services/${service.id}`}>
                        <Eye className="w-4 h-4 mr-1" /> Detail
                      </Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  Belum ada data service.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
