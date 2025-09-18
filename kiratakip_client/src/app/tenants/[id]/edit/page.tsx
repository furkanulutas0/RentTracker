"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuthStore } from "@/store/auth-store"
import { tenantApi, type CreateTenantDto, type TenantDto } from "@/lib/api/tenant"
import { ArrowLeft, Save } from "lucide-react"

interface EditTenantPageProps {
  params: { id: string }
}

export default function EditTenantPage({ params }: EditTenantPageProps) {
  const router = useRouter()
  const { token } = useAuthStore()
  const [loading, setLoading] = useState(false)
  const [initialLoading, setInitialLoading] = useState(true)
  const [formData, setFormData] = useState<CreateTenantDto>({
    userId: 0,
    propertyId: 0,
    firstName: "",
    lastName: "",
    tcNumber: "",
    taxNumber: "",
    phone: "",
    email: "",
    companyName: "",
    emergencyContact: "",
    photo: "",
  })
  
  const tenantId = parseInt(params.id)

  useEffect(() => {
    if (!token || !tenantId) return

    const loadTenant = async () => {
      try {
        setInitialLoading(true)
        const tenant = await tenantApi.getTenantById(token, tenantId)
        
        // Convert TenantDto to CreateTenantDto format
        setFormData({
          userId: tenant.userId,
          propertyId: tenant.propertyId,
          firstName: tenant.firstName,
          lastName: tenant.lastName,
          tcNumber: tenant.tcNumber,
          taxNumber: tenant.taxNumber,
          phone: tenant.phone,
          email: tenant.email,
          companyName: tenant.companyName,
          emergencyContact: tenant.emergencyContact,
          photo: tenant.photo,
        })
      } catch (error) {
        console.error("Error loading tenant:", error)
        router.push("/tenants")
      } finally {
        setInitialLoading(false)
      }
    }

    loadTenant()
  }, [token, tenantId, router])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!token) return

    try {
      setLoading(true)
      await tenantApi.updateTenant(token, tenantId, formData)
      router.push(`/tenants/${tenantId}`)
    } catch (error) {
      console.error("Error updating tenant:", error)
      alert("Kiracı güncellenirken bir hata oluştu.")
    } finally {
      setLoading(false)
    }
  }

  if (initialLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex items-center gap-4 mb-6">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.back()}
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Kiracı Düzenle</h1>
              <p className="text-muted-foreground">
                Kiracı bilgilerini güncelleyin.
              </p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-8 max-w-3xl mx-auto">
            {/* Personal Information */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4">Kişisel Bilgiler</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="firstName">Ad *</Label>
                  <Input
                    id="firstName"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    placeholder="Adı"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="lastName">Soyad *</Label>
                  <Input
                    id="lastName"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    placeholder="Soyadı"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="identityNumber">T.C. Kimlik No *</Label>
                  <Input
                    id="identityNumber"
                    name="identityNumber"
                    value={formData.tcNumber}
                    onChange={handleInputChange}
                    placeholder="12345678901"
                    maxLength={11}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="dateOfBirth">Doğum Tarihi *</Label>
                  <Input
                    id="dateOfBirth"
                    name="dateOfBirth"
                    type="date"
                    value={formData.taxNumber}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>
            </div>

            {/* Contact Information */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4">İletişim Bilgileri</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="email">E-posta *</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="ornek@email.com"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="phoneNumber">Telefon Numarası *</Label>
                  <Input
                    id="phoneNumber"
                    name="phoneNumber"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="+90 555 123 45 67"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Emergency Contact */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4">Acil Durum İletişim</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="emergencyContactName">Acil Durum Kişisi</Label>
                  <Input
                    id="emergencyContactName"
                    name="emergencyContactName"
                    value={formData.emergencyContact || ""}
                    onChange={handleInputChange}
                    placeholder="Ad Soyad"
                  />
                </div>

                <div>
                  <Label htmlFor="emergencyContactPhone">Acil Durum Telefon</Label>
                  <Input
                    id="emergencyContactPhone"
                    name="emergencyContactPhone"
                    value={formData.emergencyContact || ""}
                    onChange={handleInputChange}
                    placeholder="+90 555 123 45 67"
                  />
                </div>
              </div>
            </div>

            {/* Submit */}
            <div className="flex gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
                disabled={loading}
              >
                İptal
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2"
              >
                {loading ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                ) : (
                  <Save className="w-4 h-4" />
                )}
                Değişiklikleri Kaydet
              </Button>
            </div>
          </form>
        </div>
      </div>
    </DashboardLayout>
  )
}