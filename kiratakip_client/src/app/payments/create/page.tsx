"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuthStore } from "@/store/auth-store"
import { paymentApi, type CreatePaymentDto, PaymentMethod, PaymentStatus } from "@/lib/api/payment"
import { contractApi, type ContractSummaryDto } from "@/lib/api/contract"
import { ArrowLeft, Save, FileText } from "lucide-react"

const paymentMethods = [
  { value: PaymentMethod.BankTransfer, label: "Banka Havalesi" },
  { value: PaymentMethod.Cash, label: "Nakit" },
  { value: PaymentMethod.Other, label: "Diğer" },
]

export default function CreatePaymentPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { token } = useAuthStore()
  const [loading, setLoading] = useState(false)
  const [contracts, setContracts] = useState<ContractSummaryDto[]>([])
  const [loadingData, setLoadingData] = useState(true)
  
  // Get pre-selected contract ID from URL params
  const preSelectedContractId = searchParams.get('contractId')
  
  const [formData, setFormData] = useState({
    contractId: preSelectedContractId ? parseInt(preSelectedContractId) : 0,
    tenantId: 0,
    amount: 0,
    paymentDate: "",
    paymentMethod: PaymentMethod.BankTransfer, // User will select actual method
    status: PaymentStatus.Pending,
    dueDate: "",
    description: "",
  })

  useEffect(() => {
    if (!token) return

    const loadContracts = async () => {
      try {
        setLoadingData(true)
        const response = await contractApi.getContracts(token, 1, 100) // Get more items for selection
        setContracts(response.items)
        
        // If a contract is pre-selected, set its monthly rent as default amount and tenantId
        if (preSelectedContractId) {
          const selectedContract = response.items.find(
            c => c.id === parseInt(preSelectedContractId)
          )
          if (selectedContract) {
            setFormData(prev => ({
              ...prev,
              tenantId: selectedContract.tenantId,
              amount: selectedContract.monthlyRent,
            }))
          }
        }
      } catch (error) {
        console.error("Error loading contracts:", error)
      } finally {
        setLoadingData(false)
      }
    }

    loadContracts()
  }, [token, preSelectedContractId])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target
    
    if (type === "number") {
      const numValue = value === "" ? 0 : Number(value)
      setFormData(prev => ({ ...prev, [name]: numValue }))
    } else {
      setFormData(prev => ({ ...prev, [name]: value }))
    }
  }

  const handleContractChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const contractId = parseInt(e.target.value)
    const selectedContract = contracts.find(c => c.id === contractId)
    
    setFormData(prev => ({
      ...prev,
      contractId,
      tenantId: selectedContract ? selectedContract.tenantId : 0,
      amount: selectedContract ? selectedContract.monthlyRent : 0,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!token) return

    // Validation
    if (!formData.contractId) {
      alert("Lütfen sözleşme seçiniz.")
      return
    }

    if (!formData.dueDate) {
      alert("Lütfen vade tarihini giriniz.")
      return
    }

    if (formData.amount <= 0) {
      alert("Lütfen geçerli bir tutar giriniz.")
      return
    }

    if (!formData.tenantId) {
      alert("Kiracı bilgisi eksik. Lütfen sözleşme seçiniz.")
      return
    }

    try {
      setLoading(true)
      
      // Prepare the payment data according to CreatePaymentDto interface
      const paymentData: CreatePaymentDto = {
        tenantId: formData.tenantId,
        contractId: formData.contractId,
        amount: formData.amount,
        paymentDate: formData.paymentDate || new Date().toISOString().split('T')[0]!, // Default to today if not set
        paymentMethod: formData.paymentMethod,
        status: formData.paymentDate ? PaymentStatus.Paid : PaymentStatus.Pending, // Set status based on whether payment date is provided
        description: formData.description || undefined,
        dueDate: formData.dueDate || undefined,
      }
      
      await paymentApi.createPayment(token, paymentData)
      router.push("/payments")
    } catch (error) {
      console.error("Error creating payment:", error)
      alert("Ödeme oluşturulurken bir hata oluştu.")
    } finally {
      setLoading(false)
    }
  }

  if (loadingData) {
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
        <div className="max-w-4xl mx-auto">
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
              <h1 className="text-3xl font-bold tracking-tight">Yeni Ödeme Ekle</h1>
              <p className="text-muted-foreground">
                Yeni bir ödeme kaydı oluşturun.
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
                  <Label htmlFor="contractId">Sözleşme *</Label>
                  <select
                    id="contractId"
                    name="contractId"
                    value={formData.contractId}
                    onChange={handleContractChange}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    required
                  >
                    <option value={0}>Sözleşme seçiniz</option>
                    {contracts.map(contract => (
                      <option key={contract.id} value={contract.id}>
                        {contract.propertyTitle} - {contract.tenantName}
                      </option>
                    ))}
                  </select>
                  {formData.contractId > 0 && (
                    <div className="mt-2 p-3 bg-muted rounded-md">
                      <div className="flex items-center gap-2 text-sm">
                        <FileText className="w-4 h-4" />
                        <span className="font-medium">
                          {contracts.find(c => c.id === formData.contractId)?.propertyTitle}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        Kiracı: {contracts.find(c => c.id === formData.contractId)?.tenantName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Aylık Kira: ₺{(contracts.find(c => c.id === formData.contractId)?.monthlyRent || 0).toLocaleString()}
                      </p>
                    </div>
                  )}
                </div>

                <div>
                  <Label htmlFor="paymentMethod">Ödeme Yöntemi *</Label>
                  <select
                    id="paymentMethod"
                    name="paymentMethod"
                    value={formData.paymentMethod}
                    onChange={handleInputChange}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    required
                  >
                    {paymentMethods.map(method => (
                      <option key={method.value} value={method.value}>
                        {method.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <Label htmlFor="amount">Tutar (₺) *</Label>
                  <Input
                    id="amount"
                    name="amount"
                    type="number"
                    value={formData.amount}
                    onChange={handleInputChange}
                    min="0"
                    step="0.01"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="dueDate">Vade Tarihi *</Label>
                  <Input
                    id="dueDate"
                    name="dueDate"
                    type="date"
                    value={formData.dueDate}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="paymentDate">Ödeme Tarihi</Label>
                  <Input
                    id="paymentDate"
                    name="paymentDate"
                    type="date"
                    value={formData.paymentDate}
                    onChange={handleInputChange}
                    placeholder="Ödeme yapılmışsa tarih girin"
                  />
                </div>

                <div className="sm:col-span-2">
                  <Label htmlFor="description">Açıklama</Label>
                  <textarea
                    id="description"
                    name="description"
                    value={formData.description || ""}
                    onChange={handleInputChange}
                    placeholder="Ödeme ile ilgili ek bilgiler..."
                    className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  />
                </div>
              </div>
            </div>

            {/* Submit */}
            <div className="flex gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
                disabled={loading}
              >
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
                Ödeme Ekle
              </Button>
            </div>
          </form>
        </div>
      </div>
    </DashboardLayout>
  )
}
