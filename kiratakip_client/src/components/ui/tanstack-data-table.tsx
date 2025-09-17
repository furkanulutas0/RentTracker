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
import { ChevronDown, ChevronUp, ChevronsUpDown, Download, Filter, Search, X, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

export interface FilterConfig {
  key: string
  label: string
  type: 'text' | 'select' | 'date' | 'number' | 'daterange'
  options?: { value: string | number; label: string }[]
  placeholder?: string
  category?: 'basic' | 'advanced' // New property to categorize filters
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
}: TanStackDataTableProps<TData, TValue>) {
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = React.useState({})
  const [globalFilter, setGlobalFilter] = React.useState("")
  const [filterValues, setFilterValues] = React.useState<Record<string, any>>({})
  const [showAdvancedFilters, setShowAdvancedFilters] = React.useState(false)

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

  // Separate filters into basic and advanced categories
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
      {/* Query Mode Toolbar */}
      {queryMode && filters.length > 0 && (
        <div className="rounded-xl bg-white p-6 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Arama Kriterleri</h3>
            <div className="flex items-center gap-2">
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
          
          {/* Basic Filters Section */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {searchable && (
              <div className="space-y-2">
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

          {/* Advanced Filters Section */}
          {showAdvancedFilters && advancedFilters.length > 0 && (
            <div className="mt-6 pt-6">
              <h4 className="text-sm font-medium text-muted-foreground mb-4">Gelişmiş Filtreler</h4>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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
          
          {/* Query Button moved to bottom-right */}
          <div className="flex justify-end mt-6">
            <Button 
              onClick={handleQuery} 
              className="flex items-center gap-2 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white shadow-md hover:shadow-lg transition-all duration-200" 
              size="lg"
            >
              <Search className="h-4 w-4" />
              {queryButtonText}
            </Button>
          </div>
        </div>
      )}
      
      {/* Regular Search Bar for non-query mode */}
      {!queryMode && searchable && (
        <div className="flex items-center space-x-2">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder={searchPlaceholder}
              value={globalFilter}
              onChange={(e) => setGlobalFilter(e.target.value)}
              className="pl-10"
            />
          </div>
          {exportable && (
            <Button 
              variant="outline" 
              onClick={exportData} 
              className="border-purple-200 text-purple-700 hover:bg-purple-50 hover:border-purple-300 hover:text-purple-800 transition-all duration-200"
            >
              <Download className="mr-2 h-4 w-4" />
              Dışa Aktar
            </Button>
          )}
        </div>
      )}

      {/* Export button for query mode */}
      {queryMode && exportable && (
        <div className="flex justify-end">
          <Button 
            variant="outline" 
            onClick={exportData} 
            className="border-purple-200 text-purple-700 hover:bg-purple-50 hover:border-purple-300 hover:text-purple-800 transition-all duration-200"
          >
            <Download className="mr-2 h-4 w-4" />
            Dışa Aktar
          </Button>
        </div>
      )}

      {/* Table */}
      <div className="rounded-xl bg-white shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <th
                      key={header.id}
                      className="px-4 py-3 text-left font-semibold text-gray-700"
                    >
                      {header.isPlaceholder ? null : (
                        <div
                          className={cn(
                            "flex items-center space-x-1",
                            header.column.getCanSort() && "cursor-pointer hover:text-gray-900 select-none"
                          )}
                          onClick={header.column.getToggleSortingHandler()}
                        >
                          <span>
                            {flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                          </span>
                          {header.column.getCanSort() && (
                            <div className="ml-2">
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
                table.getRowModel().rows.map((row) => (
                  <tr
                    key={row.id}
                    data-state={row.getIsSelected() && "selected"}
                    className={cn(
                      "transition-colors hover:bg-gray-50 border-b border-gray-50/50",
                      onRowClick && "cursor-pointer"
                    )}
                    onClick={() => onRowClick?.(row.original)}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="px-4 py-3">
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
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

      {/* Pagination */}
      {!loading && table.getPageCount() > 1 && (
        <div className="flex items-center justify-between space-x-2 py-4">
          <div className="text-sm text-muted-foreground">
            {table.getFilteredSelectedRowModel().rows.length > 0 && (
              <span>
                {table.getFilteredSelectedRowModel().rows.length} / {table.getFilteredRowModel().rows.length} satır seçildi
              </span>
            )}
          </div>
          <div className="flex items-center space-x-2">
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
              <span className="text-sm text-muted-foreground">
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

      {/* Results info */}
      {!loading && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <div>
            {table.getFilteredRowModel().rows.length} / {data.length} kayıt gösteriliyor
            {activeFiltersCount > 0 && " (filtrelenmiş)"}
          </div>
        </div>
      )}
    </div>
  )
}
