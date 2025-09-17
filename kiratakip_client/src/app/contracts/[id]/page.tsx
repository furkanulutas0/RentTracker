"use client"

import React, { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Button } from "@/components/ui/button"
import { useAuthStore } from "@/store/auth-store"
import { contractApi, type ContractDto, ContractStatus } from "@/lib/api/contract"
import { paymentApi, type PaymentSummaryDto, PaymentStatus, PaymentMethod } from "@/lib/api/payment"
import { ArrowLeft, Edit, Trash2, MapPin, User, Calendar, Home, CreditCard, FileText, Ban, ExternalLink } from "lucide-react"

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

const paymentStatusLabels = {
  [PaymentStatus.Pending]: "Pending",
  [PaymentStatus.Paid]: "Paid",
  [PaymentStatus.Late]: "Overdue",
  [PaymentStatus.Partial]: "Partial",
}

const paymentMethodLabels = {
  [PaymentMethod.BankTransfer]: "Bank Transfer",
  [PaymentMethod.Cash]: "Cash",
  [PaymentMethod.Other]: "TBD", // To Be Determined
}

const paymentStatusColors = {
  [PaymentStatus.Pending]: "bg-yellow-100 text-yellow-800",
  [PaymentStatus.Paid]: "bg-green-100 text-green-800",
  [PaymentStatus.Late]: "bg-red-100 text-red-800",
  [PaymentStatus.Partial]: "bg-orange-100 text-orange-800",
}

interface ContractDetailPageProps {
  params: Promise<{ id: string }>
}

export default function ContractDetailPage({ params }: ContractDetailPageProps) {
  const router = useRouter()
  const { token } = useAuthStore()
  const [contract, setContract] = useState<ContractDto | null>(null)
  const [payments, setPayments] = useState<PaymentSummaryDto[]>([])
  const [loading, setLoading] = useState(true)
  const [paymentsLoading, setPaymentsLoading] = useState(true)
  
  const resolvedParams = React.use(params)
  const contractId = parseInt(resolvedParams.id)

  useEffect(() => {
    if (!token || !contractId) return

    const loadContract = async () => {
      try {
        setLoading(true)
        const data = await contractApi.getContractById(token, contractId)
        setContract(data)
      } catch (error) {
        console.error("Error loading contract:", error)
        router.push("/contracts")
      } finally {
        setLoading(false)
      }
    }

    const loadPayments = async () => {
      try {
        setPaymentsLoading(true)
        const response = await paymentApi.getPayments(token, 1, 100, undefined, contractId)
        setPayments(response.items)
      } catch (error) {
        console.error("Error loading payments:", error)
      } finally {
        setPaymentsLoading(false)
      }
    }

    loadContract()
    loadPayments()
  }, [token, contractId, router])

  const handleDelete = async () => {
    if (!token || !contract) return

    if (confirm("Bu sözleşmeyi silmek istediğinizden emin misiniz?")) {
      try {
        await contractApi.deleteContract(token, contract.id)
        router.push("/contracts")
      } catch (error) {
        console.error("Error deleting contract:", error)
        alert("Sözleşme silinirken bir hata oluştu.")
      }
    }
  }

  const handleTerminate = async () => {
    if (!token || !contract) return

    if (confirm("Bu sözleşmeyi sonlandırmak istediğinizden emin misiniz?")) {
      try {
        await contractApi.terminateContract(token, contract.id)
        // Reload contract to get updated status
        const updatedContract = await contractApi.getContractById(token, contract.id)
        setContract(updatedContract)
      } catch (error) {
        console.error("Error terminating contract:", error)
        alert("Sözleşme sonlandırılırken bir hata oluştu.")
      }
    }
  }

  const calculateRemainingDays = (endDate: string) => {
    const today = new Date()
    const end = new Date(endDate)
    const diffTime = end.getTime() - today.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </DashboardLayout>
    )
  }

  if (!contract) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <h3 className="text-lg font-semibold">Sözleşme bulunamadı</h3>
          <p className="text-muted-foreground">Bu sözleşme artık mevcut değil.</p>
        </div>
      </DashboardLayout>
    )
  }

  const remainingDays = calculateRemainingDays(contract.endDate)

  return (
    <DashboardLayout>
      <div className="p-6 lg:p-8 bg-gray-50 min-h-screen">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.back()}
              className="text-gray-600 hover:text-gray-800 hover:bg-white transition-colors duration-200"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Sözleşme #{contract.id}</h1>
              <p className="text-gray-600">{contract.propertyTitle}</p>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Left Column - Lease Overview & Payment History */}
            <div className="lg:col-span-2 space-y-6">
              {/* Lease Overview */}
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <h2 className="text-lg font-semibold mb-6 text-gray-900">Lease Overview</h2>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-6">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Start Date</p>
                    <p className="font-medium text-gray-900">
                      {new Date(contract.startDate).toLocaleDateString('en-US', { 
                        month: 'short', 
                        day: 'numeric', 
                        year: 'numeric' 
                      })}
                    </p>
                  </div>
                  
                  <div>
                    <p className="text-sm text-gray-500 mb-1">End Date</p>
                    <p className="font-medium text-gray-900">
                      {new Date(contract.endDate).toLocaleDateString('en-US', { 
                        month: 'short', 
                        day: 'numeric', 
                        year: 'numeric' 
                      })}
                    </p>
                  </div>
                  
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Rent</p>
                    <p className="font-medium text-gray-900">
                      ₺{(contract.monthlyRent || 0).toLocaleString()}/mo
                    </p>
                  </div>
                  
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Deposit</p>
                    <p className="font-medium text-gray-900">
                      ₺{(contract.deposit || 0).toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Lease Type</p>
                    <p className="font-medium text-gray-900">Fixed Term</p>
                  </div>
                  
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Status</p>
                    <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${
                      contract.status === ContractStatus.Active ? 'bg-green-100 text-green-800' :
                      contract.status === ContractStatus.Expired ? 'bg-red-100 text-red-800' :
                      contract.status === ContractStatus.Terminated ? 'bg-orange-100 text-orange-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {contract.status === ContractStatus.Active ? 'Active' :
                       contract.status === ContractStatus.Expired ? 'Expired' :
                       contract.status === ContractStatus.Terminated ? 'Terminated' : 'Draft'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Payment History */}
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-semibold text-gray-900">Payment History</h2>
                  <Button
                    onClick={() => router.push(`/payments/create?contractId=${contract.id}`)}
                    className="bg-blue-600 hover:bg-blue-700 text-white text-sm px-4 py-2 rounded transition-colors duration-200"
                  >
                    + Log Payment
                  </Button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="pb-3 text-left text-sm font-medium text-gray-500">Due Date</th>
                        <th className="pb-3 text-left text-sm font-medium text-gray-500">Paid Date</th>
                        <th className="pb-3 text-left text-sm font-medium text-gray-500">Amount Due</th>
                        <th className="pb-3 text-left text-sm font-medium text-gray-500">Amount Paid</th>
                        <th className="pb-3 text-left text-sm font-medium text-gray-500">Status</th>
                        <th className="pb-3 text-left text-sm font-medium text-gray-500">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {paymentsLoading ? (
                        <tr>
                          <td colSpan={6} className="py-8 text-center">
                            <div className="flex items-center justify-center">
                              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                              <span className="ml-2 text-sm text-gray-600">Ödemeler yükleniyor...</span>
                            </div>
                          </td>
                        </tr>
                      ) : payments.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-8 text-center text-sm text-gray-500">
                            Bu sözleşme için henüz ödeme bulunmuyor
                          </td>
                        </tr>
                      ) : (
                        payments.map((payment) => (
                          <tr key={payment.id} className="hover:bg-gray-50">
                            <td className="py-4 text-sm text-gray-900">
                              {new Date(payment.dueDate).toLocaleDateString('en-US', { 
                                month: 'short', 
                                day: 'numeric', 
                                year: 'numeric' 
                              })}
                            </td>
                            <td className="py-4 text-sm text-gray-900">
                              {payment.status === PaymentStatus.Paid && payment.paymentDate ? 
                                new Date(payment.paymentDate).toLocaleDateString('en-US', { 
                                  month: 'short', 
                                  day: 'numeric', 
                                  year: 'numeric' 
                                }) : 
                                <span className="text-gray-500">-</span>
                              }
                            </td>
                            <td className="py-4 text-sm text-gray-900">
                              ₺{(payment.amount || 0).toLocaleString()}
                            </td>
                            <td className="py-4 text-sm text-gray-900">
                              {payment.status === PaymentStatus.Paid ? 
                                `₺${(payment.amount || 0).toLocaleString()}` : 
                                "₺0.00"
                              }
                            </td>
                            <td className="py-4">
                              <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${paymentStatusColors[payment.status]}`}>
                                {paymentStatusLabels[payment.status]}
                              </span>
                            </td>
                            <td className="py-4">
                              <Button 
                                variant="link" 
                                className="text-blue-600 hover:text-blue-800 text-sm p-0 h-auto"
                                onClick={() => router.push(`/payments/${payment.id}`)}
                              >
                                View
                              </Button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Right Column - Progress & Info Cards */}
            <div className="space-y-6">
              {/* Rent Payment Progress */}
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <h3 className="text-lg font-semibold mb-4 text-gray-900">Rent Payment Progress</h3>
                
                {paymentsLoading ? (
                  <div className="flex items-center justify-center py-4">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                    <span className="ml-2 text-sm text-gray-600">Yükleniyor...</span>
                  </div>
                ) : (
                  <>
                    <div className="mb-4">
                      {(() => {
                        const totalPayments = payments.length
                        const paidPayments = payments.filter(p => p.status === PaymentStatus.Paid).length
                        const progressPercentage = totalPayments > 0 ? (paidPayments / totalPayments) * 100 : 0
                        const totalPaid = payments
                          .filter(p => p.status === PaymentStatus.Paid)
                          .reduce((sum, p) => sum + (p.amount || 0), 0)
                        const totalDue = payments.reduce((sum, p) => sum + (p.amount || 0), 0)
                        
                        return (
                          <>
                            <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
                              <div 
                                className="bg-green-500 h-3 rounded-full transition-all duration-300" 
                                style={{ width: `${progressPercentage}%` }}
                              ></div>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-sm text-gray-600">
                                {paidPayments} of {totalPayments} payments paid
                              </span>
                              <span className="text-sm font-semibold text-gray-900">
                                {progressPercentage.toFixed(1)}%
                              </span>
                            </div>
                            <p className="text-sm text-gray-600 mt-2">
                              ₺{totalPaid.toLocaleString()} paid of ₺{totalDue.toLocaleString()} total
                            </p>
                          </>
                        )
                      })()}
                    </div>
                  </>
                )}
              </div>

              {/* Tenant Card */}
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <h3 className="text-lg font-semibold mb-4 text-gray-900">Tenant</h3>
                
                <div className="flex items-start gap-3 mb-4">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <User className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{contract.tenantName}</p>
                    <p className="text-sm text-gray-500">Primary Tenant</p>
                  </div>
                </div>

                <div className="space-y-2 text-sm">
                  <p className="text-gray-600">
                    <span className="font-medium">Email:</span> {contract.tenantEmail}
                  </p>
                  <p className="text-gray-600">
                    <span className="font-medium">Phone:</span> -
                  </p>
                </div>
              </div>

              {/* Property Card */}
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <h3 className="text-lg font-semibold mb-4 text-gray-900">Property</h3>
                
                <div className="mb-4">
                  <p className="font-medium text-gray-900 mb-1">{contract.propertyTitle}</p>
                  <p className="text-sm text-gray-600 mb-3">{contract.propertyAddress}</p>
                  <p className="text-sm text-gray-600">2 Bed   1 Bath   950 sqft</p>
                </div>

                <Button
                  variant="link"
                  className="text-blue-600 hover:text-blue-800 p-0 h-auto text-sm"
                  onClick={() => router.push(`/properties/${contract.propertyId}`)}
                >
                  View Property Details
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
