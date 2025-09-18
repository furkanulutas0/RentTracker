"use client"

import React, { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuthStore } from "@/store/auth-store"
import { contractApi, ContractStatus, type ContractSummaryDto, type CreateContractDto } from "@/lib/api/contract"
import { propertyApi, type PropertySummaryDto } from "@/lib/api/property"
import { tenantApi, type TenantSummaryDto } from "@/lib/api/tenant"
import { ArrowLeft, Save, Building2, User } from "lucide-react"

interface EditContractPageProps {
  params: Promise<{ id: string }>
}

export default function EditContractPage({ params }: EditContractPageProps) {
  const router = useRouter()
  const { token } = useAuthStore()
  const [loading, setLoading] = useState(false)
  const [initialLoading, setInitialLoading] = useState(true)
  const [properties, setProperties] = useState<PropertySummaryDto[]>([])
  const [tenants, setTenants] = useState<TenantSummaryDto[]>([])
  
  const resolvedParams = React.use(params)
  const contractId = parseInt(resolvedParams.id)
  
  const [formData, setFormData] = useState<CreateContractDto>({
    propertyId: 0,
    tenantId: 0,
    startDate: "",
    endDate: "",
    monthlyRent: 0,
    deposit: 0,
    annualIncreaseRate: 0,
    paymentDay: 1,
    contractFile: "",
    status: ContractStatus.Draft,
  })

  useEffect(() => {
    if (!token || !contractId) return

    const loadData = async () => {
      try {
        setInitialLoading(true)
        const [contract, propertiesResponse, tenantsResponse] = await Promise.all([
          contractApi.getContractById(token, contractId),
          propertyApi.getProperties(token, 1, 100),
          tenantApi.getTenants(token, 1, 100),
        ])
        
        setProperties(propertiesResponse.items)
        setTenants(tenantsResponse.items)
        
        // Convert ContractDto to CreateContractDto format
        setFormData({
          propertyId: contract.propertyId,
          tenantId: contract.tenantId,
          startDate: contract.startDate?.split('T')[0] || "", // Format date for input
          endDate: contract.endDate?.split('T')[0] || "",
          monthlyRent: contract.monthlyRent,
          deposit: contract.deposit,
          annualIncreaseRate: contract.annualIncreaseRate,
          paymentDay: contract.paymentDay,
          contractFile: contract.contractFile || "",
          status: contract.status,
        })
      } catch (error) {
        console.error("Error loading data:", error)
        router.push("/contracts")
      } finally {
        setInitialLoading(false)
      }
    }

    loadData()
  }, [token, contractId, router])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    
    if (type === "number") {
      const numValue = value === "" ? 0 : Number(value)
      setFormData(prev => ({ ...prev, [name]: numValue }))
    } else {
      setFormData(prev => ({ ...prev, [name]: value }))
    }
  }

  const handlePropertyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const propertyId = parseInt(e.target.value)
    const selectedProperty = properties.find(p => p.id === propertyId)
    
    setFormData(prev => ({
      ...prev,
      propertyId,
      // Keep existing rent value when changing property in edit mode
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!token) return

    // Validation
    if (!formData.propertyId || !formData.tenantId) {
      alert("Lütfen mülk ve kiracı seçiniz.")
      return
    }

    if (!formData.startDate || !formData.endDate) {
      alert("Lütfen başlangıç ve bitiş tarihlerini giriniz.")
      return
    }

    if (new Date(formData.endDate) <= new Date(formData.startDate)) {
      alert("Bitiş tarihi başlangıç tarihinden sonra olmalıdır.")
      return
    }

    try {
      setLoading(true)
      await contractApi.updateContract(token, contractId, formData)
      router.push(`/contracts/${contractId}`)
    } catch (error) {
      console.error("Error updating contract:", error)
      alert("Sözleşme güncellenirken bir hata oluştu.")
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
        <div className="max-w-7xl mx-auto">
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
              <h1 className="text-3xl font-bold tracking-tight">Sözleşme Düzenle</h1>
              <p className="text-muted-foreground">
                Sözleşme bilgilerini güncelleyin.
              </p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-8 max-w-3xl mx-auto">
            {/* Basic Information */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4">Temel Bilgiler</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="propertyId">Mülk *</Label>
                  <select
                    id="propertyId"
                    name="propertyId"
                    value={formData.propertyId}
                    onChange={handlePropertyChange}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    required
                  >
                    <option value={0}>Mülk seçiniz</option>
                    {properties.map(property => (
                      <option key={property.id} value={property.id}>
                        {property.title} - {property.address}
                      </option>
                    ))}
                  </select>
                  {formData.propertyId > 0 && (
                    <div className="mt-2 p-3 bg-muted rounded-md">
                      <div className="flex items-center gap-2 text-sm">
                        <Building2 className="w-4 h-4" />
                        <span className="font-medium">
                          {properties.find(p => p.id === formData.propertyId)?.title}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {properties.find(p => p.id === formData.propertyId)?.address}
                      </p>
                    </div>
                  )}
                </div>

                <div>
                  <Label htmlFor="tenantId">Kiracı *</Label>
                  <select
                    id="tenantId"
                    name="tenantId"
                    value={formData.tenantId}
                    onChange={handleInputChange}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    required
                  >
                    <option value={0}>Kiracı seçiniz</option>
                    {tenants.map(tenant => (
                      <option key={tenant.id} value={tenant.id}>
                        {tenant.firstName} {tenant.lastName} - {tenant.email}
                      </option>
                    ))}
                  </select>
                  {formData.tenantId > 0 && (
                    <div className="mt-2 p-3 bg-muted rounded-md">
                      <div className="flex items-center gap-2 text-sm">
                        <User className="w-4 h-4" />
                        <span className="font-medium">
                          {tenants.find(t => t.id === formData.tenantId)?.firstName} {tenants.find(t => t.id === formData.tenantId)?.lastName}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {tenants.find(t => t.id === formData.tenantId)?.email}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Date Information */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4">Tarih Bilgileri</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="startDate">Başlangıç Tarihi *</Label>
                  <Input
                    id="startDate"
                    name="startDate"
                    type="date"
                    value={formData.startDate}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="endDate">Bitiş Tarihi *</Label>
                  <Input
                    id="endDate"
                    name="endDate"
                    type="date"
                    value={formData.endDate}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>
            </div>

            {/* Financial Information */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4">Mali Bilgiler</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="monthlyRent">Aylık Kira (₺) *</Label>
                  <Input
                    id="monthlyRent"
                    name="monthlyRent"
                    type="number"
                    value={formData.monthlyRent}
                    onChange={handleInputChange}
                    min="0"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="deposit">Depozito (₺) *</Label>
                  <Input
                    id="deposit"
                    name="deposit"
                    type="number"
                    value={formData.deposit}
                    onChange={handleInputChange}
                    min="0"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="annualIncreaseRate">Yıllık Artış Oranı (%)</Label>
                  <Input
                    id="annualIncreaseRate"
                    name="annualIncreaseRate"
                    type="number"
                    value={formData.annualIncreaseRate}
                    onChange={handleInputChange}
                    min="0"
                    max="100"
                    step="0.1"
                  />
                </div>

                <div>
                  <Label htmlFor="paymentDay">Ödeme Günü (1-31)</Label>
                  <Input
                    id="paymentDay"
                    name="paymentDay"
                    type="number"
                    value={formData.paymentDay}
                    onChange={handleInputChange}
                    min="1"
                    max="31"
                  />
                </div>
              </div>
            </div>

            {/* Additional Information */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4">Ek Bilgiler</h2>
              <div>
                <Label htmlFor="contractFile">Sözleşme Dosyası (URL)</Label>
                <Input
                  id="contractFile"
                  name="contractFile"
                  value={formData.contractFile || ""}
                  onChange={handleInputChange}
                  placeholder="https://example.com/contract.pdf"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Sözleşme belgesinin bulunduğu URL adresini giriniz (isteğe bağlı)
                </p>
              </div>
            </div>

            {/* Submit */}
            <div className="flex gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
                disabled={loading}
                className="border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400 transition-colors duration-200"
              >
                İptal
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg hover:shadow-xl transition-all duration-200"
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