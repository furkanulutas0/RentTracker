"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useAuthStore } from "@/store/auth-store"
import { propertyApi, type PropertySummaryDto } from "@/lib/api/property"
import { useToast } from "@/lib/hooks/use-toast"
import { Plus, Search, Building2, MapPin, Eye, Edit, Trash2, Building } from "lucide-react"

export default function PropertiesPage() {
  const router = useRouter()
  const { token } = useAuthStore()
  const toast = useToast()
  const [properties, setProperties] = useState<PropertySummaryDto[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [navigatingTo, setNavigatingTo] = useState<string | null>(null)
  const pageSize = 10

  const loadProperties = async () => {
    if (!token) return
    
    try {
      setLoading(true)
      const response = await propertyApi.getProperties(
        token,
        currentPage,
        pageSize,
        searchTerm || undefined
      )
      console.log(response.items)
      setProperties(response.items)
      setTotalPages(response.totalPages)
    } catch (error) {
      console.error("Error loading properties:", error)
      toast.error("Mülkler yüklenirken bir hata oluştu", {
        description: "Lütfen sayfayı yenileyin veya daha sonra tekrar deneyin."
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProperties()
  }, [token, currentPage, searchTerm])

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value)
    setCurrentPage(1) // Reset to first page when searching
  }

  const handleDelete = async (id: number) => {
    if (!token) return
    
    if (confirm("Bu mülkü silmek istediğinizden emin misiniz?")) {
      try {
        setDeletingId(id)
        await propertyApi.deleteProperty(token, id)
        toast.success("Mülk başarıyla silindi", {
          description: "Mülk listesi güncellendi."
        })
        loadProperties() // Reload the list
      } catch (error) {
        console.error("Error deleting property:", error)
        toast.error("Mülk silinirken bir hata oluştu", {
          description: "Lütfen tekrar deneyin veya sistem yöneticisiyle iletişime geçin."
        })
      } finally {
        setDeletingId(null)
      }
    }
  }

  const handleNavigation = async (path: string) => {
    setNavigatingTo(path)
    router.push(path)
  }

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-gray-100">
        <div className="p-4 sm:p-6 lg:p-8">
          <div className="flex flex-col gap-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Building className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Mülkler</h1>
                  <p className="text-muted-foreground text-sm sm:text-base">
                    Mülk bilgilerini yönetin ve görüntüleyin.
                  </p>
                </div>
              </div>
              <Button
                onClick={() => handleNavigation("/properties/create")}
                disabled={navigatingTo === "/properties/create"}
                className="flex items-center gap-2 w-full sm:w-auto"
              >
                {navigatingTo === "/properties/create" ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                ) : (
                  <Plus className="w-4 h-4" />
                )}
                <span className="hidden sm:inline">Yeni Mülk Ekle</span>
                <span className="sm:hidden">Yeni Mülk</span>
              </Button>
            </div>

            {/* Search */}
            <div className="flex items-center gap-4">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Mülk ara..."
                  value={searchTerm}
                  onChange={handleSearch}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Properties Grid */}
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : properties.length === 0 ? (
              <div className="text-center py-12">
                <Building2 className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-semibold">Henüz mülk bulunmuyor</h3>
                <p className="text-muted-foreground">
                  İlk mülkünüzü ekleyerek başlayın.
                </p>
                <Button
                  onClick={() => handleNavigation("/properties/create")}
                  disabled={navigatingTo === "/properties/create"}
                  className="mt-4 flex items-center gap-2"
                >
                  {navigatingTo === "/properties/create" ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  ) : (
                    <Plus className="w-4 h-4" />
                  )}
                  Mülk Ekle
                </Button>
              </div>
            ) : (
              <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                {properties.map((property) => (
                  <div
                    key={property.id}
                    className="rounded-lg bg-white shadow-lg p-4 sm:p-6 hover:shadow-xl transition-shadow"
                  >
                    {/* Property Header */}
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-lg mb-1 line-clamp-1">
                          {property.title}
                        </h3>
                        <div className="flex items-center text-sm text-muted-foreground mb-2">
                          <MapPin className="w-3 h-3 mr-1 flex-shrink-0" />
                          <span className="line-clamp-1">
                            {property.address}
                          </span>
                        </div>
                      </div>
                      <div className={`px-2 py-1 rounded-full text-xs font-medium flex-shrink-0 ml-2 ${
                        property.status 
                          ? "bg-green-100 text-green-800" 
                          : "bg-gray-100 text-gray-800"
                      }`}>
                        {property.status === 1 ? "Aktif" : "Pasif"}
                      </div>
                    </div>

                    {/* Property Details */}
                    <div className="space-y-2 mb-4">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Tip:</span>
                        <span className="font-medium truncate ml-2">{property.propertyType}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Alan:</span>
                        <span className="font-medium">{property.areaSqm} m²</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Sözleşme:</span>
                        <span className={`font-medium ${
                          property.status === 0 
                            ? "text-red-600" 
                            : "text-green-600"
                        }`}>
                          {property.status === 0 ? "Yok" : "Var"}
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => handleNavigation(`/properties/${property.id}`)}
                        disabled={navigatingTo === `/properties/${property.id}`}
                      >
                        {navigatingTo === `/properties/${property.id}` ? (
                          <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-current mr-1"></div>
                        ) : (
                          <Eye className="w-3 h-3 mr-1" />
                        )}
                        <span className="hidden sm:inline">Görüntüle</span>
                        <span className="sm:hidden">Gör</span>
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => handleNavigation(`/properties/${property.id}/edit`)}
                        disabled={navigatingTo === `/properties/${property.id}/edit`}
                      >
                        {navigatingTo === `/properties/${property.id}/edit` ? (
                          <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-current mr-1"></div>
                        ) : (
                          <Edit className="w-3 h-3 mr-1" />
                        )}
                        <span className="hidden sm:inline">Düzenle</span>
                        <span className="sm:hidden">Düz</span>
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(property.id)}
                        disabled={deletingId === property.id}
                        className="text-destructive hover:text-destructive"
                      >
                        {deletingId === property.id ? (
                          <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-current"></div>
                        ) : (
                          <Trash2 className="w-3 h-3" />
                        )}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex flex-col sm:flex-row justify-center items-center gap-2">
                <Button
                  variant="outline"
                  disabled={currentPage === 1 || loading}
                  onClick={() => setCurrentPage(currentPage - 1)}
                  size="sm"
                >
                  {loading ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
                  ) : null}
                  Önceki
                </Button>
                
                <div className="flex items-center gap-1 sm:gap-2 flex-wrap justify-center">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <Button
                      key={page}
                      variant={currentPage === page ? "default" : "outline"}
                      size="sm"
                      disabled={loading}
                      onClick={() => setCurrentPage(page)}
                      className="min-w-[40px]"
                    >
                      {loading && currentPage === page ? (
                        <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-current"></div>
                      ) : (
                        page
                      )}
                    </Button>
                  ))}
                </div>

                <Button
                  variant="outline"
                  disabled={currentPage === totalPages || loading}
                  onClick={() => setCurrentPage(currentPage + 1)}
                  size="sm"
                >
                  {loading ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
                  ) : null}
                  Sonraki
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
