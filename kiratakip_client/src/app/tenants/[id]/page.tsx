"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Button } from "@/components/ui/button"
import { useAuthStore } from "@/store/auth-store"
import { tenantApi, type TenantDto } from "@/lib/api/tenant"
import { ArrowLeft, Edit, Trash2, Mail, Phone, User, Calendar, Users, CreditCard } from "lucide-react"

interface TenantDetailPageProps {
  params: { id: string }
}

export default function TenantDetailPage({ params }: TenantDetailPageProps) {
  const router = useRouter()
  const { token } = useAuthStore()
  const [tenant, setTenant] = useState<TenantDto | null>(null)
  const [loading, setLoading] = useState(true)
  
  const tenantId = parseInt(params.id)

  useEffect(() => {
    if (!token || !tenantId) return

    const loadTenant = async () => {
      try {
        setLoading(true)
        const data = await tenantApi.getTenantById(token, tenantId)
        setTenant(data)
      } catch (error) {
        console.error("Error loading tenant:", error)
        router.push("/tenants")
      } finally {
        setLoading(false)
      }
    }

    loadTenant()
  }, [token, tenantId, router])

  const handleDelete = async () => {
    if (!token || !tenant) return

    if (confirm("Bu kiracıyı silmek istediğinizden emin misiniz?")) {
      try {
        await tenantApi.deleteTenant(token, tenant.id)
        router.push("/tenants")
      } catch (error) {
        console.error("Error deleting tenant:", error)
        alert("Kiracı silinirken bir hata oluştu.")
      }
    }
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

  if (!tenant) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <h3 className="text-lg font-semibold">Kiracı bulunamadı</h3>
          <p className="text-muted-foreground">Bu kiracı artık mevcut değil.</p>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="p-3 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => router.back()}
                className="shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <div className="min-w-0 flex-1">
                <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight truncate">
                  {tenant.firstName} {tenant.lastName}
                </h1>
                <div className="flex items-center text-muted-foreground mt-1">
                  <Mail className="w-4 h-4 mr-1 shrink-0" />
                  <span className="text-sm sm:text-base truncate">{tenant.email}</span>
                </div>
              </div>
            </div>
            
            <div className="flex gap-2 shrink-0">
              <Button
                variant="outline"
                size="sm"
                onClick={() => router.push(`/tenants/${tenant.id}/edit`)}
                className="flex-1 sm:flex-initial"
              >
                <Edit className="w-4 h-4 mr-2" />
                <span className="hidden sm:inline">Düzenle</span>
                <span className="sm:hidden">Düzenle</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleDelete}
                className="text-destructive hover:text-destructive flex-1 sm:flex-initial"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                <span className="hidden sm:inline">Sil</span>
                <span className="sm:hidden">Sil</span>
              </Button>
            </div>
          </div>

          <div className="grid gap-4 lg:gap-6 lg:grid-cols-3">
            {/* Main Information */}
            <div className="lg:col-span-2 space-y-4 lg:space-y-6">
              {/* Personal Information */}
              <div className="bg-white rounded-lg lg:rounded-xl shadow-sm lg:shadow-lg p-4 lg:p-6">
                <h2 className="text-lg lg:text-xl font-semibold mb-3 lg:mb-4">Kişisel Bilgiler</h2>
                <div className="grid gap-3 lg:gap-4 sm:grid-cols-2">
                  <div className="flex items-start gap-3 p-3 rounded-lg bg-gray-50">
                    <User className="w-5 h-5 text-muted-foreground mt-0.5 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs lg:text-sm text-muted-foreground">Ad Soyad</p>
                      <p className="font-medium text-sm lg:text-base truncate">{tenant.firstName} {tenant.lastName}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3 p-3 rounded-lg bg-gray-50">
                    <User className="w-5 h-5 text-muted-foreground mt-0.5 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs lg:text-sm text-muted-foreground">T.C. Kimlik No</p>
                      <p className="font-medium text-sm lg:text-base truncate">{tenant.tcNumber}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Contact Information */}
              <div className="bg-white rounded-lg lg:rounded-xl shadow-sm lg:shadow-lg p-4 lg:p-6">
                <h2 className="text-lg lg:text-xl font-semibold mb-3 lg:mb-4">İletişim Bilgileri</h2>
                <div className="grid gap-3 lg:gap-4 sm:grid-cols-2">
                  <div className="flex items-start gap-3 p-3 rounded-lg bg-gray-50">
                    <Mail className="w-5 h-5 text-muted-foreground mt-0.5 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs lg:text-sm text-muted-foreground">E-posta</p>
                      <p className="font-medium text-sm lg:text-base truncate">{tenant.email}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3 p-3 rounded-lg bg-gray-50">
                    <Phone className="w-5 h-5 text-muted-foreground mt-0.5 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs lg:text-sm text-muted-foreground">Telefon</p>
                      <p className="font-medium text-sm lg:text-base truncate">{tenant.phone}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Emergency Contact */}
              {(tenant.emergencyContact) && (
                <div className="bg-white rounded-lg lg:rounded-xl shadow-sm lg:shadow-lg p-4 lg:p-6">
                  <h2 className="text-lg lg:text-xl font-semibold mb-3 lg:mb-4">Acil Durum İletişim</h2>
                  <div className="grid gap-3 lg:gap-4 sm:grid-cols-2">
                    <div className="flex items-start gap-3 p-3 rounded-lg bg-gray-50">
                      <Users className="w-5 h-5 text-muted-foreground mt-0.5 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs lg:text-sm text-muted-foreground">Acil Durum Kişisi</p>
                        <p className="font-medium text-sm lg:text-base truncate">{tenant.emergencyContact}</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-4 lg:space-y-6">
              {/* Dates */}
              <div className="bg-white rounded-lg lg:rounded-xl shadow-sm lg:shadow-lg p-4 lg:p-6">
                <h2 className="text-lg lg:text-xl font-semibold mb-3 lg:mb-4">Tarihler</h2>
                <div className="space-y-3">
                  <div className="p-3 rounded-lg bg-gray-50">
                    <p className="text-xs lg:text-sm text-muted-foreground">Kayıt Tarihi</p>
                    <p className="font-medium text-sm lg:text-base">
                      {new Date(tenant.createdAt).toLocaleDateString('tr-TR')}
                    </p>
                  </div>
                  
                  {tenant.updatedAt && (
                    <div className="p-3 rounded-lg bg-gray-50">
                      <p className="text-xs lg:text-sm text-muted-foreground">Son Güncelleme</p>
                      <p className="font-medium text-sm lg:text-base">
                        {new Date(tenant.updatedAt).toLocaleDateString('tr-TR')}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-2 lg:space-y-3">
                <Button 
                  className="w-full h-11 lg:h-10"
                  onClick={() => router.push(`/contracts/create?tenantId=${tenant.id}`)}
                >
                  <CreditCard className="w-4 h-4 mr-2" />
                  <span className="text-sm lg:text-base">Sözleşme Oluştur</span>
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full h-11 lg:h-10"
                  onClick={() => router.push(`/contracts?tenantId=${tenant.id}`)}
                >
                  <Users className="w-4 h-4 mr-2" />
                  <span className="text-sm lg:text-base">Sözleşmeleri Görüntüle</span>
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full h-11 lg:h-10"
                  onClick={() => router.push(`/tenants/${tenant.id}/edit`)}
                >
                  <Edit className="w-4 h-4 mr-2" />
                  <span className="text-sm lg:text-base">Düzenle</span>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}