"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuthStore } from "@/store/auth-store"
import { tenantApi, type CreateTenantDto } from "@/lib/api/tenant"
import { useToast } from "@/lib/hooks/use-toast"
import { ArrowLeft, Save } from "lucide-react"

export default function CreateTenantPage() {
  const router = useRouter()
  const { token } = useAuthStore()
  const toast = useToast()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState<CreateTenantDto>({
    UserId: 0,
    PropertyId: undefined,
    FirstName: "",
    LastName: "",
    TcNumber: "",
    TaxNumber: "",
    Phone: "",
    Email: "",
    CompanyName: "",
    EmergencyContact: "",
    Photo: "",
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!token) return

    // Validate required fields
    if (!formData.FirstName.trim()) {
      toast.error("Ad gereklidir", {
        description: "Lütfen kiracının adını girin."
      })
      return
    }
    if (!formData.LastName.trim()) {
      toast.error("Soyad gereklidir", {
        description: "Lütfen kiracının soyadını girin."
      })
      return
    }
    if (!formData.Email.trim()) {
      toast.error("Email gereklidir", {
        description: "Lütfen geçerli bir email adresi girin."
      })
      return
    }
    if (!formData.Phone.trim()) {
      toast.error("Telefon numarası gereklidir", {
        description: "Lütfen geçerli bir telefon numarası girin."
      })
      return
    }

    try {
      setLoading(true)
      await tenantApi.createTenant(token, formData)
      toast.success("Kiracı başarıyla oluşturuldu", {
        description: "Yeni kiracı sisteme eklendi ve kullanıcı hesabı senkronize edildi."
      })
      router.push("/tenants")
    } catch (error) {
      console.error("Error creating tenant:", error)
      if (error instanceof Error) {
        toast.error("Kiracı oluşturulurken bir hata oluştu", {
          description: error.message
        })
      } else {
        toast.error("Kiracı oluşturulurken bir hata oluştu", {
          description: "Lütfen tekrar deneyin veya sistem yöneticisiyle iletişime geçin."
        })
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <DashboardLayout>
      <div className="p-6 lg:p-8">
        <div className="max-w-4xl mx-auto">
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
              <h1 className="text-3xl font-bold tracking-tight">Yeni Kiracı Ekle</h1>
              <p className="text-muted-foreground">
                Yeni bir kiracı ekleyin ve bilgilerini kaydedin.
              </p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Personal Information */}
            <div className="rounded-lg bg-white shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4">Kişisel Bilgiler</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="firstName">Ad *</Label>
                  <Input
                    id="firstName"
                    name="FirstName"
                    value={formData.FirstName}
                    onChange={handleInputChange}
                    placeholder="Adı"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="lastName">Soyad *</Label>
                  <Input
                    id="lastName"
                    name="LastName"
                    value={formData.LastName}
                    onChange={handleInputChange}
                    placeholder="Soyadı"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="identityNumber">T.C. Kimlik No *</Label>
                  <Input
                    id="identityNumber"
                    name="TcNumber"
                    value={formData.TcNumber}
                    onChange={handleInputChange}
                    placeholder="12345678901"
                    maxLength={11}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="taxNumber">Vergi Numarası</Label>
                  <Input
                    id="taxNumber"
                    name="TaxNumber"
                    value={formData.TaxNumber || ""}
                    onChange={handleInputChange}
                    placeholder="1234567890"
                    maxLength={10}
                  />
                </div>
              </div>
            </div>

            {/* Contact Information */}
            <div className="rounded-lg bg-white shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4">İletişim Bilgileri</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="email">E-posta *</Label>
                  <Input
                    id="email"
                    name="Email"
                    type="email"
                    value={formData.Email}
                    onChange={handleInputChange}
                    placeholder="ornek@email.com"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="phoneNumber">Telefon Numarası *</Label>
                  <Input
                    id="phone"
                    name="Phone"
                    value={formData.Phone}
                    onChange={handleInputChange}
                    placeholder="+90 555 123 45 67"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Emergency Contact */}
            <div className="rounded-lg bg-white shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4">Acil Durum İletişim</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="emergencyContactName">Acil Durum Kişisi</Label>
                  <Input
                    id="emergencyContact"
                    name="EmergencyContact"
                    value={formData.EmergencyContact || ""}
                    onChange={handleInputChange}
                    placeholder="Ad Soyad"
                  />
                </div>

                <div>
                  <Label htmlFor="companyName">Şirket Adı</Label>
                  <Input
                    id="companyName"
                    name="CompanyName"
                    value={formData.CompanyName || ""}
                    onChange={handleInputChange}
                    placeholder="Şirket adı (opsiyonel)"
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
                Kiracı Ekle
              </Button>
            </div>
          </form>
        </div>
      </div>
    </DashboardLayout>
  )
}
