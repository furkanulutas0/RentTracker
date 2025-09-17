"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuthStore } from "@/store/auth-store"
import { propertyApi, type CreatePropertyDto } from "@/lib/api/property"
import { useToast } from "@/lib/hooks/use-toast"
import { ArrowLeft, Save } from "lucide-react"

const propertyTypes = [
  { value: 0, label: "Mağaza" },     // Shop
  { value: 1, label: "Ofis" },      // Office  
  { value: 2, label: "Depo" },      // Warehouse
  { value: 3, label: "Daire" }      // Apartment
]

const propertyStatuses = [
  { value: 0, label: "Müsait" },        // Available
  { value: 1, label: "Kiralanmış" },    // Rented
  { value: 2, label: "Boş" },           // Empty
  { value: 3, label: "Bakımda" }        // Maintenance
]



export default function CreatePropertyPage() {
  const router = useRouter()
  const { token, user } = useAuthStore()
  const toast = useToast()
  const [loading, setLoading] = useState(false)
  const [navigatingBack, setNavigatingBack] = useState(false)
  const [formData, setFormData] = useState<CreatePropertyDto>({
    Title: "",
    Description: "",
    Address: "",
    PropertyType: 3, // Default to Apartment
    AreaSqm: 0,
    Floor: 0,
    Status: 0,      // Default to Available
    Photos: "[]",   // JSON string representation of empty array
    OwnerId: user?.id || 0,
  })

  // Update ownerId when user changes
  useEffect(() => {
    if (user?.id) {
      setFormData(prev => ({ ...prev, OwnerId: user.id }))
    }
  }, [user?.id])

  const handleNavigation = async (path: string) => {
    setNavigatingBack(true)
    router.push(path)
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target
    
    if (type === "checkbox") {
      const checked = (e.target as HTMLInputElement).checked
      setFormData(prev => ({ ...prev, [name]: checked }))
    } else if (type === "number") {
      const numValue = value === "" ? undefined : Number(value)
      setFormData(prev => ({ ...prev, [name]: numValue }))
    } else {
      setFormData(prev => ({ ...prev, [name]: value }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!token) return

    // Validate required fields
    if (!formData.Title.trim()) {
      toast.error("Mülk başlığı gereklidir", {
        description: "Lütfen mülk için bir başlık girin."
      })
      return
    }
    if (!formData.Address.trim()) {
      toast.error("Adres gereklidir", {
        description: "Lütfen mülkün adresini girin."
      })
      return
    }
    if (formData.AreaSqm <= 0) {
      toast.error("Geçerli bir alan değeri giriniz", {
        description: "Alan 0'dan büyük bir değer olmalıdır."
      })
      return
    }
    if (!formData.OwnerId) {
      toast.error("Kullanıcı bilgisi eksik", {
        description: "Lütfen çıkış yapıp tekrar giriş yapın."
      })
      return
    }

    try {
      setLoading(true)
      await propertyApi.createProperty(token, formData)
      toast.success("Mülk başarıyla oluşturuldu", {
        description: "Yeni mülk emlak portföyünüze eklendi."
      })
      router.push("/properties")
    } catch (error) {
      console.error("Error creating property:", error)
      if (error instanceof Error) {
        toast.error("Mülk oluşturulurken bir hata oluştu", {
          description: error.message
        })
      } else {
        toast.error("Mülk oluşturulurken bir hata oluştu", {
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
              onClick={() => handleNavigation("/properties")}
              disabled={navigatingBack}
            >
              {navigatingBack ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
              ) : (
                <ArrowLeft className="w-4 h-4" />
              )}
            </Button>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Yeni Mülk Ekle</h1>
              <p className="text-muted-foreground">
                Emlak portföyünüze yeni bir mülk ekleyin.
              </p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Basic Information */}
            <div className="rounded-lg bg-white shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4">Temel Bilgiler</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Label htmlFor="title">Mülk Başlığı *</Label>
                  <Input
                    id="title"
                    name="Title"
                    value={formData.Title}
                    onChange={handleInputChange}
                    placeholder="Örn: Merkezi Konumda 3+1 Daire"
                    
                  />
                </div>
                
                <div className="sm:col-span-2">
                  <Label htmlFor="description">Açıklama</Label>
                  <textarea
                    id="description"
                    name="Description"
                    value={formData.Description || ""}
                    onChange={handleInputChange}
                    placeholder="Mülk hakkında detaylı açıklama..."
                    className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  />
                </div>

                <div>
                  <Label htmlFor="propertyType">Mülk Tipi *</Label>
                  <select
                    id="propertyType"
                    name="PropertyType"
                    value={formData.PropertyType}
                    onChange={handleInputChange}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    
                  >
                    {propertyTypes.map(type => (
                      <option key={type.value} value={type.value}>{type.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <Label htmlFor="status">Mülk Durumu *</Label>
                  <select
                    id="status"
                    name="Status"
                    value={formData.Status}
                    onChange={handleInputChange}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    
                  >
                    {propertyStatuses.map(status => (
                      <option key={status.value} value={status.value}>{status.label}</option>
                    ))}
                  </select>
                </div>

              </div>
            </div>

            {/* Location */}
            <div className="rounded-lg bg-white shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4">Konum Bilgileri</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Label htmlFor="address">Adres *</Label>
                  <Input
                    id="address"
                    name="Address"
                    value={formData.Address}
                    onChange={handleInputChange}
                    placeholder="Tam adres bilgisi"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Property Details */}
            <div className="rounded-lg bg-white shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4">Mülk Detayları</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <Label htmlFor="areaSqm">Alan (m²) *</Label>
                  <Input
                    id="areaSqm"
                    name="AreaSqm"
                    type="number"
                    value={formData.AreaSqm || ""}
                    onChange={handleInputChange}
                    min="1"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="floor">Bulunduğu Kat</Label>
                  <Input
                    id="floor"
                    name="Floor"
                    type="number"
                    value={formData.Floor || ""}
                    onChange={handleInputChange}
                    placeholder="Zemin kat için 0"
                  />
                </div>
              </div>
            </div>

            {/* Submit */}
            <div className="flex gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => handleNavigation("/properties")}
                disabled={loading || navigatingBack}
              >
                {navigatingBack ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
                ) : null}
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
                Mülk Ekle
              </Button>
            </div>
          </form>
        </div>
      </div>
    </DashboardLayout>
  )
}
