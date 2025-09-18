"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuthStore } from "@/store/auth-store"
import { propertyApi, type CreatePropertyDto, type PropertyDto } from "@/lib/api/property"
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

interface EditPropertyPageProps {
  params: { id: string }
}

export default function EditPropertyPage({ params }: EditPropertyPageProps) {
  const router = useRouter()
  const { token } = useAuthStore()
  const [loading, setLoading] = useState(false)
  const [initialLoading, setInitialLoading] = useState(true)
  const [navigatingBack, setNavigatingBack] = useState(false)
  const [formData, setFormData] = useState<CreatePropertyDto>({
    title: "",
    description: "",
    address: "",
    propertyType: 3, // Default to Apartment
    areaSqm: 0,
    floor: 0,
    status: 0,      // Default to Available
    photos: "[]",   // JSON string representation of empty array
    ownerId: 0,     // Will be set when loading property
  })
  
  const propertyId = parseInt(params.id)

  useEffect(() => {
    if (!token || !propertyId) return

    const loadProperty = async () => {
      try {
        setInitialLoading(true)
        const property = await propertyApi.getPropertyById(token, propertyId)
        
        // Convert PropertyDto to CreatePropertyDto format
        setFormData({
          title: property.title,
          description: property.description || "",
          address: property.address,
          propertyType: typeof property.propertyType === 'string' ? parseInt(property.propertyType) : property.propertyType,
          areaSqm: property.areaSqm,
          floor: 0, // Set default if not available in PropertyDto
          status: typeof property.status === 'string' ? parseInt(property.status) : property.status,
          photos: JSON.stringify(property.photos || []),
          ownerId: property.ownerId,
        })
      } catch (error) {
        console.error("Error loading property:", error)
        router.push("/properties")
      } finally {
        setInitialLoading(false)
      }
    }

    loadProperty()
  }, [token, propertyId, router])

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
    if (!formData.title.trim()) {
      alert("Mülk başlığı gereklidir.")
      return
    }
    if (!formData.address.trim()) {
      alert("Adres gereklidir.")
      return
    }
    if (formData.areaSqm <= 0) {
      alert("Geçerli bir alan değeri giriniz.")
      return
    }

    try {
      setLoading(true)
      await propertyApi.updateProperty(token, propertyId, formData)
      router.push(`/properties/${propertyId}`)
    } catch (error) {
      console.error("Error updating property:", error)
      if (error instanceof Error) {
        alert(`Mülk güncellenirken bir hata oluştu: ${error.message}`)
      } else {
        alert("Mülk güncellenirken bir hata oluştu.")
      }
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
        <div className="max-w-8xl mx-auto">
          {/* Header */}
          <div className="flex items-center gap-4 mb-6">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => handleNavigation(`/properties/${propertyId}`)}
              disabled={navigatingBack}
            >
              {navigatingBack ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
              ) : (
                <ArrowLeft className="w-4 h-4" />
              )}
            </Button>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Mülk Düzenle</h1>
              <p className="text-muted-foreground">
                Mülk bilgilerini güncelleyin.
              </p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-8 max-w-3xl mx-auto">
            {/* Basic Information */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4">Temel Bilgiler</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Label htmlFor="title">Mülk Başlığı *</Label>
                  <Input
                    id="title"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    placeholder="Örn: Merkezi Konumda 3+1 Daire"
                    required
                  />
                </div>
                
                <div className="sm:col-span-2">
                  <Label htmlFor="description">Açıklama</Label>
                  <textarea
                    id="description"
                    name="description"
                    value={formData.description || ""}
                    onChange={handleInputChange}
                    placeholder="Mülk hakkında detaylı açıklama..."
                    className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  />
                </div>

                <div>
                  <Label htmlFor="propertyType">Mülk Tipi *</Label>
                  <select
                    id="propertyType"
                    name="propertyType"
                    value={formData.propertyType}
                    onChange={handleInputChange}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    required
                  >
                    {propertyTypes.map(type => (
                      <option key={type.value} value={type.value}>{type.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <Label htmlFor="status">Mülk Durumu *</Label>
                  {formData.status === 1 ? (
                    <div className="flex h-10 w-full rounded-md border border-input bg-muted px-3 py-2 text-sm">
                      <span className="text-muted-foreground">
                        Kiralanmış (Sözleşme ile otomatik ayarlandı)
                      </span>
                    </div>
                  ) : (
                    <select
                      id="status"
                      name="status"
                      value={formData.status}
                      onChange={handleInputChange}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      required
                    >
                      {propertyStatuses.filter(status => status.value !== 1).map(status => (
                        <option key={status.value} value={status.value}>{status.label}</option>
                      ))}
                    </select>
                  )}
                  {formData.status === 1 && (
                    <p className="text-xs text-muted-foreground mt-1">
                      Kiralanmış durumu sadece aktif sözleşme ile değiştirilebilir.
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Location */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4">Konum Bilgileri</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Label htmlFor="address">Adres *</Label>
                  <Input
                    id="address"
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    placeholder="Tam adres bilgisi"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Property Details */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4">Mülk Detayları</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <Label htmlFor="areaSqm">Alan (m²) *</Label>
                  <Input
                    id="areaSqm"
                    name="areaSqm"
                    type="number"
                    value={formData.areaSqm || ""}
                    onChange={handleInputChange}
                    min="1"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="floor">Bulunduğu Kat</Label>
                  <Input
                    id="floor"
                    name="floor"
                    type="number"
                    value={formData.floor || ""}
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
                onClick={() => handleNavigation(`/properties/${propertyId}`)}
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
                Değişiklikleri Kaydet
              </Button>
            </div>
          </form>
        </div>
      </div>
    </DashboardLayout>
  )
}