"use client"

import * as React from "react"
import { ChevronDown, ChevronUp, ChevronsUpDown, Download, Filter, Search, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"

export interface Column<T> {
  key: keyof T | string
  header: string
  sortable?: boolean
  filterable?: boolean
  render?: (item: T) => React.ReactNode
  className?: string
  width?: string
}

export interface FilterConfig {
  key: string
  label: string
  type: 'text' | 'select' | 'date' | 'number' | 'daterange'
  options?: { value: string | number; label: string }[]
  placeholder?: string
}

export interface DataTableProps<T> {
  data: T[]
  columns: Column<T>[]
  filters?: FilterConfig[]
  searchable?: boolean
  searchPlaceholder?: string
  exportable?: boolean
  exportFilename?: string
  loading?: boolean
  loadingMessage?: string
  emptyState?: React.ReactNode
  onRowClick?: (item: T) => void
  className?: string
  queryMode?: boolean
  onQuery?: (filters: Record<string, any>, searchTerm: string) => void
  queryButtonText?: string
}

interface SortConfig {
  key: string
  direction: 'asc' | 'desc'
}

export function DataTable<T extends Record<string, any>>({
  data,
  columns,
  filters = [],
  searchable = true,
  searchPlaceholder = "Ara...",
  exportable = false,
  exportFilename = "data",
  loading = false,
  loadingMessage,
  emptyState,
  onRowClick,
  className,
  queryMode = false,
  onQuery,
  queryButtonText = "Sorgula",
}: DataTableProps<T>) {
  const [searchTerm, setSearchTerm] = React.useState("")
  const [sortConfig, setSortConfig] = React.useState<SortConfig | null>(null)
  const [filterValues, setFilterValues] = React.useState<Record<string, any>>({})
  const [showFilters, setShowFilters] = React.useState(false)

  // Filter and search data
  const filteredData = React.useMemo(() => {
    if (queryMode) {
      // In query mode, return data as-is (filtering is handled externally)
      return data
    }

    let result = [...data]

    // Apply search
    if (searchTerm) {
      result = result.filter((item) =>
        columns.some((column) => {
          const value = getNestedValue(item, column.key as string)
          return String(value || "").toLowerCase().includes(searchTerm.toLowerCase())
        })
      )
    }

    // Apply filters
    Object.entries(filterValues).forEach(([key, value]) => {
      if (value !== "" && value !== null && value !== undefined) {
        result = result.filter((item) => {
          const itemValue = getNestedValue(item, key)
          const filter = filters.find(f => f.key === key)
          
          if (filter?.type === 'daterange' && Array.isArray(value)) {
            const itemDate = new Date(itemValue)
            const startDate = value[0] ? new Date(value[0]) : null
            const endDate = value[1] ? new Date(value[1]) : null
            
            if (startDate && itemDate < startDate) return false
            if (endDate && itemDate > endDate) return false
            return true
          }
          
          if (filter?.type === 'number') {
            return Number(itemValue) === Number(value)
          }
          
          return String(itemValue || "").toLowerCase().includes(String(value).toLowerCase())
        })
      }
    })

    return result
  }, [data, searchTerm, filterValues, columns, filters, queryMode])

  // Sort data
  const sortedData = React.useMemo(() => {
    if (!sortConfig) return filteredData

    return [...filteredData].sort((a, b) => {
      const aValue = getNestedValue(a, sortConfig.key)
      const bValue = getNestedValue(b, sortConfig.key)

      if (aValue === null || aValue === undefined) return 1
      if (bValue === null || bValue === undefined) return -1

      const aStr = String(aValue).toLowerCase()
      const bStr = String(bValue).toLowerCase()

      if (sortConfig.direction === 'asc') {
        return aStr < bStr ? -1 : aStr > bStr ? 1 : 0
      } else {
        return aStr > bStr ? -1 : aStr < bStr ? 1 : 0
      }
    })
  }, [filteredData, sortConfig])

  const handleSort = (key: string) => {
    const column = columns.find(col => col.key === key)
    if (!column?.sortable) return

    setSortConfig(current => {
      if (current?.key === key) {
        if (current.direction === 'asc') {
          return { key, direction: 'desc' }
        } else {
          return null // Remove sorting
        }
      }
      return { key, direction: 'asc' }
    })
  }

  const handleFilterChange = (key: string, value: any) => {
    setFilterValues(prev => ({
      ...prev,
      [key]: value
    }))
  }

  const clearFilters = () => {
    setFilterValues({})
    setSearchTerm("")
  }

  const handleQuery = () => {
    if (queryMode && onQuery) {
      onQuery(filterValues, searchTerm)
    }
  }

  const exportData = () => {
    if (!exportable) return

    const headers = columns.map(col => col.header).join(',')
    const rows = sortedData.map(item =>
      columns.map(col => {
        const value = getNestedValue(item, col.key as string)
        return `"${String(value || "").replace(/"/g, '""')}"`
      }).join(',')
    ).join('\n')

    const csv = `${headers}\n${rows}`
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `${exportFilename}.csv`
    link.click()
  }

  const activeFiltersCount = Object.values(filterValues).filter(v => 
    v !== "" && v !== null && v !== undefined
  ).length + (searchTerm ? 1 : 0)

  return (
    <div className={cn("space-y-4", className)}>
      {/* Query Mode Toolbar */}
      {queryMode && filters.length > 0 && (
        <div className="rounded-lg border bg-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Arama Kriterleri</h3>
            {activeFiltersCount > 0 && (
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                <X className="h-4 w-4 mr-1" />
                Temizle
              </Button>
            )}
          </div>
          
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {searchable && (
              <div className="space-y-2">
                <Label>Genel Arama</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                  <Input
                    placeholder={searchPlaceholder}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
            )}
            
            {filters.map((filter) => (
              <div key={filter.key} className="space-y-2">
                <Label htmlFor={filter.key}>{filter.label}</Label>
                {filter.type === 'select' ? (
                  <select
                    id={filter.key}
                    value={filterValues[filter.key] || ""}
                    onChange={(e) => handleFilterChange(filter.key, e.target.value)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <option value="">Tümü</option>
                    {filter.options?.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                ) : filter.type === 'daterange' ? (
                  <div className="space-y-2">
                    <Input
                      type="date"
                      placeholder="Başlangıç tarihi"
                      value={filterValues[filter.key]?.[0] || ""}
                      onChange={(e) => handleFilterChange(filter.key, [e.target.value, filterValues[filter.key]?.[1] || ""])}
                    />
                    <Input
                      type="date"
                      placeholder="Bitiş tarihi"
                      value={filterValues[filter.key]?.[1] || ""}
                      onChange={(e) => handleFilterChange(filter.key, [filterValues[filter.key]?.[0] || "", e.target.value])}
                    />
                  </div>
                ) : (
                  <Input
                    id={filter.key}
                    type={filter.type}
                    placeholder={filter.placeholder}
                    value={filterValues[filter.key] || ""}
                    onChange={(e) => handleFilterChange(filter.key, e.target.value)}
                  />
                )}
              </div>
            ))}
          </div>
          
          {/* Query Button moved to bottom-right */}
          <div className="flex justify-end mt-6">
            <Button onClick={handleQuery} className="flex items-center gap-2 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white shadow-md hover:shadow-lg transition-all duration-200" size="lg">
              <Search className="h-4 w-4" />
              {queryButtonText}
            </Button>
          </div>
        </div>
      )}
      
      {/* Regular Toolbar for non-query mode */}
      {!queryMode && (
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex flex-1 items-center space-x-2">
            {searchable && (
              <div className="relative max-w-sm">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder={searchPlaceholder}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            )}
            
            {filters.length > 0 && (
              <Popover open={showFilters} onOpenChange={setShowFilters}>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="relative">
                    <Filter className="mr-2 h-4 w-4" />
                    Filtreler
                    {activeFiltersCount > 0 && (
                      <span className="absolute -top-2 -right-2 bg-primary text-primary-foreground text-xs rounded-full h-5 w-5 flex items-center justify-center">
                        {activeFiltersCount}
                      </span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80 p-4" align="start">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium">Filtreler</h4>
                      {activeFiltersCount > 0 && (
                        <Button variant="ghost" size="sm" onClick={clearFilters}>
                          <X className="h-4 w-4 mr-1" />
                          Temizle
                        </Button>
                      )}
                    </div>
                    
                    {filters.map((filter) => (
                      <div key={filter.key} className="space-y-2">
                        <Label htmlFor={filter.key}>{filter.label}</Label>
                        {filter.type === 'select' ? (
                          <select
                            id={filter.key}
                            value={filterValues[filter.key] || ""}
                            onChange={(e) => handleFilterChange(filter.key, e.target.value)}
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                          >
                            <option value="">Tümü</option>
                            {filter.options?.map((option) => (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                        ) : filter.type === 'daterange' ? (
                          <div className="space-y-2">
                            <Input
                              type="date"
                              placeholder="Başlangıç tarihi"
                              value={filterValues[filter.key]?.[0] || ""}
                              onChange={(e) => handleFilterChange(filter.key, [e.target.value, filterValues[filter.key]?.[1] || ""])}
                            />
                            <Input
                              type="date"
                              placeholder="Bitiş tarihi"
                              value={filterValues[filter.key]?.[1] || ""}
                              onChange={(e) => handleFilterChange(filter.key, [filterValues[filter.key]?.[0] || "", e.target.value])}
                            />
                          </div>
                        ) : (
                          <Input
                            id={filter.key}
                            type={filter.type}
                            placeholder={filter.placeholder}
                            value={filterValues[filter.key] || ""}
                            onChange={(e) => handleFilterChange(filter.key, e.target.value)}
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </PopoverContent>
              </Popover>
            )}
          </div>

          <div className="flex items-center space-x-2">
            {exportable && (
              <Button variant="outline" onClick={exportData} className="border-purple-200 text-purple-700 hover:bg-purple-50 hover:border-purple-300 hover:text-purple-800 transition-all duration-200">
                <Download className="mr-2 h-4 w-4" />
                Dışa Aktar
              </Button>
            )}
          </div>
        </div>
      )}
      
      {/* Export button for query mode */}
      {queryMode && (
        <div className="flex justify-end">
          {exportable && (
            <Button variant="outline" onClick={exportData} className="border-purple-200 text-purple-700 hover:bg-purple-50 hover:border-purple-300 hover:text-purple-800 transition-all duration-200">
              <Download className="mr-2 h-4 w-4" />
              Dışa Aktar
            </Button>
          )}
        </div>
      )}

      {/* Table */}
      <div className="rounded-md border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b bg-muted/50">
              <tr>
                {columns.map((column) => (
                  <th
                    key={String(column.key)}
                    className={cn(
                      "px-4 py-3 text-left font-medium text-muted-foreground",
                      column.sortable && "cursor-pointer hover:text-foreground select-none",
                      column.className
                    )}
                    style={column.width ? { width: column.width } : undefined}
                    onClick={() => column.sortable && handleSort(String(column.key))}
                  >
                    <div className="flex items-center space-x-1">
                      <span>{column.header}</span>
                      {column.sortable && (
                        <div className="ml-2">
                          {sortConfig?.key === column.key ? (
                            sortConfig.direction === 'asc' ? (
                              <ChevronUp className="h-4 w-4" />
                            ) : (
                              <ChevronDown className="h-4 w-4" />
                            )
                          ) : (
                            <ChevronsUpDown className="h-4 w-4 opacity-50" />
                          )}
                        </div>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={columns.length} className="px-4 py-8 text-center">
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                      <div className="ml-2 text-muted-foreground">
                        <div>Yükleniyor...</div>
                        {loadingMessage && (
                          <div className="text-xs mt-1">{loadingMessage}</div>
                        )}
                      </div>
                    </div>
                  </td>
                </tr>
              ) : sortedData.length === 0 ? (
                <tr>
                  <td colSpan={columns.length} className="px-4 py-8 text-center">
                    {emptyState || (
                      <div className="text-muted-foreground">
                        <p>Veri bulunamadı</p>
                        {activeFiltersCount > 0 && (
                          <Button variant="link" onClick={clearFilters} className="mt-2">
                            Filtreleri temizle
                          </Button>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              ) : (
                sortedData.map((item, index) => (
                  <tr
                    key={index}
                    className={cn(
                      "border-b transition-colors hover:bg-muted/50",
                      onRowClick && "cursor-pointer"
                    )}
                    onClick={() => onRowClick?.(item)}
                  >
                    {columns.map((column) => (
                      <td
                        key={String(column.key)}
                        className={cn("px-4 py-3", column.className)}
                      >
                        {column.render
                          ? column.render(item)
                          : String(getNestedValue(item, column.key as string) || "")}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Results info */}
      {!loading && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <div>
            {sortedData.length} / {data.length} kayıt gösteriliyor
            {activeFiltersCount > 0 && " (filtrelenmiş)"}
          </div>
        </div>
      )}
    </div>
  )
}

// Helper function to get nested object values
function getNestedValue(obj: any, path: string): any {
  return path.split('.').reduce((current, key) => current?.[key], obj)
}
