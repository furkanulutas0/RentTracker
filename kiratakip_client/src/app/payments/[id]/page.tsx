"use client"

import React, { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Button } from "@/components/ui/button"
import { useAuthStore } from "@/store/auth-store"
import { paymentApi, type PaymentDto, PaymentStatus, PaymentMethod } from "@/lib/api/payment"
import { useToast } from "@/lib/hooks/use-toast"
import { 
  ArrowLeft, 
  Edit, 
  Trash2, 
  MapPin, 
  User, 
  Calendar, 
  CreditCard, 
  FileText, 
  CheckCircle, 
  ExternalLink, 
  DollarSign,
  Building,
  Hash,
  Clock,
  AlertCircle
} from "lucide-react"

const statusColors = {
  [PaymentStatus.Pending]: "bg-yellow-100 text-yellow-800",
  [PaymentStatus.Paid]: "bg-green-100 text-green-800",
  [PaymentStatus.Late]: "bg-red-100 text-red-800",
  [PaymentStatus.Partial]: "bg-orange-100 text-orange-800",
}

const statusLabels = {
  [PaymentStatus.Pending]: "Bekliyor",
  [PaymentStatus.Paid]: "Ödendi",
  [PaymentStatus.Late]: "Gecikmiş",
  [PaymentStatus.Partial]: "Kısmi",
}

const methodLabels = {
  [PaymentMethod.BankTransfer]: "Banka Havalesi",
  [PaymentMethod.Cash]: "Nakit",
  [PaymentMethod.Other]: "Belirlenmemiş",
}

interface PaymentDetailPageProps {
  params: Promise<{ id: string }>
}

export default function PaymentDetailPage({ params }: PaymentDetailPageProps) {
  const router = useRouter()
  const { token } = useAuthStore()
  const toast = useToast()
  const [payment, setPayment] = useState<PaymentDto | null>(null)
  const [loading, setLoading] = useState(true)
  
  const resolvedParams = React.use(params)
  const paymentId = parseInt(resolvedParams.id)

  useEffect(() => {
    if (!token || !paymentId) return

    const loadPayment = async () => {
      try {
        setLoading(true)
        const data = await paymentApi.getPaymentById(token, paymentId)
        setPayment(data)
      } catch (error) {
        console.error("Error loading payment:", error)
        router.push("/payments")
      } finally {
        setLoading(false)
      }
    }

    loadPayment()
  }, [token, paymentId, router])

  const handleDelete = async () => {
    if (!token || !payment) return

    if (confirm(`${payment.tenantName} - ${payment.propertyTitle} ödemesini silmek istediğinizden emin misiniz?`)) {
      try {
        await paymentApi.deletePayment(token, payment.id)
        toast.success("Ödeme başarıyla silindi", {
          description: "Ödeme listesine yönlendiriliyorsunuz."
        })
        router.push("/payments")
      } catch (error) {
        console.error("Error deleting payment:", error)
        toast.error("Ödeme silinirken bir hata oluştu", {
          description: "Lütfen tekrar deneyin veya sistem yöneticisiyle iletişime geçin."
        })
      }
    }
  }

  const handleMarkAsPaid = async () => {
    if (!token || !payment) return

    // Ask for payment method when marking as paid
    const paymentMethod = prompt(
      `Ödeme yöntemi seçiniz:\n1 - Banka Havalesi\n2 - Nakit\n3 - Diğer\n\nSeçiminizi giriniz (1, 2, veya 3):`
    );

    if (!paymentMethod || !['1', '2', '3'].includes(paymentMethod)) {
      return; // User cancelled or invalid selection
    }

    const methodMap = {
      '1': PaymentMethod.BankTransfer,
      '2': PaymentMethod.Cash,
      '3': PaymentMethod.Other,
    };

    const selectedMethod = methodMap[paymentMethod as '1' | '2' | '3'];

    if (confirm(`${payment.tenantName} - ${payment.propertyTitle} ödemesini ödendi olarak işaretlemek istediğinizden emin misiniz?`)) {
      try {
        await paymentApi.updatePayment(token, payment.id, {
          status: PaymentStatus.Paid,
          paymentDate: new Date().toISOString().split('T')[0], // Today's date
          paymentMethod: selectedMethod, // Set the actual payment method used
        })
        // Reload payment to get updated status
        const updatedPayment = await paymentApi.getPaymentById(token, payment.id)
        setPayment(updatedPayment)
        toast.success("Ödeme başarıyla ödendi olarak işaretlendi", {
          description: "Ödeme durumu ve yöntemi güncellendi."
        })
      } catch (error) {
        console.error("Error marking payment as paid:", error)
        toast.error("Ödeme durumu güncellenirken bir hata oluştu", {
          description: "Lütfen tekrar deneyin veya sistem yöneticisiyle iletişime geçin."
        })
      }
    }
  }

  const calculateOverdueDays = (dueDate: string) => {
    const today = new Date()
    const due = new Date(dueDate)
    const diffTime = today.getTime() - due.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays > 0 ? diffDays : 0
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </DashboardLayout>
    )
  }

  if (!payment) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <h3 className="text-lg font-semibold">Ödeme bulunamadı</h3>
          <p className="text-muted-foreground">Bu ödeme artık mevcut değil.</p>
        </div>
      </DashboardLayout>
    )
  }

  const overdueDays = calculateOverdueDays(payment.dueDate)

  return (
    <DashboardLayout>
      <div className="p-6 lg:p-8 space-y-6">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => router.back()}
                className="text-gray-600 hover:text-gray-800 hover:bg-gray-100 transition-colors duration-200"
              >
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <CreditCard className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold tracking-tight">Ödeme Detayları</h1>
                  <div className="flex items-center text-muted-foreground mt-1">
                    <Hash className="w-4 h-4 mr-1" />
                    <span>Ödeme #{payment.id}</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex gap-2">
              {(payment.status === PaymentStatus.Pending || payment.status === PaymentStatus.Late || payment.status === PaymentStatus.Partial) && (
                <Button
                  onClick={handleMarkAsPaid}
                  className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white shadow-lg hover:shadow-xl transition-all duration-200"
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Ödendi İşaretle
                </Button>
              )}
              
              <Button
                variant="outline"
                onClick={() => router.push(`/payments/${payment.id}/edit`)}
                className="text-orange-700 hover:bg-orange-50 hover:text-orange-800 transition-all duration-200 shadow-sm"
              >
                <Edit className="w-4 h-4 mr-2" />
                Düzenle
              </Button>
              
              <Button
                variant="outline"
                onClick={handleDelete}
                className="text-red-700 hover:bg-red-50 hover:text-red-800 transition-all duration-200 shadow-sm"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Sil
              </Button>
            </div>
          </div>

          {/* Status and Method Badges */}
          <div className="mb-6 flex items-center gap-3">
            <div className="flex items-center gap-2">
              {payment.status === PaymentStatus.Paid ? <CheckCircle className="w-4 h-4" /> :
               payment.status === PaymentStatus.Late ? <AlertCircle className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
              <span className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium ${statusColors[payment.status]}`}>
                {statusLabels[payment.status]}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-blue-600" />
              <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                {methodLabels[payment.paymentMethod]}
              </span>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Main Information */}
            <div className="lg:col-span-2 space-y-6">
              {/* Contract Information */}
              <div className="rounded-lg bg-white shadow-lg p-6">
                <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <Building className="w-5 h-5 text-primary" />
                  Sözleşme Bilgileri
                </h2>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Mülk</p>
                      <p className="font-medium text-lg">{payment.propertyTitle}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <User className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Kiracı</p>
                      <p className="font-medium text-lg">{payment.tenantName}</p>
                      <p className="text-sm text-muted-foreground">{payment.tenantEmail}</p>
                    </div>
                  </div>
                </div>
                
                <div className="mt-6">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => router.push(`/contracts/${payment.contractId}`)}
                    className="text-blue-700 hover:bg-blue-50 hover:text-blue-800 transition-all duration-200 shadow-sm"
                  >
                    <ExternalLink className="w-4 h-4 mr-2" />
                    Sözleşme Detayları
                  </Button>
                </div>
              </div>

              {/* Payment Details */}
              <div className="rounded-lg bg-white shadow-lg p-6">
                <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-primary" />
                  Ödeme Detayları
                </h2>
                <div className="grid gap-6 sm:grid-cols-2">
                  <div className="flex items-center gap-3">
                    <Calendar className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Vade Tarihi</p>
                      <p className="font-medium text-lg">
                        {new Date(payment.dueDate).toLocaleDateString('tr-TR')}
                      </p>
                    </div>
                  </div>

                  {payment.status === PaymentStatus.Paid && payment.paymentDate && (
                    <div className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      <div>
                        <p className="text-sm text-muted-foreground">Ödeme Tarihi</p>
                        <p className="font-medium text-lg text-green-600">
                          {new Date(payment.paymentDate).toLocaleDateString('tr-TR')}
                        </p>
                      </div>
                    </div>
                  )}

                  {payment.status === PaymentStatus.Late && overdueDays > 0 && (
                    <div className="flex items-center gap-3">
                      <AlertCircle className="w-5 h-5 text-red-600" />
                      <div>
                        <p className="text-sm text-muted-foreground">Gecikme</p>
                        <p className="font-medium text-lg text-red-600">
                          {overdueDays} gün gecikmiş
                        </p>
                      </div>
                    </div>
                  )}

                  {payment.transactionId && (
                    <div className="flex items-center gap-3">
                      <Hash className="w-5 h-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm text-muted-foreground">İşlem ID</p>
                        <p className="font-medium font-mono">{payment.transactionId}</p>
                      </div>
                    </div>
                  )}
                </div>

                {payment.description && (
                  <div className="mt-6">
                    <p className="text-sm text-muted-foreground mb-2">Açıklama</p>
                    <div className="bg-gray-50 rounded-lg p-4 shadow-sm">
                      <p className="text-sm">{payment.description}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Amount Info */}
              <div className="rounded-lg bg-white shadow-lg p-6">
                <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  Tutar Bilgileri
                </h2>
                <div className="space-y-4">
                  <div className="text-center p-4 bg-primary/5 rounded-lg shadow-sm">
                    <p className="text-sm text-muted-foreground mb-1">Ödeme Tutarı</p>
                    <p className="text-3xl font-bold text-primary">
                      ₺{(payment.amount || 0).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>

              {/* Payment Status */}
              <div className="rounded-lg bg-white shadow-lg p-6">
                <h2 className="text-xl font-semibold mb-4">Durum Bilgisi</h2>
                <div className="space-y-4">
                  <div className="text-center p-4 rounded-lg shadow-sm bg-gray-50">
                    <div className="flex items-center justify-center mb-2">
                      {payment.status === PaymentStatus.Paid ? <CheckCircle className="w-6 h-6 text-green-600" /> :
                       payment.status === PaymentStatus.Late ? <AlertCircle className="w-6 h-6 text-red-600" /> : 
                       <Clock className="w-6 h-6 text-yellow-600" />}
                    </div>
                    <p className={`text-lg font-semibold ${
                      payment.status === PaymentStatus.Paid 
                        ? "text-green-600" 
                        : payment.status === PaymentStatus.Late
                        ? "text-red-600"
                        : payment.status === PaymentStatus.Pending
                        ? "text-yellow-600"
                        : "text-gray-600"
                    }`}>
                      {statusLabels[payment.status]}
                    </p>
                  </div>
                </div>
              </div>

              {/* Dates */}
              <div className="rounded-lg bg-white shadow-lg p-6">
                <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-primary" />
                  Tarihler
                </h2>
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                    <p className="text-sm text-muted-foreground">Oluşturulma</p>
                    <p className="font-medium">
                      {new Date(payment.createdAt).toLocaleDateString('tr-TR')}
                    </p>
                  </div>
                  
                  {payment.updatedAt && (
                    <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                      <p className="text-sm text-muted-foreground">Son Güncelleme</p>
                      <p className="font-medium">
                        {new Date(payment.updatedAt).toLocaleDateString('tr-TR')}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="space-y-3">
                {(payment.status === PaymentStatus.Pending || payment.status === PaymentStatus.Late || payment.status === PaymentStatus.Partial) && (
                  <Button 
                    className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white shadow-lg hover:shadow-xl transition-all duration-200"
                    onClick={handleMarkAsPaid}
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Ödendi İşaretle
                  </Button>
                )}
                <Button 
                  variant="outline" 
                  className="w-full text-orange-700 hover:bg-orange-50 hover:text-orange-800 transition-all duration-200 shadow-sm"
                  onClick={() => router.push(`/payments/${payment.id}/edit`)}
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Ödeme Düzenle
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full text-blue-700 hover:bg-blue-50 hover:text-blue-800 transition-all duration-200 shadow-sm"
                  onClick={() => router.push(`/payments?contractId=${payment.contractId}`)}
                >
                  <CreditCard className="w-4 h-4 mr-2" />
                  Sözleşme Ödemeleri
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
