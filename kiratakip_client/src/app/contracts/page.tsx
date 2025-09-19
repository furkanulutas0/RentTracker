"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Button } from "@/components/ui/button"
import { TanStackDataTable, type FilterConfig } from "@/components/ui/tanstack-data-table"
import { type ColumnDef } from "@tanstack/react-table"
import { useAuthStore } from "@/store/auth-store"
import { contractApi, type ContractSummaryDto, ContractStatus } from "@/lib/api/contract"
import { useToast } from "@/lib/hooks/use-toast"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { 
  Plus, 
  FileText, 
  MapPin, 
  User, 
  Calendar, 
  Eye, 
  Edit, 
  Trash2, 
  Ban, 
  Building,
  DollarSign,
  Hash,
  CheckCircle,
  Clock,
  AlertTriangle,
  XCircle,
  AlertCircle
} from "lucide-react"

const statusColors = {
  [ContractStatus.Draft]: "bg-gray-100 text-gray-800",
  [ContractStatus.Active]: "bg-green-100 text-green-800",
  [ContractStatus.Expired]: "bg-red-100 text-red-800",
  [ContractStatus.Terminated]: "bg-orange-100 text-orange-800",
}

const statusLabels = {
  [ContractStatus.Draft]: "Taslak",
  [ContractStatus.Active]: "Aktif",
  [ContractStatus.Expired]: "Süresi Dolmuş",
  [ContractStatus.Terminated]: "Sonlandırılmış",
}

export default function ContractsPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { token } = useAuthStore()
  const toast = useToast()
  const [contracts, setContracts] = useState<ContractSummaryDto[]>([])
  const [allContracts, setAllContracts] = useState<ContractSummaryDto[]>([])
  const [loading, setLoading] = useState(false) // Changed to false - don't load initially
  const [loadingProgress, setLoadingProgress] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [hasQueried, setHasQueried] = useState(false) // Track if user has queried
  const [showEmptyFilterDialog, setShowEmptyFilterDialog] = useState(false)
  const [pendingQuery, setPendingQuery] = useState<{filters: Record<string, any>, searchTerm: string} | null>(null)
  const pageSize = 100

  // Get filters from URL params
  const propertyId = searchParams.get('propertyId')
  const tenantId = searchParams.get('tenantId')

  const loadAllContracts = async (): Promise<ContractSummaryDto[]> => {
    if (!token) return []
    
    try {
      setLoading(true)
      let allContractsData: ContractSummaryDto[] = []
      let currentPage = 1
      let totalPages = 1
      const maxPageSize = 100 // API limit

      // Load all contracts by paginating through all pages
      do {
        setLoadingProgress(`Sayfa ${currentPage} yükleniyor...`)
        
        const response = await contractApi.getContracts(
          token,
          currentPage,
          maxPageSize,
          undefined
        )
        
        allContractsData = [...allContractsData, ...response.items]
        totalPages = response.totalPages
        currentPage++
        
        if (totalPages > 1) {
          setLoadingProgress(`${allContractsData.length} sözleşme yüklendi (${currentPage-1}/${totalPages} sayfa)`)
        }
        
      } while (currentPage <= totalPages)

      setAllContracts(allContractsData)
      setContracts(allContractsData) // Show all contracts after loading
      setTotalPages(1) // Reset pagination since we're doing client-side filtering
      setHasQueried(true) // Mark that we have queried

      return allContractsData // Return the loaded data
    } catch (error) {
      console.error("Error loading contracts:", error)
      toast.error("Sözleşmeler yüklenirken bir hata oluştu", {
        description: "Lütfen sayfayı yenileyin veya daha sonra tekrar deneyin."
      })
      return []
    } finally {
      setLoading(false)
      setLoadingProgress("")
    }
  }

  // Remove the automatic loading useEffect - contracts will only load when user queries
  // useEffect(() => {
  //   loadAllContracts()
  // }, [token])

  const handleDelete = async (contract: ContractSummaryDto) => {
    if (!token) return
    
    if (confirm(`${contract.tenantName} - ${contract.propertyTitle} sözleşmesini silmek istediğinizden emin misiniz?`)) {
      try {
        await contractApi.deleteContract(token, contract.id)
        toast.success("Sözleşme başarıyla silindi", {
          description: "Sözleşme listesi güncellendi."
        })
        // Remove the deleted contract from current state instead of reloading all
        const updatedContracts = contracts.filter(c => c.id !== contract.id)
        const updatedAllContracts = allContracts.filter(c => c.id !== contract.id)
        setContracts(updatedContracts)
        setAllContracts(updatedAllContracts)
      } catch (error) {
        console.error("Error deleting contract:", error)
        toast.error("Sözleşme silinirken bir hata oluştu", {
          description: "Lütfen tekrar deneyin veya sistem yöneticisiyle iletişime geçin."
        })
      }
    }
  }

  const handleTerminate = async (contract: ContractSummaryDto) => {
    if (!token) return
    
    if (confirm(`${contract.tenantName} - ${contract.propertyTitle} sözleşmesini sonlandırmak istediğinizden emin misiniz?`)) {
      try {
        await contractApi.terminateContract(token, contract.id)
        toast.success("Sözleşme başarıyla sonlandırıldı", {
          description: "Sözleşme durumu güncellendi."
        })
        // Update the contract status in current state instead of reloading all
        const updatedContract = { ...contract, status: ContractStatus.Terminated }
        const updatedContracts = contracts.map(c => c.id === contract.id ? updatedContract : c)
        const updatedAllContracts = allContracts.map(c => c.id === contract.id ? updatedContract : c)
        setContracts(updatedContracts)
        setAllContracts(updatedAllContracts)
      } catch (error) {
        console.error("Error terminating contract:", error)
        toast.error("Sözleşme sonlandırılırken bir hata oluştu", {
          description: "Lütfen tekrar deneyin veya sistem yöneticisiyle iletişime geçin."
        })
      }
    }
  }

  // Execute the actual query logic
  const executeQuery = async (filters: Record<string, any>, searchTerm: string) => {
    let contractsData: ContractSummaryDto[]
    
    // If this is the first query and we haven't loaded contracts yet, load them first
    if (!hasQueried) {
      contractsData = await loadAllContracts()
      // Use the returned data directly instead of relying on state
    } else {
      // Use existing state data
      contractsData = [...allContracts]
    }

    let result = [...contractsData]

    // Apply search
    if (searchTerm) {
      result = result.filter((contract) =>
        contract.tenantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contract.tenantEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contract.propertyTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contract.propertyAddress.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contract.id.toString().includes(searchTerm)
      )
    }

    // Apply filters
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== "" && value !== null && value !== undefined) {
        result = result.filter((contract) => {
          const contractValue = getNestedValue(contract, key)
          
          if (key.includes('Date') && Array.isArray(value)) {
            // Handle date range
            const contractDate = new Date(contractValue)
            const startDate = value[0] ? new Date(value[0]) : null
            const endDate = value[1] ? new Date(value[1]) : null
            
            if (startDate && contractDate < startDate) return false
            if (endDate && contractDate > endDate) return false
            return true
          }
          
          if (typeof value === 'number' || !isNaN(Number(value))) {
            return Number(contractValue) === Number(value)
          }
          
          return String(contractValue || "").toLowerCase().includes(String(value).toLowerCase())
        })
      }
    })

    setContracts(result)
    toast.success(`${result.length} sözleşme bulundu`, {
      description: "Arama kriterleri uygulandı."
    })
  }

  // Handle query execution with empty filter check
  const handleQuery = async (filters: Record<string, any>, searchTerm: string) => {
    // Check if all filters are empty (no search term and no filter values)
    const hasActiveFilters = searchTerm.trim() !== "" || 
      Object.values(filters).some(value => {
        if (Array.isArray(value)) {
          return value.some(v => v !== "" && v !== null && v !== undefined)
        }
        return value !== "" && value !== null && value !== undefined
      })

    // If no filters are active, show confirmation dialog
    if (!hasActiveFilters) {
      setPendingQuery({ filters, searchTerm })
      setShowEmptyFilterDialog(true)
      return
    }

    // Execute query directly if filters are active
    await executeQuery(filters, searchTerm)
  }

  // Handle confirmation from alert dialog
  const handleConfirmEmptyFilter = async () => {
    setShowEmptyFilterDialog(false)
    if (pendingQuery) {
      await executeQuery(pendingQuery.filters, pendingQuery.searchTerm)
      setPendingQuery(null)
    }
  }

  // Handle cancellation from alert dialog
  const handleCancelEmptyFilter = () => {
    setShowEmptyFilterDialog(false)
    setPendingQuery(null)
  }

  // Helper function to get nested object values
  const getNestedValue = (obj: any, path: string): any => {
    return path.split('.').reduce((current, key) => current?.[key], obj)
  }

  // Define table columns using TanStack Table format
  const columns: ColumnDef<ContractSummaryDto>[] = [
    {
      id: 'id',
      accessorKey: 'id',
      header: 'Sözleşme ID',
      enableSorting: true,
      size: 100,
      cell: ({ row }) => (
        <div className="flex items-center font-mono text-sm">
          <Hash className="w-3 h-3 mr-1 text-muted-foreground" />
          {row.original.id}
        </div>
      )
    },
    {
      id: 'propertyTitle',
      accessorKey: 'propertyTitle',
      header: 'Mülk',
      enableSorting: true,
      cell: ({ row }) => (
        <div className="flex items-center">
          <Building className="w-4 h-4 mr-2 text-muted-foreground" />
          <div>
            <div className="font-medium">{row.original.propertyTitle}</div>
            <div className="text-xs text-muted-foreground">{row.original.propertyAddress}</div>
          </div>
        </div>
      )
    },
    {
      id: 'tenantName',
      accessorKey: 'tenantName',
      header: 'Kiracı',
      enableSorting: true,
      cell: ({ row }) => (
        <div className="flex items-center">
          <User className="w-4 h-4 mr-2 text-muted-foreground" />
          <div>
            <div className="font-medium">{row.original.tenantName}</div>
            <div className="text-xs text-muted-foreground">{row.original.tenantEmail}</div>
          </div>
        </div>
      )
    },
    {
      id: 'monthlyRent',
      accessorKey: 'monthlyRent',
      header: 'Aylık Kira',
      enableSorting: true,
      size: 120,
      cell: ({ row }) => (
        <div className="flex items-center justify-end">
          <span className="font-semibold">₺{(row.original.monthlyRent || 0).toLocaleString()}</span>
        </div>
      )
    },
    {
      id: 'status',
      accessorKey: 'status',
      header: 'Durum',
      enableSorting: true,
      size: 120,
      cell: ({ row }) => {
        const contract = row.original
        const Icon = contract.status === ContractStatus.Active ? CheckCircle : 
                   contract.status === ContractStatus.Expired ? XCircle : 
                   contract.status === ContractStatus.Terminated ? AlertTriangle : Clock
        return (
          <div className="flex items-center">
            <Icon className="w-4 h-4 mr-2" />
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[contract.status]}`}>
              {statusLabels[contract.status]}
            </span>
          </div>
        )
      }
    },
    {
      id: 'startDate',
      accessorKey: 'startDate',
      header: 'Başlangıç',
      enableSorting: true,
      size: 120,
      cell: ({ row }) => (
        <div className="flex items-center">
          <Calendar className="w-4 h-4 mr-2 text-muted-foreground" />
          <span className="text-sm">{new Date(row.original.startDate).toLocaleDateString('tr-TR')}</span>
        </div>
      )
    },
    {
      id: 'endDate',
      accessorKey: 'endDate',
      header: 'Bitiş',
      enableSorting: true,
      size: 120,
      cell: ({ row }) => {
        const contract = row.original
        const endDate = new Date(contract.endDate)
        const today = new Date()
        const isExpiring = contract.status === ContractStatus.Active && 
                          (endDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24) <= 30
        return (
          <div className="flex items-center">
            <Calendar className="w-4 h-4 mr-2 text-muted-foreground" />
            <div>
              <div className={`text-sm ${isExpiring ? 'text-orange-600 font-medium' : ''}`}>
                {endDate.toLocaleDateString('tr-TR')}
              </div>
              {contract.status === ContractStatus.Active && (
                <div className={`text-xs ${
                  contract.remainingDays < 30 ? 'text-red-600' : 
                  contract.remainingDays < 90 ? 'text-orange-600' : 'text-green-600'
                }`}>
                  {contract.remainingDays} gün kaldı
                </div>
              )}
            </div>
          </div>
        )
      }
    },
    {
      id: 'actions',
      header: 'İşlemler',
      size: 180,
      enableSorting: false,
      cell: ({ row }) => {
        const contract = row.original
        return (
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation()
                router.push(`/contracts/${contract.id}`)
              }}
              className="h-8 w-8 p-0 text-blue-600 hover:text-blue-700 hover:bg-blue-50 transition-colors duration-200"
            >
              <Eye className="w-4 h-4" />
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation()
                router.push(`/contracts/${contract.id}/edit`)
              }}
              className="h-8 w-8 p-0 text-orange-600 hover:text-orange-700 hover:bg-orange-50 transition-colors duration-200"
            >
              <Edit className="w-4 h-4" />
            </Button>

            {contract.status === ContractStatus.Active && (
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation()
                  handleTerminate(contract)
                }}
                className="h-8 w-8 p-0 text-orange-600 hover:text-orange-700 hover:bg-orange-50 transition-colors duration-200"
              >
                <Ban className="w-4 h-4" />
              </Button>
            )}
            
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation()
                handleDelete(contract)
              }}
              className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50 transition-colors duration-200"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        )
      }
    }
  ]

  // Define filters with categories (basic vs advanced)
  const filters: FilterConfig[] = [
    // Basic filters - always visible
    {
      key: 'tenantName',
      label: 'Kiracı Adı',
      type: 'text',
      placeholder: 'Kiracı adı ile ara...',
      category: 'basic'
    },
    {
      key: 'tenantEmail',
      label: 'Kiracı E-posta',
      type: 'text',
      placeholder: 'E-posta adresi ile ara...',
      category: 'basic'
    },
    {
      key: 'propertyTitle',
      label: 'Mülk Adı',
      type: 'text',
      placeholder: 'Mülk adı ile ara...',
      category: 'basic'
    },
    // Advanced filters - hidden by default
    {
      key: 'propertyAddress',
      label: 'Mülk Adresi',
      type: 'text',
      placeholder: 'Adres ile ara...',
      category: 'advanced'
    },
    {
      key: 'id',
      label: 'Sözleşme ID',
      type: 'number',
      placeholder: 'Sözleşme ID...',
      category: 'advanced'
    },
    {
      key: 'status',
      label: 'Durum',
      type: 'select',
      category: 'advanced',
      options: [
        { value: ContractStatus.Draft, label: statusLabels[ContractStatus.Draft] },
        { value: ContractStatus.Active, label: statusLabels[ContractStatus.Active] },
        { value: ContractStatus.Expired, label: statusLabels[ContractStatus.Expired] },
        { value: ContractStatus.Terminated, label: statusLabels[ContractStatus.Terminated] },
      ]
    },
    {
      key: 'monthlyRent',
      label: 'Aylık Kira',
      type: 'number',
      placeholder: 'Kira tutarı...',
      category: 'advanced'
    },
    {
      key: 'startDate',
      label: 'Başlangıç Tarihi Aralığı',
      type: 'daterange',
      category: 'advanced'
    },
    {
      key: 'endDate',
      label: 'Bitiş Tarihi Aralığı',
      type: 'daterange',
      category: 'advanced'
    }
  ]

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-gray-100">
        <div className="p-4 sm:p-6 lg:p-8 space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <FileText className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Sözleşme Yönetimi</h1>
                  <p className="text-muted-foreground text-sm sm:text-base">
                    Kiralama sözleşmelerini profesyonel bir şekilde yönetin ve takip edin.
                  </p>
                </div>
              </div>
              {(propertyId || tenantId) && (
                <div className="mt-3 p-3 bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg shadow-sm">
                  <p className="text-sm text-blue-800 font-medium">
                    📋 {propertyId && "Mülk ID " + propertyId + " için filtrelenmiş sözleşmeler"}
                    {tenantId && "Kiracı ID " + tenantId + " için filtrelenmiş sözleşmeler"}
                  </p>
                </div>
              )}
            </div>
            <Button
              onClick={() => {
                let url = "/contracts/create"
                const params = new URLSearchParams()
                if (propertyId) params.append('propertyId', propertyId)
                if (tenantId) params.append('tenantId', tenantId)
                if (params.toString()) url += `?${params.toString()}`
                router.push(url)
              }}
              className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg hover:shadow-xl transition-all duration-200 w-full sm:w-auto"
              size="lg"
            >
              <Plus className="w-5 h-5" />
              <span className="hidden sm:inline">Yeni Sözleşme</span>
              <span className="sm:hidden">Yeni</span>
            </Button>
          </div>

          {/* Stats Summary - Only show if contracts have been queried */}
          {hasQueried && (
            <div className="grid gap-3 sm:gap-4 grid-cols-2 sm:grid-cols-2 md:grid-cols-4">
            <div className="rounded-lg bg-white shadow-lg p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">Görüntülenen</p>
                  <p className="text-lg sm:text-2xl font-bold">{contracts.length}</p>
                  <p className="text-xs text-muted-foreground">/ {allContracts.length} toplam</p>
                </div>
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Hash className="w-3 h-3 sm:w-4 sm:h-4 text-blue-600" />
                </div>
              </div>
            </div>
            <div className="rounded-lg bg-white shadow-lg p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">Aktif</p>
                  <p className="text-lg sm:text-2xl font-bold text-green-600">
                    {contracts.filter(c => c.status === ContractStatus.Active).length}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    / {allContracts.filter(c => c.status === ContractStatus.Active).length} toplam
                  </p>
                </div>
                <div className="p-2 bg-green-100 rounded-lg">
                  <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4 text-green-600" />
                </div>
              </div>
            </div>
            <div className="rounded-lg bg-white shadow-lg p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">Taslak</p>
                  <p className="text-lg sm:text-2xl font-bold text-gray-600">
                    {contracts.filter(c => c.status === ContractStatus.Draft).length}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    / {allContracts.filter(c => c.status === ContractStatus.Draft).length} toplam
                  </p>
                </div>
                <div className="p-2 bg-gray-100 rounded-lg">
                  <Clock className="w-3 h-3 sm:w-4 sm:h-4 text-gray-600" />
                </div>
              </div>
            </div>
            <div className="rounded-lg bg-white shadow-lg p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">Süresi Dolmuş</p>
                  <p className="text-lg sm:text-2xl font-bold text-red-600">
                    {contracts.filter(c => c.status === ContractStatus.Expired).length}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    / {allContracts.filter(c => c.status === ContractStatus.Expired).length} toplam
                  </p>
                </div>
                <div className="p-2 bg-red-100 rounded-lg">
                  <XCircle className="w-3 h-3 sm:w-4 sm:h-4 text-red-600" />
                </div>
              </div>
            </div>
            </div>
          )}

        {/* Data Table */}
        <TanStackDataTable
          data={contracts}
          columns={columns}
          filters={filters}
          loading={loading}
          loadingMessage={loadingProgress}
          searchable={true}
          searchPlaceholder="Sözleşme, kiracı, mülk adı ile ara..."
          exportable={true}
          exportFilename={`sozlesmeler-${new Date().toISOString().split('T')[0]}`}
          onRowClick={(contract) => router.push(`/contracts/${contract.id}`)}
          queryMode={true}
          onQuery={handleQuery}
          queryButtonText="Sorgula"
          pageSize={25}
          mobileCardView={true}
          mobileCardRenderer={(contract: ContractSummaryDto) => (
            <div className="space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <Hash className="w-3 h-3 text-muted-foreground flex-shrink-0 mt-0.5" />
                  <span className="font-mono text-sm font-medium">{contract.id}</span>
                </div>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[contract.status]}`}>
                  {statusLabels[contract.status]}
                </span>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-start gap-2">
                  <Building className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                  <div className="min-w-0 flex-1">
                    <div className="font-medium truncate">{contract.propertyTitle}</div>
                    <div className="text-xs text-muted-foreground truncate">{contract.propertyAddress}</div>
                  </div>
                </div>
                
                <div className="flex items-start gap-2">
                  <User className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                  <div className="min-w-0 flex-1">
                    <div className="font-medium truncate">{contract.tenantName}</div>
                    <div className="text-xs text-muted-foreground truncate">{contract.tenantEmail}</div>
                  </div>
                </div>
                
                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-1">
                    <DollarSign className="w-4 h-4 text-muted-foreground" />
                    <span className="font-semibold">₺{(contract.monthlyRent || 0).toLocaleString()}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">
                      {new Date(contract.startDate).toLocaleDateString('tr-TR')} - {new Date(contract.endDate).toLocaleDateString('tr-TR')}
                    </span>
                  </div>
                </div>
                
                {contract.status === ContractStatus.Active && (
                  <div className="flex items-center gap-1 pt-1">
                    <div className={`text-xs px-2 py-1 rounded-full ${
                      contract.remainingDays < 30 ? 'bg-red-100 text-red-600' : 
                      contract.remainingDays < 90 ? 'bg-orange-100 text-orange-600' : 'bg-green-100 text-green-600'
                    }`}>
                      {contract.remainingDays} gün kaldı
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
          emptyState={
            !hasQueried ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="bg-gradient-to-br from-gray-100 to-gray-200 mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full p-4 shadow-lg">
                  <FileText className="text-gray-600 h-8 w-8" />
                </div>
                <h3 className="mb-2 text-lg font-semibold text-gray-900">
                  Sözleşme Verilerini Görüntülemek İçin Sorgulama Yapın
                </h3>
                <p className="text-gray-600 mb-4">
                  Filtreleri ayarlayın ve "Sorgula" butonuna tıklayarak sözleşmeleri görüntüleyin.
                </p>
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="bg-gradient-to-br from-gray-100 to-gray-200 mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full p-4 shadow-lg">
                  <FileText className="text-gray-600 h-8 w-8" />
                </div>
                <h3 className="text-lg font-semibold mb-2 text-gray-900">Arama kriterlerinize uygun sözleşme bulunamadı</h3>
                <p className="text-gray-600 mb-4">
                  Farklı arama kriterleri deneyin veya filtreleri temizleyerek tekrar arayın.
                </p>
              </div>
            )
          }
        />

        {/* Empty Filter Confirmation Dialog */}
        <AlertDialog open={showEmptyFilterDialog} onOpenChange={setShowEmptyFilterDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-amber-500" />
                Tüm Sözleşmeleri Görüntüle
              </AlertDialogTitle>
              <AlertDialogDescription>
                Tüm sözleşmeleri görüntülemek istiyor musunuz? Bu işlem zaman alabilir!
                <br />
                <span className="text-sm text-muted-foreground mt-2 block">
                  Daha hızlı sonuçlar için arama kutusunu veya filtreleri kullanabilirsiniz.
                </span>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={handleCancelEmptyFilter}>
                İptal
              </AlertDialogCancel>
              <AlertDialogAction 
                onClick={handleConfirmEmptyFilter}
                className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
              >
                Evet, Tüm Sözleşmeleri Görüntüle
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        </div>
      </div>
    </DashboardLayout>
  )
}
