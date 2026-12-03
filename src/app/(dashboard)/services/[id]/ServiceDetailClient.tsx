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
import { Textarea } from "@/components/ui/textarea"
import { Select } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const updateSchema = z.object({
  status: z.enum(['Menunggu', 'Dicek', 'Dalam Perbaikan', 'Menunggu Sparepart', 'Selesai', 'Sudah Diambil', 'Dibatalkan']),
  technician_note: z.string().optional(),
  final_price: z.string().optional(),
})

type UpdateFormValues = z.infer<typeof updateSchema>

interface ServiceDetail {
  id: string
  customer_id: string | null
  status: UpdateFormValues["status"]
  technician_note: string | null
  final_price: number | null
  estimated_price: number | null
  customers: { name: string; phone: string } | null
  device_type: string
  device_model: string
  serial_number: string | null
  complaint: string
}

export default function ServiceDetailClient({ service }: { service: ServiceDetail }) {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit } = useForm<UpdateFormValues>({
    resolver: zodResolver(updateSchema),
    defaultValues: {
      status: service.status,
      technician_note: service.technician_note || "",
      final_price: service.final_price?.toString() || service.estimated_price?.toString() || "",
    }
  })

  const onSubmit = async (data: UpdateFormValues) => {
    setLoading(true)
    const payload = {
      ...data,
      final_price: data.final_price ? parseFloat(data.final_price) : null,
    }
    
    await supabase.from("services").update(payload).eq("id", service.id)
    router.refresh()
    setLoading(false)
  }

  const handleCreateTransaction = async () => {
    setLoading(true)
    const { data: trx } = await supabase.from("transactions").insert({
      service_id: service.id,
      customer_id: service.customer_id,
      total_amount: service.final_price || service.estimated_price || 0,
      paid_amount: 0,
    }).select().single()
    
    if (trx) {
      router.push(`/transactions/${trx.id}`)
    }
    setLoading(false)
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Informasi Pelanggan & Perangkat</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <div className="text-sm text-muted-foreground">Pelanggan</div>
            <div className="font-medium">{service.customers?.name ?? "-"}</div>
            <div className="text-sm">{service.customers?.phone ?? "-"}</div>
          </div>
          <div>
            <div className="text-sm text-muted-foreground">Perangkat</div>
            <div className="font-medium">{service.device_type} - {service.device_model}</div>
            <div className="text-sm">SN: {service.serial_number || '-'}</div>
          </div>
          <div>
            <div className="text-sm text-muted-foreground">Keluhan</div>
            <div className="font-medium p-2 bg-muted rounded-md mt-1">{service.complaint}</div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Update Status</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="status">Status Service</Label>
              <Select id="status" {...register("status")}>
                <option value="Menunggu">Menunggu</option>
                <option value="Dicek">Dicek</option>
                <option value="Dalam Perbaikan">Dalam Perbaikan</option>
                <option value="Menunggu Sparepart">Menunggu Sparepart</option>
                <option value="Selesai">Selesai</option>
                <option value="Sudah Diambil">Sudah Diambil</option>
                <option value="Dibatalkan">Dibatalkan</option>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="technician_note">Catatan Teknisi</Label>
              <Textarea id="technician_note" {...register("technician_note")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="final_price">Biaya Akhir (Rp)</Label>
              <Input id="final_price" type="number" {...register("final_price")} />
            </div>
            <Button type="submit" disabled={loading} className="w-full">
              Update Data
            </Button>
          </form>

          {service.status === "Selesai" && (
            <div className="mt-6 pt-6 border-t border-border">
              <Button variant="secondary" className="w-full" onClick={handleCreateTransaction} disabled={loading}>
                Buat Transaksi Pembayaran
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
