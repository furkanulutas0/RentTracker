"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useAuthStore } from "@/store/auth-store"
import { tenantApi, type TenantSummaryDto } from "@/lib/api/tenant"
import { useToast } from "@/lib/hooks/use-toast"
import { Plus, Search, Users, Mail, Phone, Eye, Edit, Trash2, FileText, User } from "lucide-react"

export default function TenantsPage() {
  const router = useRouter()
  const { token } = useAuthStore()
  const toast = useToast()
  const [tenants, setTenants] = useState<TenantSummaryDto[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const pageSize = 10

  const loadTenants = async () => {
    if (!token) return
    
    try {
      setLoading(true)
      const response = await tenantApi.getTenants(
        token,
        currentPage,
        pageSize,
        searchTerm || undefined
      )
      setTenants(response.items)
      setTotalPages(response.totalPages)
    } catch (error) {
      console.error("Error loading tenants:", error)
      toast.error("Kiracılar yüklenirken bir hata oluştu", {
        description: "Lütfen sayfayı yenileyin veya daha sonra tekrar deneyin."
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadTenants()
  }, [token, currentPage, searchTerm])

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value)
    setCurrentPage(1) // Reset to first page when searching
  }

  const handleDelete = async (id: number) => {
    if (!token) return
    
    if (confirm("Bu kiracıyı silmek istediğinizden emin misiniz?")) {
      try {
        await tenantApi.deleteTenant(token, id)
        toast.success("Kiracı başarıyla silindi", {
          description: "Kiracı listesi güncellendi."
        })
        loadTenants() // Reload the list
      } catch (error) {
        console.error("Error deleting tenant:", error)
        toast.error("Kiracı silinirken bir hata oluştu", {
          description: "Lütfen tekrar deneyin veya sistem yöneticisiyle iletişime geçin."
        })
      }
    }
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
                  <User className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Kiracılar</h1>
                  <p className="text-muted-foreground text-sm sm:text-base">
                    Kiracı bilgilerini yönetin ve görüntüleyin.
                  </p>
                </div>
              </div>
              <Button
                onClick={() => router.push("/tenants/create")}
                className="flex items-center gap-2 w-full sm:w-auto"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Yeni Kiracı Ekle</span>
                <span className="sm:hidden">Yeni Kiracı</span>
              </Button>
            </div>

            {/* Search */}
            <div className="flex items-center gap-4">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Kiracı ara..."
                  value={searchTerm}
                  onChange={handleSearch}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Tenants Grid */}
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : tenants.length === 0 ? (
              <div className="text-center py-12">
                <Users className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-semibold">Henüz kiracı bulunmuyor</h3>
                <p className="text-muted-foreground">
                  İlk kiracınızı ekleyerek başlayın.
                </p>
                <Button
                  onClick={() => router.push("/tenants/create")}
                  className="mt-4"
                >
                  Kiracı Ekle
                </Button>
              </div>
            ) : (
              <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                {tenants.map((tenant) => (
                  <div
                    key={tenant.id}
                    className="rounded-lg bg-white shadow-lg p-4 sm:p-6 hover:shadow-xl transition-shadow"
                  >
                    {/* Tenant Header */}
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-lg mb-1 truncate">
                          {tenant.firstName} {tenant.lastName}
                        </h3>
                        <div className="flex items-center text-sm text-muted-foreground mb-2">
                          <Mail className="w-3 h-3 mr-1 flex-shrink-0" />
                          <span className="line-clamp-1">{tenant.email}</span>
                        </div>
                        <div className="flex items-center text-sm text-muted-foreground">
                          <Phone className="w-3 h-3 mr-1 flex-shrink-0" />
                          <span className="truncate">{tenant.phone}</span>
                        </div>
                      </div>
                    </div>

                    {/* Tenant Details */}
                    <div className="space-y-2 mb-4">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Şirket:</span>
                        <span className="font-medium truncate ml-2">
                          {tenant.companyName || "Bireysel"}
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => router.push(`/tenants/${tenant.id}`)}
                      >
                        <Eye className="w-3 h-3 mr-1" />
                        <span className="hidden sm:inline">Görüntüle</span>
                        <span className="sm:hidden">Gör</span>
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => router.push(`/tenants/${tenant.id}/edit`)}
                      >
                        <Edit className="w-3 h-3 mr-1" />
                        <span className="hidden sm:inline">Düzenle</span>
                        <span className="sm:hidden">Düz</span>
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(tenant.id)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="w-3 h-3" />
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
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(currentPage - 1)}
                  size="sm"
                >
                  Önceki
                </Button>
                
                <div className="flex items-center gap-1 sm:gap-2 flex-wrap justify-center">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <Button
                      key={page}
                      variant={currentPage === page ? "default" : "outline"}
                      size="sm"
                      onClick={() => setCurrentPage(page)}
                      className="min-w-[40px]"
                    >
                      {page}
                    </Button>
                  ))}
                </div>

                <Button
                  variant="outline"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(currentPage + 1)}
                  size="sm"
                >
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
