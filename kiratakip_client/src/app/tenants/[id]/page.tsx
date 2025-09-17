"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Button } from "@/components/ui/button"
import { useAuthStore } from "@/store/auth-store"
import { tenantApi, TenantDto } from "@/lib/api/tenant"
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
      <div className="p-6 lg:p-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => router.back()}
              >
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <div>
                <h1 className="text-3xl font-bold tracking-tight">
                  {tenant.firstName} {tenant.lastName}
                </h1>
                <div className="flex items-center text-muted-foreground mt-1">
                  <Mail className="w-4 h-4 mr-1" />
                  <span>{tenant.email}</span>
                </div>
              </div>
            </div>
            
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => router.push(`/tenants/${tenant.id}/edit`)}
              >
                <Edit className="w-4 h-4 mr-2" />
                Düzenle
              </Button>
              <Button
                variant="outline"
                onClick={handleDelete}
                className="text-destructive hover:text-destructive"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Sil
              </Button>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Main Information */}
            <div className="lg:col-span-2 space-y-6">
              {/* Personal Information */}
              <div className="rounded-lg bg-white shadow-lg p-6">
                <h2 className="text-xl font-semibold mb-4">Kişisel Bilgiler</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="flex items-center gap-3">
                    <User className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Ad Soyad</p>
                      <p className="font-medium">{tenant.firstName} {tenant.lastName}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <User className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">T.C. Kimlik No</p>
                      <p className="font-medium">{tenant.identityNumber}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Calendar className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Doğum Tarihi</p>
                      <p className="font-medium">
                        {new Date(tenant.dateOfBirth).toLocaleDateString('tr-TR')}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Contact Information */}
              <div className="rounded-lg bg-white shadow-lg p-6">
                <h2 className="text-xl font-semibold mb-4">İletişim Bilgileri</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="flex items-center gap-3">
                    <Mail className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">E-posta</p>
                      <p className="font-medium">{tenant.email}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <Phone className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Telefon</p>
                      <p className="font-medium">{tenant.phoneNumber}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Emergency Contact */}
              {(tenant.emergencyContactName || tenant.emergencyContactPhone) && (
                <div className="rounded-lg bg-white shadow-lg p-6">
                  <h2 className="text-xl font-semibold mb-4">Acil Durum İletişim</h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {tenant.emergencyContactName && (
                      <div className="flex items-center gap-3">
                        <Users className="w-5 h-5 text-muted-foreground" />
                        <div>
                          <p className="text-sm text-muted-foreground">Acil Durum Kişisi</p>
                          <p className="font-medium">{tenant.emergencyContactName}</p>
                        </div>
                      </div>
                    )}
                    
                    {tenant.emergencyContactPhone && (
                      <div className="flex items-center gap-3">
                        <Phone className="w-5 h-5 text-muted-foreground" />
                        <div>
                          <p className="text-sm text-muted-foreground">Acil Durum Telefon</p>
                          <p className="font-medium">{tenant.emergencyContactPhone}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Dates */}
              <div className="rounded-lg bg-white shadow-lg p-6">
                <h2 className="text-xl font-semibold mb-4">Tarihler</h2>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-muted-foreground">Kayıt Tarihi</p>
                    <p className="font-medium">
                      {new Date(tenant.createdAt).toLocaleDateString('tr-TR')}
                    </p>
                  </div>
                  
                  {tenant.updatedAt && (
                    <div>
                      <p className="text-sm text-muted-foreground">Son Güncelleme</p>
                      <p className="font-medium">
                        {new Date(tenant.updatedAt).toLocaleDateString('tr-TR')}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-3">
                <Button 
                  className="w-full"
                  onClick={() => router.push(`/contracts/create?tenantId=${tenant.id}`)}
                >
                  <CreditCard className="w-4 h-4 mr-2" />
                  Sözleşme Oluştur
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => router.push(`/contracts?tenantId=${tenant.id}`)}
                >
                  <Users className="w-4 h-4 mr-2" />
                  Sözleşmeleri Görüntüle
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => router.push(`/tenants/${tenant.id}/edit`)}
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Düzenle
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
