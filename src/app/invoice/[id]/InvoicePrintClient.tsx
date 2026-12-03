"use client"

import { useEffect } from "react"
import { Wrench } from "lucide-react"

interface Invoice {
  invoice_number: string
  invoice_date: string
  transactions: {
    customers: { name: string; phone: string; address: string | null }
    services: {
      device_type: string
      device_model: string
      serial_number: string | null
      complaint: string
      status: string
    }
    payment_method: string | null
    payment_status: string
    transaction_date: string
    total_amount: number
    paid_amount: number
    change_amount: number
  }
}

export default function InvoicePrintClient({ invoice }: { invoice: Invoice }) {
  useEffect(() => {
    // Automatically trigger print dialog
    window.print()
  }, [])

  const trx = invoice.transactions
  const customer = trx.customers
  const service = trx.services

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-start border-b pb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="bg-black text-white p-1 rounded-md">
              <Wrench className="w-5 h-5" />
            </div>
            <h1 className="font-bold text-2xl tracking-tight">iCOLOR</h1>
          </div>
          <p className="text-sm text-gray-500 max-w-xs">
            Nota pembayaran layanan service
          </p>
        </div>
        <div className="text-right">
          <h2 className="text-2xl font-bold text-gray-800 uppercase tracking-wider">INVOICE</h2>
          <p className="font-medium text-gray-600 mt-1">{invoice.invoice_number}</p>
          <p className="text-sm text-gray-500">{new Date(invoice.invoice_date).toLocaleDateString('id-ID')}</p>
        </div>
      </div>

      {/* Customer Info */}
      <div className="grid grid-cols-2 gap-8">
        <div>
          <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">Tagihan Kepada:</h3>
          <div className="font-medium text-lg">{customer.name}</div>
          <div className="text-gray-600">{customer.phone}</div>
          <div className="text-gray-600">{customer.address || '-'}</div>
        </div>
        <div>
          <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">Informasi Transaksi:</h3>
          <table className="w-full text-sm">
            <tbody>
              <tr>
                <td className="text-gray-500 py-1">Metode Bayar</td>
                <td className="font-medium text-right">{trx.payment_method}</td>
              </tr>
              <tr>
                <td className="text-gray-500 py-1">Status</td>
                <td className="font-medium text-right text-green-600">{trx.payment_status}</td>
              </tr>
              <tr>
                <td className="text-gray-500 py-1">Tanggal Transaksi</td>
                <td className="font-medium text-right">{new Date(trx.transaction_date).toLocaleString('id-ID')}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Service Details */}
      <div className="mt-8">
        <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Rincian Layanan:</h3>
        <table className="w-full">
          <thead>
            <tr className="border-b-2 border-black">
              <th className="text-left py-2 font-bold w-1/2">Perangkat / Keluhan</th>
              <th className="text-right py-2 font-bold w-1/4">Status</th>
              <th className="text-right py-2 font-bold w-1/4">Biaya</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b">
              <td className="py-4">
                <div className="font-bold">{service.device_type} - {service.device_model}</div>
                <div className="text-sm text-gray-500 mt-1">SN: {service.serial_number || '-'}</div>
                <div className="text-sm text-gray-600 mt-2 bg-gray-50 p-2 rounded">{service.complaint}</div>
              </td>
              <td className="text-right py-4 font-medium">{service.status}</td>
              <td className="text-right py-4 font-bold">Rp {trx.total_amount.toLocaleString('id-ID')}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Totals */}
      <div className="flex justify-end mt-4">
        <div className="w-1/2">
          <table className="w-full text-right">
            <tbody>
              <tr className="border-b">
                <td className="py-2 text-gray-600 font-medium w-1/2">Total Tagihan</td>
                <td className="py-2 font-bold text-lg">Rp {trx.total_amount.toLocaleString('id-ID')}</td>
              </tr>
              <tr className="border-b">
                <td className="py-2 text-gray-600 font-medium">Jumlah Dibayar</td>
                <td className="py-2 font-bold">Rp {trx.paid_amount.toLocaleString('id-ID')}</td>
              </tr>
              <tr>
                <td className="py-2 text-gray-600 font-medium">Kembalian</td>
                <td className="py-2 font-bold text-gray-800">Rp {trx.change_amount.toLocaleString('id-ID')}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-16 pt-8 border-t text-center text-sm text-gray-500">
        <p>Terima kasih atas kepercayaan Anda menggunakan layanan kami.</p>
        <p>Garansi service berlaku selama 30 hari sejak tanggal pengambilan unit.</p>
        <div className="no-print mt-8">
          <button onClick={() => window.print()} className="bg-black text-white px-6 py-2 rounded-md font-medium hover:bg-gray-800">
            Cetak Ulang Nota
          </button>
        </div>
      </div>
    </div>
  )
}
