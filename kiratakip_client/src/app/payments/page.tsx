"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Button } from "@/components/ui/button";
import {
  TanStackDataTable,
  type FilterConfig,
} from "@/components/ui/tanstack-data-table";
import { type ColumnDef } from "@tanstack/react-table";
import { useAuthStore } from "@/store/auth-store";
import {
  paymentApi,
  type PaymentSummaryDto,
  PaymentStatus,
  PaymentMethod,
} from "@/lib/api/payment";
import { useToast } from "@/lib/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Plus,
  Eye,
  Edit,
  Trash2,
  CheckCircle,
  CreditCard,
  AlertCircle,
  Clock,
  DollarSign,
  Building,
  User,
  Calendar,
  Hash,
  CreditCardIcon,
} from "lucide-react";

const statusColors = {
  [PaymentStatus.Pending]: "bg-yellow-100 text-yellow-800",
  [PaymentStatus.Paid]: "bg-green-100 text-green-800",
  [PaymentStatus.Late]: "bg-red-100 text-red-800",
  [PaymentStatus.Partial]: "bg-orange-100 text-orange-800",
};

const statusLabels = {
  [PaymentStatus.Pending]: "Bekliyor",
  [PaymentStatus.Paid]: "Ödendi",
  [PaymentStatus.Late]: "Gecikmiş",
  [PaymentStatus.Partial]: "Kısmi",
};

const methodLabels = {
  [PaymentMethod.BankTransfer]: "Banka Havalesi",
  [PaymentMethod.Cash]: "Nakit",
  [PaymentMethod.Other]: "Belirlenmemiş",
};

export default function PaymentsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { token } = useAuthStore();
  const toast = useToast();
  const [payments, setPayments] = useState<PaymentSummaryDto[]>([]);
  const [allPayments, setAllPayments] = useState<PaymentSummaryDto[]>([]); // Store all payments for filtering
  const [loading, setLoading] = useState(false); // Changed to false - don't load initially
  const [loadingProgress, setLoadingProgress] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [hasQueried, setHasQueried] = useState(false); // Track if user has queried
  const [showEmptyFilterDialog, setShowEmptyFilterDialog] = useState(false);
  const [pendingQuery, setPendingQuery] = useState<{
    filters: Record<string, any>;
    searchTerm: string;
  } | null>(null);
  const pageSize = 100; // Load more data for client-side filtering

  // Get filters from URL params
  const contractId = searchParams.get("contractId");

  const loadAllPayments = async (): Promise<PaymentSummaryDto[]> => {
    if (!token) return [];

    try {
      setLoading(true);
      let allPaymentsData: PaymentSummaryDto[] = [];
      let currentPage = 1;
      let totalPages = 1;
      const maxPageSize = 100; // API limit

      // Load all payments by paginating through all pages
      do {
        setLoadingProgress(`Sayfa ${currentPage} yükleniyor...`);

        const response = await paymentApi.getPayments(
          token,
          currentPage,
          maxPageSize,
          undefined,
          contractId ? parseInt(contractId) : undefined,
        );

        allPaymentsData = [...allPaymentsData, ...response.items];
        totalPages = response.totalPages;
        currentPage++;

        if (totalPages > 1) {
          setLoadingProgress(
            `${allPaymentsData.length} ödeme yüklendi (${currentPage - 1}/${totalPages} sayfa)`,
          );
        }
      } while (currentPage <= totalPages);

      setAllPayments(allPaymentsData);
      setPayments(allPaymentsData); // Show all payments after loading
      setTotalPages(1); // Reset pagination since we're doing client-side filtering
      setHasQueried(true); // Mark that we have queried

      return allPaymentsData; // Return the loaded data
    } catch (error) {
      console.error("Error loading payments:", error);
      toast.error("Ödemeler yüklenirken bir hata oluştu", {
        description: "Lütfen sayfayı yenileyin veya daha sonra tekrar deneyin.",
      });
      return [];
    } finally {
      setLoading(false);
      setLoadingProgress("");
    }
  };

  // Remove the automatic loading useEffect - payments will only load when user queries
  // useEffect(() => {
  //   loadAllPayments();
  // }, [token, contractId]);

  const handleDelete = async (payment: PaymentSummaryDto) => {
    if (!token) return;

    if (
      confirm(
        `${payment.tenantName} - ${payment.propertyTitle} ödemesini silmek istediğinizden emin misiniz?`,
      )
    ) {
      try {
        await paymentApi.deletePayment(token, payment.id);
        toast.success("Ödeme başarıyla silindi", {
          description: "Ödeme listesi güncellendi.",
        });
        // Remove the deleted payment from current state instead of reloading all
        const updatedPayments = payments.filter((p) => p.id !== payment.id);
        const updatedAllPayments = allPayments.filter(
          (p) => p.id !== payment.id,
        );
        setPayments(updatedPayments);
        setAllPayments(updatedAllPayments);
      } catch (error) {
        console.error("Error deleting payment:", error);
        toast.error("Ödeme silinirken bir hata oluştu", {
          description:
            "Lütfen tekrar deneyin veya sistem yöneticisiyle iletişime geçin.",
        });
      }
    }
  };

  const handleMarkAsPaid = async (payment: PaymentSummaryDto) => {
    if (!token) return;

    // Ask for payment method when marking as paid
    const paymentMethod = prompt(
      `Ödeme yöntemi seçiniz:\n1 - Banka Havalesi\n2 - Nakit\n3 - Diğer\n\nSeçiminizi giriniz (1, 2, veya 3):`,
    );

    if (!paymentMethod || !["1", "2", "3"].includes(paymentMethod)) {
      return; // User cancelled or invalid selection
    }

    const methodMap = {
      "1": PaymentMethod.BankTransfer,
      "2": PaymentMethod.Cash,
      "3": PaymentMethod.Other,
    };

    const selectedMethod = methodMap[paymentMethod as "1" | "2" | "3"];

    if (
      confirm(
        `${payment.tenantName} - ${payment.propertyTitle} ödemesini ödendi olarak işaretlemek istediğinizden emin misiniz?`,
      )
    ) {
      try {
        await paymentApi.updatePayment(token, payment.id, {
          status: PaymentStatus.Paid,
          paymentDate: new Date().toISOString().split("T")[0], // Today's date
          paymentMethod: selectedMethod, // Set the actual payment method used
        });
        toast.success("Ödeme başarıyla ödendi olarak işaretlendi", {
          description: "Ödeme durumu ve yöntemi güncellendi.",
        });
        // Update the payment in current state instead of reloading all
        const updatedPayment: PaymentSummaryDto = {
          ...payment,
          status: PaymentStatus.Paid,
          paymentDate: new Date().toISOString().split("T")[0]!,
          paymentMethod: selectedMethod,
        };
        const updatedPayments = payments.map((p) =>
          p.id === payment.id ? updatedPayment : p,
        );
        const updatedAllPayments = allPayments.map((p) =>
          p.id === payment.id ? updatedPayment : p,
        );
        setPayments(updatedPayments);
        setAllPayments(updatedAllPayments);
      } catch (error) {
        console.error("Error marking payment as paid:", error);
        toast.error("Ödeme durumu güncellenirken bir hata oluştu", {
          description:
            "Lütfen tekrar deneyin veya sistem yöneticisiyle iletişime geçin.",
        });
      }
    }
  };

  // Execute the actual query logic
  const executeQuery = async (
    filters: Record<string, any>,
    searchTerm: string,
  ) => {
    let paymentsData: PaymentSummaryDto[];

    // If this is the first query and we haven't loaded payments yet, load them first
    if (!hasQueried) {
      paymentsData = await loadAllPayments();
      // Use the returned data directly instead of relying on state
    } else {
      // Use existing state data
      paymentsData = [...allPayments];
    }

    let result = [...paymentsData];

    // Apply search
    if (searchTerm) {
      result = result.filter(
        (payment) =>
          payment.tenantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          payment.tenantEmail
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          payment.propertyTitle
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          payment.id.toString().includes(searchTerm) ||
          payment.contractId.toString().includes(searchTerm),
      );
    }

    // Apply filters
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== "" && value !== null && value !== undefined) {
        result = result.filter((payment) => {
          const paymentValue = getNestedValue(payment, key);

          if (key.includes("Date") && Array.isArray(value)) {
            // Handle date range
            const paymentDate = new Date(paymentValue);
            const startDate = value[0] ? new Date(value[0]) : null;
            const endDate = value[1] ? new Date(value[1]) : null;

            if (startDate && paymentDate < startDate) return false;
            if (endDate && paymentDate > endDate) return false;
            return true;
          }

          if (typeof value === "number" || !isNaN(Number(value))) {
            return Number(paymentValue) === Number(value);
          }

          return String(paymentValue || "")
            .toLowerCase()
            .includes(String(value).toLowerCase());
        });
      }
    });

    setPayments(result);
    toast.success(`${result.length} ödeme bulundu`, {
      description: "Arama kriterleri uygulandı.",
    });
  };

  // Handle query execution with empty filter check
  const handleQuery = async (
    filters: Record<string, any>,
    searchTerm: string,
  ) => {
    // Check if all filters are empty (no search term and no filter values)
    const hasActiveFilters =
      searchTerm.trim() !== "" ||
      Object.values(filters).some((value) => {
        if (Array.isArray(value)) {
          return value.some((v) => v !== "" && v !== null && v !== undefined);
        }
        return value !== "" && value !== null && value !== undefined;
      });

    // If no filters are active, show confirmation dialog
    if (!hasActiveFilters) {
      setPendingQuery({ filters, searchTerm });
      setShowEmptyFilterDialog(true);
      return;
    }

    // Execute query directly if filters are active
    await executeQuery(filters, searchTerm);
  };

  // Handle confirmation from alert dialog
  const handleConfirmEmptyFilter = async () => {
    setShowEmptyFilterDialog(false);
    if (pendingQuery) {
      await executeQuery(pendingQuery.filters, pendingQuery.searchTerm);
      setPendingQuery(null);
    }
  };

  // Handle cancellation from alert dialog
  const handleCancelEmptyFilter = () => {
    setShowEmptyFilterDialog(false);
    setPendingQuery(null);
  };

  // Helper function to get nested object values
  const getNestedValue = (obj: any, path: string): any => {
    return path.split(".").reduce((current, key) => current?.[key], obj);
  };

  // Define table columns using TanStack Table format
  const columns: ColumnDef<PaymentSummaryDto>[] = [
    {
      id: "id",
      accessorKey: "id",
      header: "Ödeme ID",
      enableSorting: true,
      size: 100,
      cell: ({ row }) => (
        <div className="flex items-center font-mono text-sm">
          <Hash className="text-muted-foreground mr-1 h-3 w-3" />
          {row.original.id}
        </div>
      ),
    },
    {
      id: "propertyTitle",
      accessorKey: "propertyTitle",
      header: "Mülk",
      enableSorting: true,
      cell: ({ row }) => (
        <div className="flex items-center">
          <Building className="text-muted-foreground mr-2 h-4 w-4" />
          <div>
            <div className="font-medium">{row.original.propertyTitle}</div>
            <div className="text-muted-foreground text-xs">
              ID: {row.original.contractId}
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "tenantName",
      accessorKey: "tenantName",
      header: "Kiracı",
      enableSorting: true,
      cell: ({ row }) => (
        <div className="flex items-center">
          <User className="text-muted-foreground mr-2 h-4 w-4" />
          <div>
            <div className="font-medium">{row.original.tenantName}</div>
            <div className="text-muted-foreground text-xs">
              {row.original.tenantEmail}
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "amount",
      accessorKey: "amount",
      header: "Tutar",
      enableSorting: true,
      size: 120,
      cell: ({ row }) => (
        <div className="flex items-center justify-end">
          <span className="font-semibold">
            ₺{(row.original.amount || 0).toLocaleString()}
          </span>
        </div>
      ),
    },
    {
      id: "paymentMethod",
      accessorKey: "paymentMethod",
      header: "Yöntem",
      enableSorting: true,
      size: 120,
      cell: ({ row }) => (
        <div className="flex items-center">
          <CreditCard className="text-muted-foreground mr-2 h-4 w-4" />
          <span className="text-sm">
            {methodLabels[row.original.paymentMethod]}
          </span>
        </div>
      ),
    },
    {
      id: "status",
      accessorKey: "status",
      header: "Durum",
      enableSorting: true,
      size: 120,
      cell: ({ row }) => {
        const payment = row.original;
        const Icon =
          payment.status === PaymentStatus.Paid
            ? CheckCircle
            : payment.status === PaymentStatus.Late
              ? AlertCircle
              : Clock;
        return (
          <div className="flex items-center">
            <Icon className="mr-2 h-4 w-4" />
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${statusColors[payment.status]}`}
            >
              {statusLabels[payment.status]}
            </span>
          </div>
        );
      },
    },
    {
      id: "dueDate",
      accessorKey: "dueDate",
      header: "Vade Tarihi",
      enableSorting: true,
      size: 120,
      cell: ({ row }) => {
        const payment = row.original;
        return (
          <div className="flex items-center">
            <Calendar className="text-muted-foreground mr-2 h-4 w-4" />
            <div>
              <div className="text-sm">
                {new Date(payment.dueDate).toLocaleDateString("tr-TR")}
              </div>
              {payment.status === PaymentStatus.Late && (
                <div className="text-xs text-red-600">
                  {Math.max(
                    0,
                    Math.floor(
                      (new Date().getTime() -
                        new Date(payment.dueDate).getTime()) /
                        (1000 * 60 * 60 * 24),
                    ),
                  )}{" "}
                  gün gecikmiş
                </div>
              )}
            </div>
          </div>
        );
      },
    },
    {
      id: "paymentDate",
      accessorKey: "paymentDate",
      header: "Ödeme Tarihi",
      enableSorting: true,
      size: 120,
      cell: ({ row }) => {
        const payment = row.original;
        return (
          <div className="flex items-center">
            <Calendar className="text-muted-foreground mr-2 h-4 w-4" />
            {payment.status === PaymentStatus.Paid && payment.paymentDate ? (
              <span className="text-sm text-green-600">
                {new Date(payment.paymentDate).toLocaleDateString("tr-TR")}
              </span>
            ) : (
              <span className="text-muted-foreground text-xs">-</span>
            )}
          </div>
        );
      },
    },
    {
      id: "actions",
      header: "İşlemler",
      size: 150,
      enableSorting: false,
      cell: ({ row }) => {
        const payment = row.original;
        return (
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                router.push(`/payments/${payment.id}`);
              }}
              className="h-8 w-8 p-0 text-blue-600 transition-colors duration-200 hover:bg-blue-50 hover:text-blue-700"
            >
              <Eye className="h-4 w-4" />
            </Button>

            {(payment.status === PaymentStatus.Pending ||
              payment.status === PaymentStatus.Late ||
              payment.status === PaymentStatus.Partial) && (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleMarkAsPaid(payment);
                  }}
                  className="h-8 w-8 p-0 text-green-600 transition-colors duration-200 hover:bg-green-50 hover:text-green-700"
                >
                  <CheckCircle className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    router.push(`/payments/${payment.id}/edit`);
                  }}
                  className="h-8 w-8 p-0 text-orange-600 transition-colors duration-200 hover:bg-orange-50 hover:text-orange-700"
                >
                  <Edit className="h-4 w-4" />
                </Button>
              </>
            )}

            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                handleDelete(payment);
              }}
              className="h-8 w-8 p-0 text-red-600 transition-colors duration-200 hover:bg-red-50 hover:text-red-700"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        );
      },
    },
  ];

  // Define filters with categories (basic vs advanced)
  const filters: FilterConfig[] = [
    // Basic filters - always visible
    {
      key: "tenantName",
      label: "Kiracı Adı",
      type: "text",
      placeholder: "Kiracı adı ile ara...",
      category: "basic",
    },
    {
      key: "tenantEmail",
      label: "Kiracı E-posta",
      type: "text",
      placeholder: "E-posta adresi ile ara...",
      category: "basic",
    },
    {
      key: "propertyTitle",
      label: "Mülk Adı",
      type: "text",
      placeholder: "Mülk adı ile ara...",
      category: "basic",
    },
    // Advanced filters - hidden by default
    {
      key: "contractId",
      label: "Sözleşme ID",
      type: "number",
      placeholder: "Sözleşme ID...",
      category: "advanced",
    },
    {
      key: "id",
      label: "Ödeme ID",
      type: "number",
      placeholder: "Ödeme ID...",
      category: "advanced",
    },
    {
      key: "status",
      label: "Durum",
      type: "select",
      category: "advanced",
      options: [
        {
          value: PaymentStatus.Pending,
          label: statusLabels[PaymentStatus.Pending],
        },
        { value: PaymentStatus.Paid, label: statusLabels[PaymentStatus.Paid] },
        { value: PaymentStatus.Late, label: statusLabels[PaymentStatus.Late] },
        {
          value: PaymentStatus.Partial,
          label: statusLabels[PaymentStatus.Partial],
        },
      ],
    },
    {
      key: "paymentMethod",
      label: "Ödeme Yöntemi",
      type: "select",
      category: "advanced",
      options: [
        {
          value: PaymentMethod.BankTransfer,
          label: methodLabels[PaymentMethod.BankTransfer],
        },
        { value: PaymentMethod.Cash, label: methodLabels[PaymentMethod.Cash] },
        {
          value: PaymentMethod.Other,
          label: methodLabels[PaymentMethod.Other],
        },
      ],
    },
    {
      key: "amount",
      label: "Tutar",
      type: "number",
      placeholder: "Tutar...",
      category: "advanced",
    },
    {
      key: "dueDate",
      label: "Vade Tarihi Aralığı",
      type: "daterange",
      category: "advanced",
    },
    {
      key: "paymentDate",
      label: "Ödeme Tarihi Aralığı",
      type: "daterange",
      category: "advanced",
    },
  ];

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-gray-100">
        <div className="space-y-6 p-4 sm:p-6 lg:p-8">
          {/* Header */}
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-3">
                <div className="bg-primary/10 rounded-lg p-2">
                  <CreditCard className="text-primary h-6 w-6" />
                </div>
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
                    Ödeme Yönetimi
                  </h1>
                  <p className="text-sm sm:text-base text-gray-600">
                    Kira ve diğer ödemeleri profesyonel bir şekilde yönetin ve
                    takip edin.
                  </p>
                </div>
              </div>
              {contractId && (
                <div className="mt-3 rounded-lg bg-gradient-to-r from-blue-50 to-blue-100 p-3 shadow-sm">
                  <p className="text-sm font-medium text-blue-900">
                    📋 Sözleşme ID {contractId} için filtrelenmiş ödemeler
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Stats Summary - Only show if payments have been queried */}
          {hasQueried && (
            <div className="grid gap-3 sm:gap-4 grid-cols-2 sm:grid-cols-2 md:grid-cols-4">
              <div className="rounded-xl bg-white p-4 sm:p-6 shadow-lg transition-shadow duration-200 hover:shadow-xl">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs sm:text-sm font-medium text-gray-500">
                      Görüntülenen
                    </p>
                    <p className="text-lg sm:text-2xl font-bold text-gray-900">
                      {payments.length}
                    </p>
                    <p className="text-xs text-gray-400">
                      / {allPayments.length} toplam
                    </p>
                  </div>
                  <div className="rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 p-2 sm:p-3 shadow-lg">
                    <Hash className="h-3 w-3 sm:h-4 sm:w-4 text-white" />
                  </div>
                </div>
              </div>
              <div className="rounded-xl bg-white p-4 sm:p-6 shadow-lg transition-shadow duration-200 hover:shadow-xl">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs sm:text-sm font-medium text-gray-500">Ödenen</p>
                    <p className="text-lg sm:text-2xl font-bold text-green-600">
                      {
                        payments.filter((p) => p.status === PaymentStatus.Paid)
                          .length
                      }
                    </p>
                    <p className="text-xs text-gray-400">
                      /{" "}
                      {
                        allPayments.filter(
                          (p) => p.status === PaymentStatus.Paid,
                        ).length
                      }{" "}
                      toplam
                    </p>
                  </div>
                  <div className="rounded-xl bg-gradient-to-br from-green-500 to-green-600 p-2 sm:p-3 shadow-lg">
                    <CheckCircle className="h-3 w-3 sm:h-4 sm:w-4 text-white" />
                  </div>
                </div>
              </div>
              <div className="rounded-xl bg-white p-4 sm:p-6 shadow-lg transition-shadow duration-200 hover:shadow-xl">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs sm:text-sm font-medium text-gray-500">
                      Bekleyen
                    </p>
                    <p className="text-lg sm:text-2xl font-bold text-yellow-600">
                      {
                        payments.filter(
                          (p) => p.status === PaymentStatus.Pending,
                        ).length
                      }
                    </p>
                    <p className="text-xs text-gray-400">
                      /{" "}
                      {
                        allPayments.filter(
                          (p) => p.status === PaymentStatus.Pending,
                        ).length
                      }{" "}
                      toplam
                    </p>
                  </div>
                  <div className="rounded-xl bg-gradient-to-br from-yellow-500 to-yellow-600 p-2 sm:p-3 shadow-lg">
                    <Clock className="h-3 w-3 sm:h-4 sm:w-4 text-white" />
                  </div>
                </div>
              </div>
              <div className="rounded-xl bg-white p-4 sm:p-6 shadow-lg transition-shadow duration-200 hover:shadow-xl">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs sm:text-sm font-medium text-gray-500">Geciken</p>
                    <p className="text-lg sm:text-2xl font-bold text-red-600">
                      {
                        payments.filter((p) => p.status === PaymentStatus.Late)
                          .length
                      }
                    </p>
                    <p className="text-xs text-gray-400">
                      /{" "}
                      {
                        allPayments.filter(
                          (p) => p.status === PaymentStatus.Late,
                        ).length
                      }{" "}
                      toplam
                    </p>
                  </div>
                  <div className="rounded-xl bg-gradient-to-br from-red-500 to-red-600 p-2 sm:p-3 shadow-lg">
                    <AlertCircle className="h-3 w-3 sm:h-4 sm:w-4 text-white" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Data Table */}
          <TanStackDataTable
            data={payments}
            columns={columns}
            filters={filters}
            loading={loading}
            loadingMessage={loadingProgress}
            searchable={true}
            searchPlaceholder="Ödeme, kiracı, mülk adı ile ara..."
            exportable={true}
            exportFilename={`odemeler-${new Date().toISOString().split("T")[0]}`}
            onRowClick={(payment) => router.push(`/payments/${payment.id}`)}
            queryMode={true}
            onQuery={handleQuery}
            queryButtonText="Sorgula"
            pageSize={10}
            mobileCardView={true}
            mobileCardRenderer={(payment: PaymentSummaryDto) => (
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <Hash className="w-3 h-3 text-muted-foreground flex-shrink-0 mt-0.5" />
                    <span className="font-mono text-sm font-medium">{payment.id}</span>
                  </div>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[payment.status]}`}>
                    {statusLabels[payment.status]}
                  </span>
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <Building className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                    <div className="min-w-0 flex-1">
                      <div className="font-medium truncate">{payment.propertyTitle}</div>
                      <div className="text-xs text-muted-foreground">Sözleşme ID: {payment.contractId}</div>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-2">
                    <User className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                    <div className="min-w-0 flex-1">
                      <div className="font-medium truncate">{payment.tenantName}</div>
                      <div className="text-xs text-muted-foreground truncate">{payment.tenantEmail}</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center gap-1">
                      <DollarSign className="w-4 h-4 text-muted-foreground" />
                      <span className="font-semibold">₺{(payment.amount || 0).toLocaleString()}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <CreditCard className="w-3 h-3 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">
                        {methodLabels[payment.paymentMethod]}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">
                        Vade: {new Date(payment.dueDate).toLocaleDateString('tr-TR')}
                      </span>
                    </div>
                    {payment.status === PaymentStatus.Paid && payment.paymentDate && (
                      <div className="flex items-center gap-1">
                        <CheckCircle className="w-3 h-3 text-green-600" />
                        <span className="text-xs text-green-600">
                          {new Date(payment.paymentDate).toLocaleDateString('tr-TR')}
                        </span>
                      </div>
                    )}
                  </div>
                  
                  {payment.status === PaymentStatus.Late && (
                    <div className="flex items-center gap-1 pt-1">
                      <div className="text-xs px-2 py-1 rounded-full bg-red-100 text-red-600">
                        {Math.max(
                          0,
                          Math.floor(
                            (new Date().getTime() - new Date(payment.dueDate).getTime()) /
                              (1000 * 60 * 60 * 24),
                          ),
                        )}{" "}
                        gün gecikmiş
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
            emptyState={
              !hasQueried ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-gray-100 to-gray-200 p-4 shadow-lg">
                    <CreditCard className="h-8 w-8 text-gray-600" />
                  </div>
                  <h3 className="mb-2 text-lg font-semibold text-gray-900">
                    Ödeme Verilerini Görüntülemek İçin Sorgulama Yapın
                  </h3>
                  <p className="mb-4 text-gray-600">
                    Filtreleri ayarlayın ve "Sorgula" butonuna tıklayarak
                    ödemeleri görüntüleyin.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-gray-100 to-gray-200 p-4 shadow-lg">
                    <CreditCard className="h-8 w-8 text-gray-600" />
                  </div>
                  <h3 className="mb-2 text-lg font-semibold text-gray-900">
                    Arama kriterlerinize uygun ödeme bulunamadı
                  </h3>
                  <p className="mb-4 text-gray-600">
                    Farklı arama kriterleri deneyin veya filtreleri temizleyerek
                    tekrar arayın.
                  </p>
                </div>
              )
            }
          />

          {/* Empty Filter Confirmation Dialog */}
          <AlertDialog
            open={showEmptyFilterDialog}
            onOpenChange={setShowEmptyFilterDialog}
          >
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle className="flex items-center gap-2">
                  <AlertCircle className="h-5 w-5 text-amber-500" />
                  Tüm Ödemeleri Görüntüle
                </AlertDialogTitle>
                <AlertDialogDescription>
                  Tüm ödemeleri görüntülemek istiyor musunuz? Bu işlem zaman
                  alabilir!
                  <br />
                  <span className="text-muted-foreground mt-2 block text-sm">
                    Daha hızlı sonuçlar için arama kutusunu veya filtreleri
                    kullanabilirsiniz.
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
                  Evet, Tüm Ödemeleri Görüntüle
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </DashboardLayout>
  );
}
