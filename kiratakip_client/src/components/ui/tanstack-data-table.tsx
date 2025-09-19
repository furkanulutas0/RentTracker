"use client"

import * as React from "react"
import {
  type ColumnDef,
  type SortingState,
  type ColumnFiltersState,
  type VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table"
import { ChevronDown, ChevronUp, ChevronsUpDown, Download, Filter, Search, X, ChevronRight, Grid, List, Eye, EyeOff } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

export interface FilterConfig {
  key: string
  label: string
  type: 'text' | 'select' | 'date' | 'number' | 'daterange'
  options?: { value: string | number; label: string }[]
  placeholder?: string
  category?: 'basic' | 'advanced'
}

export interface TanStackDataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  filters?: FilterConfig[]
  searchable?: boolean
  searchPlaceholder?: string
  exportable?: boolean
  exportFilename?: string
  loading?: boolean
  loadingMessage?: string
  emptyState?: React.ReactNode
  onRowClick?: (row: TData) => void
  className?: string
  queryMode?: boolean
  onQuery?: (filters: Record<string, any>, searchTerm: string) => void
  queryButtonText?: string
  pageSize?: number
  mobileCardView?: boolean
  mobileCardRenderer?: (row: TData) => React.ReactNode
}

export function TanStackDataTable<TData, TValue>({
  columns,
  data,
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
  pageSize = 10,
  mobileCardView = false,
  mobileCardRenderer,
}: TanStackDataTableProps<TData, TValue>) {
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = React.useState({})
  const [globalFilter, setGlobalFilter] = React.useState("")
  const [filterValues, setFilterValues] = React.useState<Record<string, any>>({})
  const [showAdvancedFilters, setShowAdvancedFilters] = React.useState(false)
  const [viewMode, setViewMode] = React.useState<'table' | 'cards'>('table')
  const [isMobile, setIsMobile] = React.useState(false)

  const table = useReactTable({
    data,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: "includesString",
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
      globalFilter: queryMode ? "" : globalFilter,
    },
    initialState: {
      pagination: {
        pageSize: pageSize,
      },
    },
  })

  // Detect mobile screen size
  React.useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
      // Auto switch to card view on mobile if mobileCardView is enabled
      if (mobileCardView && window.innerWidth < 768) {
        setViewMode('cards')
      } else if (mobileCardView && window.innerWidth >= 768) {
        setViewMode('table')
      }
    }
    
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [mobileCardView])

  // Auto-hide less important columns on mobile
  React.useEffect(() => {
    if (isMobile) {
      const newVisibility: VisibilityState = {}
      columns.forEach((col) => {
        const columnId = col.id || 'unknown'
        // Hide columns that are marked as less important for mobile
        const meta = col.meta as any
        if (meta?.mobileHidden) {
          newVisibility[columnId] = false
        }
      })
      setColumnVisibility(newVisibility)
    } else {
      // Show all columns on desktop
      setColumnVisibility({})
    }
  }, [isMobile, columns])

  const handleFilterChange = (key: string, value: any) => {
    setFilterValues(prev => ({
      ...prev,
      [key]: value
    }))
  }

  const clearFilters = () => {
    setFilterValues({})
    setGlobalFilter("")
    table.resetColumnFilters()
  }

  const basicFilters = filters.filter(filter => filter.category !== 'advanced')
  const advancedFilters = filters.filter(filter => filter.category === 'advanced')

  const handleQuery = () => {
    if (queryMode && onQuery) {
      onQuery(filterValues, globalFilter)
    }
  }

  const exportData = () => {
    if (!exportable) return

    const headers = columns.map(col => 
      typeof col.header === 'string' ? col.header : 
      typeof col.header === 'function' ? 'Column' : 
      col.id || 'Column'
    ).join(',')
    
    const rows = table.getFilteredRowModel().rows.map(row =>
      row.getVisibleCells().map(cell => {
        const value = cell.getValue()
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
  ).length + (globalFilter ? 1 : 0)

  return (
    <div className={cn("space-y-4", className)}>
      {queryMode && filters.length > 0 && (
        <div className="rounded-xl bg-white p-4 sm:p-6 shadow-lg">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 gap-2">
            <h3 className="text-lg font-semibold">Arama Kriterleri</h3>
            <div className="flex items-center gap-2 flex-wrap">
              {advancedFilters.length > 0 && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                  className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                >
                  <ChevronRight className={cn("h-4 w-4 mr-1 transition-transform", showAdvancedFilters && "rotate-90")} />
                  {showAdvancedFilters ? 'Gelişmiş Filtreleri Gizle' : 'Gelişmiş Filtreler'}
                </Button>
              )}
              {activeFiltersCount > 0 && (
                <Button variant="ghost" size="sm" onClick={clearFilters}>
                  <X className="h-4 w-4 mr-1" />
                  Temizle
                </Button>
              )}
            </div>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {searchable && (
              <div className="space-y-2 sm:col-span-2 lg:col-span-1">
                <Label>Genel Arama</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                  <Input
                    placeholder={searchPlaceholder}
                    value={globalFilter}
                    onChange={(e) => setGlobalFilter(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
            )}
            
            {basicFilters.map((filter) => (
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

          {showAdvancedFilters && advancedFilters.length > 0 && (
            <div className="mt-6 pt-6 border-t">
              <h4 className="text-sm font-medium text-muted-foreground mb-4">Gelişmiş Filtreler</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {advancedFilters.map((filter) => (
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
            </div>
          )}
          
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mt-6">
            <div className="flex items-center gap-2 order-2 sm:order-1">
              {exportable && (
                <Button 
                  variant="outline" 
                  onClick={exportData} 
                  size="sm"
                  className="border-purple-200 text-purple-700 hover:bg-purple-50 hover:border-purple-300 hover:text-purple-800 transition-all duration-200"
                >
                  <Download className="mr-2 h-4 w-4" />
                  Dışa Aktar
                </Button>
              )}
            </div>
            <Button 
              onClick={handleQuery} 
              className="flex items-center gap-2 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white shadow-md hover:shadow-lg transition-all duration-200 w-full sm:w-auto order-1 sm:order-2" 
              size="lg"
            >
              <Search className="h-4 w-4" />
              {queryButtonText}
            </Button>
          </div>
        </div>
      )}
      
      {!queryMode && searchable && (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-2 sm:space-y-0 sm:space-x-2">
          <div className="relative max-w-sm w-full sm:w-auto">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder={searchPlaceholder}
              value={globalFilter}
              onChange={(e) => setGlobalFilter(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
            {exportable && (
              <Button 
                variant="outline" 
                onClick={exportData} 
                size="sm"
                className="border-purple-200 text-purple-700 hover:bg-purple-50 hover:border-purple-300 hover:text-purple-800 transition-all duration-200"
              >
                <Download className="mr-2 h-4 w-4" />
                Dışa Aktar
              </Button>
            )}
          </div>
        </div>
      )}

      {/* View Controls and Column Visibility */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-2 sm:space-y-0">
        <div className="flex items-center gap-2">
          {mobileCardView && (
            <div className="flex items-center gap-1 border rounded-lg p-1">
              <Button
                variant={viewMode === 'table' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('table')}
                className="h-8 px-2"
              >
                <List className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'cards' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('cards')}
                className="h-8 px-2"
              >
                <Grid className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          {/* Column Visibility */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <EyeOff className="mr-2 h-4 w-4" />
                Sütunlar
                <ChevronDown className="ml-2 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              {table
                .getAllColumns()
                .filter((column) => column.getCanHide())
                .map((column) => {
                  return (
                    <DropdownMenuCheckboxItem
                      key={column.id}
                      className="capitalize"
                      checked={column.getIsVisible()}
                      onCheckedChange={(value) =>
                        column.toggleVisibility(!!value)
                      }
                    >
                      {typeof column.columnDef.header === 'string' 
                        ? column.columnDef.header 
                        : column.id}
                    </DropdownMenuCheckboxItem>
                  )
                })}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Data Display */}
      {viewMode === 'cards' && mobileCardView ? (
        <div className="space-y-4">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
              <div className="ml-2 text-muted-foreground">
                <div>Yükleniyor...</div>
                {loadingMessage && (
                  <div className="text-xs mt-1">{loadingMessage}</div>
                )}
              </div>
            </div>
          ) : table.getRowModel().rows?.length ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {table.getRowModel().rows.map((row) => (
                <div
                  key={row.id}
                  className={cn(
                    "rounded-xl bg-white shadow-lg p-4 hover:shadow-xl transition-shadow border",
                    onRowClick && "cursor-pointer hover:bg-gray-50"
                  )}
                  onClick={() => onRowClick?.(row.original)}
                >
                  {mobileCardRenderer ? (
                    mobileCardRenderer(row.original)
                  ) : (
                    <div className="space-y-3">
                      {row.getVisibleCells().slice(0, 4).map((cell) => (
                        <div key={cell.id} className="flex justify-between items-start">
                          <span className="text-sm font-medium text-muted-foreground">
                            {typeof cell.column.columnDef.header === 'string' 
                              ? cell.column.columnDef.header 
                              : cell.column.id}:
                          </span>
                          <div className="text-sm text-right max-w-[60%]">
                            {flexRender(
                              cell.column.columnDef.cell,
                              cell.getContext()
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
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
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-xl bg-white shadow-lg">
          <div className="overflow-x-auto">
            <div className="max-h-[70vh] overflow-y-auto">
              <table className="w-full min-w-[700px]">
                <thead className="bg-gradient-to-r from-gray-50 to-gray-100 sticky top-0 z-10">
                  {table.getHeaderGroups().map((headerGroup) => (
                    <tr key={headerGroup.id}>
                      {headerGroup.headers.map((header) => (
                        <th
                          key={header.id}
                          className="px-3 sm:px-4 py-3 text-left font-semibold text-gray-700 whitespace-nowrap"
                          style={{ width: header.getSize() !== 150 ? header.getSize() : undefined }}
                        >
                          {header.isPlaceholder ? null : (
                            <div
                              className={cn(
                                "flex items-center space-x-1",
                                header.column.getCanSort() && "cursor-pointer hover:text-gray-900 select-none"
                              )}
                              onClick={header.column.getToggleSortingHandler()}
                            >
                              <span className="truncate">
                                {flexRender(
                                  header.column.columnDef.header,
                                  header.getContext()
                                )}
                              </span>
                              {header.column.getCanSort() && (
                                <div className="ml-2 flex-shrink-0">
                                  {{ 
                                    asc: <ChevronUp className="h-4 w-4" />,
                                    desc: <ChevronDown className="h-4 w-4" />,
                                  }[header.column.getIsSorted() as string] ?? (
                                    <ChevronsUpDown className="h-4 w-4 opacity-50" />
                                  )}
                                </div>
                              )}
                            </div>
                          )}
                        </th>
                      ))}
                    </tr>
                  ))}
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
                  ) : table.getRowModel().rows?.length ? (
                    table.getRowModel().rows.map((row, index) => (
                      <tr
                        key={row.id}
                        data-state={row.getIsSelected() && "selected"}
                        className={cn(
                          "transition-colors hover:bg-gray-50 border-b border-gray-50/50",
                          onRowClick && "cursor-pointer",
                          index % 2 === 0 ? "bg-white" : "bg-gray-50/30"
                        )}
                        onClick={() => onRowClick?.(row.original)}
                      >
                        {row.getVisibleCells().map((cell) => (
                          <td key={cell.id} className="px-3 sm:px-4 py-3 text-sm">
                            <div className="truncate max-w-[200px]">
                              {flexRender(
                                cell.column.columnDef.cell,
                                cell.getContext()
                              )}
                            </div>
                          </td>
                        ))}
                      </tr>
                    ))
                  ) : (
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
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {!loading && table.getPageCount() > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between space-y-4 sm:space-y-0 sm:space-x-2 py-4">
          <div className="text-sm text-muted-foreground order-2 sm:order-1">
            {table.getFilteredSelectedRowModel().rows.length > 0 && (
              <span>
                {table.getFilteredSelectedRowModel().rows.length} / {table.getFilteredRowModel().rows.length} satır seçildi
              </span>
            )}
          </div>
          <div className="flex items-center space-x-2 order-1 sm:order-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              className="border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400 disabled:opacity-50 transition-colors duration-200"
            >
              Önceki
            </Button>
            
            <div className="flex items-center space-x-1">
              <span className="text-sm text-muted-foreground whitespace-nowrap">
                Sayfa {table.getState().pagination.pageIndex + 1} / {table.getPageCount()}
              </span>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              className="border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400 disabled:opacity-50 transition-colors duration-200"
            >
              Sonraki
            </Button>
          </div>
        </div>
      )}

      {!loading && (
        <div className="flex flex-col sm:flex-row items-center justify-between text-sm text-muted-foreground space-y-2 sm:space-y-0">
          <div>
            {table.getFilteredRowModel().rows.length} / {data.length} kayıt gösteriliyor
            {activeFiltersCount > 0 && " (filtrelenmiş)"}
          </div>
          {isMobile && (
            <div className="text-xs text-center">
              💡 Daha iyi görüntüleme için telefonu yan çevirin
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function getNestedValue(obj: any, path: string): any {
  return path.split('.').reduce((current, key) => current?.[key], obj)
}