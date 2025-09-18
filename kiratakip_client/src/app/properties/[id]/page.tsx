"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/store/auth-store";
import { propertyApi, type PropertyDto } from "@/lib/api/property";
import { contractApi, type ContractDto } from "@/lib/api/contract";
import {
  ArrowLeft,
  Edit,
  Trash2,
  MapPin,
  Calendar,
  Home,
  Ruler,
  Building,
  Car,
  Zap,
  Mountain,
  FileCheck,
} from "lucide-react";

interface PropertyDetailPageProps {
  params: { id: string };
}

export default function PropertyDetailPage({
  params,
}: PropertyDetailPageProps) {
  const router = useRouter();
  const { token } = useAuthStore();
  const [property, setProperty] = useState<PropertyDto | null>(null);
  const [activeContract, setActiveContract] = useState<ContractDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [contractLoading, setContractLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [navigatingTo, setNavigatingTo] = useState<string | null>(null);

  const propertyId = parseInt(params.id);

  useEffect(() => {
    if (!token || !propertyId) return;

    const loadProperty = async () => {
      try {
        setLoading(true);
        const data = await propertyApi.getPropertyById(token, propertyId);
        setProperty(data);
      } catch (error) {
        console.error("Error loading property:", error);
        router.push("/properties");
      } finally {
        setLoading(false);
      }
    };

    const loadActiveContract = async () => {
      try {
        setContractLoading(true);
        const contract = await contractApi.getActiveContractByProperty(token, propertyId);
        setActiveContract(contract);
      } catch (error) {
        console.error("Error loading active contract:", error);
        setActiveContract(null);
      } finally {
        setContractLoading(false);
      }
    };

    loadProperty();
    loadActiveContract();
  }, [token, propertyId, router]);

  const handleDelete = async () => {
    if (!token || !property || deleting) return;

    if (confirm("Bu mülkü silmek istediğinizden emin misiniz?")) {
      try {
        setDeleting(true);
        await propertyApi.deleteProperty(token, property.id);
        router.push("/properties");
      } catch (error) {
        console.error("Error deleting property:", error);
        alert("Mülk silinirken bir hata oluştu.");
      } finally {
        setDeleting(false);
      }
    }
  };

  const handleNavigation = async (path: string) => {
    setNavigatingTo(path);
    router.push(path);
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-12">
          <div className="border-primary h-8 w-8 animate-spin rounded-full border-b-2"></div>
        </div>
      </DashboardLayout>
    );
  }

  if (!property) {
    return (
      <DashboardLayout>
        <div className="py-12 text-center">
          <h3 className="text-lg font-semibold">Mülk bulunamadı</h3>
          <p className="text-muted-foreground">Bu mülk artık mevcut değil.</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="p-6 lg:p-8">
        <div className="mx-auto max-w-8xl">
          {/* Header */}
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => handleNavigation("/properties")}
                disabled={navigatingTo === "/properties"}
              >
                {navigatingTo === "/properties" ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
                ) : (
                  <ArrowLeft className="h-4 w-4" />
                )}
              </Button>
              <div>
                <h1 className="text-3xl font-bold tracking-tight">
                  {property.title}
                </h1>
                <div className="text-muted-foreground mt-1 flex items-center">
                  <MapPin className="mr-1 h-4 w-4" />
                  <span>{property.address}</span>
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => handleNavigation(`/properties/${property.id}/edit`)}
                disabled={navigatingTo === `/properties/${property.id}/edit`}
              >
                {navigatingTo === `/properties/${property.id}/edit` ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
                ) : (
                  <Edit className="mr-2 h-4 w-4" />
                )}
                Düzenle
              </Button>
              <Button
                variant="outline"
                onClick={handleDelete}
                disabled={deleting}
                className="text-destructive hover:text-destructive"
              >
                {deleting ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
                ) : (
                  <Trash2 className="mr-2 h-4 w-4" />
                )}
                Sil
              </Button>
            </div>
          </div>

          {/* Status Badge */}
          <div className="mb-6">
            <div
              className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-medium ${
                property.status === 0
                  ? "bg-green-100 text-green-800"
                  : property.status === 1
                  ? "bg-blue-100 text-blue-800"
                  : property.status === 2
                  ? "bg-yellow-100 text-yellow-800"
                  : "bg-red-100 text-red-800"
              }`}
            >
              {property.status === 0 
                ? "Müsait" 
                : property.status === 1 
                ? "Kiralanmış" 
                : property.status === 2 
                ? "Boş" 
                : "Bakımda"}
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Main Information */}
            <div className="space-y-6 lg:col-span-2">
              {/* Basic Info */}
              <div className="bg-white rounded-lg p-6 shadow-lg">
                <h2 className="mb-4 text-xl font-semibold">Temel Bilgiler</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="flex items-center gap-3">
                    <Home className="text-muted-foreground h-5 w-5" />
                    <div>
                      <p className="text-muted-foreground text-sm">Mülk Tipi</p>
                      <p className="font-medium">{property.propertyType}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Ruler className="text-muted-foreground h-5 w-5" />
                    <div>
                      <p className="text-muted-foreground text-sm">Alan</p>
                      <p className="font-medium">{property.areaSqm} m²</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <FileCheck className="text-muted-foreground h-5 w-5" />
                    <div>
                      <p className="text-muted-foreground text-sm">Sözleşme Durumu</p>
                      <p className="font-medium">
                        {contractLoading ? (
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
                        ) : activeContract ? (
                          "Aktif Sözleşme Var"
                        ) : (
                          "Sözleşme Yok"
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Contract Information */}
              {!contractLoading && activeContract && (
                <div className="bg-white rounded-lg p-6 shadow-lg">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-semibold">Aktif Sözleşme</h2>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleNavigation(`/contracts/${activeContract.id}`)}
                      disabled={navigatingTo === `/contracts/${activeContract.id}`}
                    >
                      {navigatingTo === `/contracts/${activeContract.id}` ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
                      ) : (
                        <FileCheck className="mr-2 h-4 w-4" />
                      )}
                      Detayları Gör
                    </Button>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <p className="text-muted-foreground text-sm">Kiracı</p>
                      <p className="font-medium">{activeContract.tenantName}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-sm">Aylık Kira</p>
                      <p className="font-medium">₺{activeContract.monthlyRent.toLocaleString('tr-TR')}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-sm">Başlangıç Tarihi</p>
                      <p className="font-medium">
                        {new Date(activeContract.startDate).toLocaleDateString('tr-TR')}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-sm">Bitiş Tarihi</p>
                      <p className="font-medium">
                        {new Date(activeContract.endDate).toLocaleDateString('tr-TR')}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-sm">Depozito</p>
                      <p className="font-medium">₺{activeContract.deposit.toLocaleString('tr-TR')}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-sm">Durum</p>
                      <div className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                        activeContract.status === 1
                          ? "bg-green-100 text-green-800"
                          : activeContract.status === 0
                          ? "bg-gray-100 text-gray-800"
                          : activeContract.status === 2
                          ? "bg-red-100 text-red-800"
                          : "bg-yellow-100 text-yellow-800"
                      }`}>
                        {activeContract.status === 1 
                          ? "Aktif" 
                          : activeContract.status === 0 
                          ? "Taslak" 
                          : activeContract.status === 2 
                          ? "Süresi Dolmuş" 
                          : "Feshedilmiş"}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Description */}
              {property.description && (
                <div className="bg-white rounded-lg p-6 shadow-lg">
                  <h2 className="mb-4 text-xl font-semibold">Açıklama</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    {property.description}
                  </p>
                </div>
              )}

              {/* Features */}
              <div className="bg-white rounded-lg p-6 shadow-lg">
                <h2 className="mb-4 text-xl font-semibold">Özellikler</h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  {/* TODO: Özellikler eklenecek */}
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Price Info */}
              <div className="bg-white rounded-lg p-6 shadow-lg">
                <h2 className="mb-4 text-xl font-semibold">Fiyat Bilgileri</h2>
                <div className="space-y-4">
                  {!contractLoading && activeContract ? (
                    <>
                      <div>
                        <p className="text-muted-foreground text-sm">Aylık Kira</p>
                        <p className="text-primary text-2xl font-bold">
                          ₺{activeContract.monthlyRent.toLocaleString('tr-TR')}
                        </p>
                      </div>

                      <div>
                        <p className="text-muted-foreground text-sm">Depozito</p>
                        <p className="text-lg font-semibold">
                          ₺{activeContract.deposit.toLocaleString('tr-TR')}
                        </p>
                      </div>
                    </>
                  ) : (
                    <div className="text-center py-4">
                      <p className="text-muted-foreground text-sm">
                        Bu mülk için aktif sözleşme bulunmuyor
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Dates */}
              <div className="bg-white rounded-lg p-6 shadow-lg">
                <h2 className="mb-4 text-xl font-semibold">Tarihler</h2>
                <div className="space-y-3">
                  <div>
                    <p className="text-muted-foreground text-sm">Oluşturulma</p>
                    <p className="font-medium">
                      {/* TODO: Oluşturulma tarihi eklenecek */}
                      {new Date(property.createdAt).toLocaleDateString("tr-TR")}
                    </p>
                  </div>

                  {property.updatedAt && (
                    <div>
                      <p className="text-muted-foreground text-sm">
                        Son Güncelleme
                      </p>
                      <p className="font-medium">
                        {new Date(property.updatedAt).toLocaleDateString(
                          "tr-TR",
                        )}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-3">
                {!contractLoading && activeContract ? (
                  <Button
                    className="w-full flex items-center gap-2"
                    onClick={() => handleNavigation(`/contracts/${activeContract.id}`)}
                    disabled={navigatingTo === `/contracts/${activeContract.id}`}
                  >
                    {navigatingTo === `/contracts/${activeContract.id}` ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    ) : (
                      <FileCheck className="h-4 w-4" />
                    )}
                    Sözleşme Detayları
                  </Button>
                ) : (
                  <Button
                    className="w-full flex items-center gap-2"
                    onClick={() => handleNavigation(`/contracts/create?propertyId=${property.id}`)}
                    disabled={navigatingTo === `/contracts/create?propertyId=${property.id}`}
                  >
                    {navigatingTo === `/contracts/create?propertyId=${property.id}` ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    ) : (
                      <FileCheck className="h-4 w-4" />
                    )}
                    Sözleşme Oluştur
                  </Button>
                )}
                <Button
                  variant="outline"
                  className="w-full flex items-center gap-2"
                  onClick={() => handleNavigation(`/properties/${property.id}/edit`)}
                  disabled={navigatingTo === `/properties/${property.id}/edit`}
                >
                  {navigatingTo === `/properties/${property.id}/edit` ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
                  ) : (
                    <Edit className="h-4 w-4" />
                  )}
                  Düzenle
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
