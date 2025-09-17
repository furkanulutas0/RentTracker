"use client"

import { useState } from "react"
import { useAuthStore } from "@/store/auth-store"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Button } from "@/components/ui/button"
import { syncApi } from "@/lib/api/sync"
import { useToast } from "@/lib/hooks/use-toast"
import { RefreshCcw } from "lucide-react"

export default function DashboardPage() {
  const { user, token } = useAuthStore()
  const toast = useToast()
  const [syncing, setSyncing] = useState(false)

  const handleSync = async () => {
    if (!token) return

    try {
      setSyncing(true)
      const result = await syncApi.syncAllUsersAndTenants(token)
      toast.success("Senkronizasyon tamamlandı", {
        description: result.message
      })
    } catch (error) {
      console.error("Sync error:", error)
      toast.error("Senkronizasyon hatası", {
        description: "Kullanıcı ve kiracı senkronizasyonu sırasında bir hata oluştu."
      })
    } finally {
      setSyncing(false)
    }
  }

  return (
    <DashboardLayout>
      <div className="p-6 lg:p-8">
        <div className="grid gap-6">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
            <p className="text-muted-foreground">
              Hoş geldiniz, {user?.firstName}! Emlak portföyünüzü yönetmeye başlayabilirsiniz.
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg bg-white shadow-lg p-6">
              <div className="flex items-center space-x-2">
                <h3 className="text-sm font-medium text-muted-foreground">
                  Toplam Mülk
                </h3>
              </div>
              <div className="mt-2">
                <div className="text-2xl font-bold">-</div>
                <p className="text-xs text-muted-foreground">
                  Yakında eklenecek
                </p>
              </div>
            </div>

            <div className="rounded-lg bg-white shadow-lg p-6">
              <div className="flex items-center space-x-2">
                <h3 className="text-sm font-medium text-muted-foreground">
                  Aktif Sözleşme
                </h3>
              </div>
              <div className="mt-2">
                <div className="text-2xl font-bold">-</div>
                <p className="text-xs text-muted-foreground">
                  Yakında eklenecek
                </p>
              </div>
            </div>

            <div className="rounded-lg bg-white shadow-lg p-6">
              <div className="flex items-center space-x-2">
                <h3 className="text-sm font-medium text-muted-foreground">
                  Bu Ay Kira
                </h3>
              </div>
              <div className="mt-2">
                <div className="text-2xl font-bold">-</div>
                <p className="text-xs text-muted-foreground">
                  Yakında eklenecek
                </p>
              </div>
            </div>

            <div className="rounded-lg bg-white shadow-lg p-6">
              <div className="flex items-center space-x-2">
                <h3 className="text-sm font-medium text-muted-foreground">
                  Bekleyen Ödeme
                </h3>
              </div>
              <div className="mt-2">
                <div className="text-2xl font-bold">-</div>
                <p className="text-xs text-muted-foreground">
                  Yakında eklenecek
                </p>
              </div>
            </div>
          </div>

          {/* Role-specific content */}
          <div className="rounded-lg bg-white shadow-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">
                {user?.role === 0 ? "Admin Panel" : 
                 user?.role === 1 ? "Mülk Sahibi Dashboard" : 
                 "Kiracı Dashboard"}
              </h3>
              {user?.role === 0 && (
                <Button
                  onClick={handleSync}
                  disabled={syncing}
                  className="flex items-center gap-2"
                  variant="outline"
                >
                  {syncing ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
                  ) : (
                    <RefreshCcw className="w-4 h-4" />
                  )}
                  Kullanıcı & Kiracı Senkronizasyonu
                </Button>
              )}
            </div>
            <p className="text-muted-foreground">
              {user?.role === 0 
                ? "Admin olarak sistem senkronizasyonu yapabilir ve verileri yönetebilirsiniz."
                : "Bu bölüm yakında geliştirilecek. Rolünüze özel özellikler burada görüntülenecek."
              }
            </p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
