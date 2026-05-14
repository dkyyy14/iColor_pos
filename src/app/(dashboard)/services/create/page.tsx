"use client"

import { useState, useEffect } from "react"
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
import Link from "next/link"

const serviceSchema = z.object({
  customer_id: z.string().uuid("Pilih pelanggan"),
  device_type: z.string().min(1, "Jenis perangkat wajib diisi"),
  device_model: z.string().min(1, "Model perangkat wajib diisi"),
  serial_number: z.string().optional(),
  complaint: z.string().min(5, "Keluhan minimal 5 karakter"),
  estimated_price: z.string().optional(),
})

type ServiceFormValues = z.infer<typeof serviceSchema>

export default function CreateServicePage() {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [customers, setCustomers] = useState<{ id: string; name: string }[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchCustomers() {
      const { data } = await supabase.from("customers").select("id, name").order("name")
      if (data) setCustomers(data)
    }
    fetchCustomers()
  }, [supabase])

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ServiceFormValues>({
    resolver: zodResolver(serviceSchema),
  })

  const onSubmit = async (data: ServiceFormValues) => {
    setLoading(true)
    setError(null)
    
    const payload = {
      ...data,
      estimated_price: data.estimated_price ? parseFloat(data.estimated_price) : null,
    }

    const { error: dbError } = await supabase.from("services").insert(payload)
    
    if (dbError) {
      setError(dbError.message)
      setLoading(false)
    } else {
      router.push("/services")
      router.refresh()
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Tambah Service Baru</h1>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Data Perangkat dan Keluhan</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {error && (
              <div className="p-3 text-sm bg-destructive/10 text-destructive border border-destructive/20 rounded-md">
                {error}
              </div>
            )}
            
            <div className="space-y-2">
              <Label htmlFor="customer_id">Pelanggan</Label>
              <Select id="customer_id" {...register("customer_id")}>
                <option value="">-- Pilih Pelanggan --</option>
                {customers.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </Select>
              {errors.customer_id && <p className="text-sm text-destructive">{errors.customer_id.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="device_type">Jenis Perangkat</Label>
                <Select id="device_type" {...register("device_type")}>
                  <option value="">-- Pilih --</option>
                  <option value="iPhone">iPhone</option>
                  <option value="iPad">iPad</option>
                  <option value="MacBook">MacBook</option>
                  <option value="iMac">iMac</option>
                  <option value="Apple Watch">Apple Watch</option>
                </Select>
                {errors.device_type && <p className="text-sm text-destructive">{errors.device_type.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="device_model">Model Perangkat</Label>
                <Input id="device_model" {...register("device_model")} placeholder="Contoh: iPhone 13 Pro" />
                {errors.device_model && <p className="text-sm text-destructive">{errors.device_model.message}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="serial_number">Nomor Seri (Opsional)</Label>
              <Input id="serial_number" {...register("serial_number")} placeholder="SN Perangkat" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="complaint">Keluhan</Label>
              <Textarea id="complaint" {...register("complaint")} placeholder="Deskripsikan masalah yang dialami" />
              {errors.complaint && <p className="text-sm text-destructive">{errors.complaint.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="estimated_price">Estimasi Biaya (Opsional)</Label>
              <Input id="estimated_price" type="number" {...register("estimated_price")} placeholder="Contoh: 1500000" />
            </div>

            <div className="flex gap-4 pt-4">
              <Button type="submit" disabled={loading}>
                {loading ? "Menyimpan..." : "Simpan"}
              </Button>
              <Button type="button" variant="outline" asChild>
                <Link href="/services">Batal</Link>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
