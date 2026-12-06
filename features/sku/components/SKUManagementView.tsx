"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Plus, UploadCloud, Download, Store } from "lucide-react";
import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useSKU } from "../hooks/useSKU";
import { SKUSearch } from "./SKUSearch";
import { SKUTable } from "./SKUTable";
import { SKUForm } from "./SKUForm";
import { SKUStockAdjustmentModal } from "./SKUStockAdjustmentModal";
import { SKUImportModal } from "./SKUImportModal";
import type {
  SKU,
  CreateSKUDTO,
  UpdateSKUDTO,
  StockAdjustmentDTO,
} from "../types/sku";

export function SKUManagementView() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSKU, setEditingSKU] = useState<SKU | null>(null);
  const [adjustingSKU, setAdjustingSKU] = useState<SKU | null>(null);
  const [isImportOpen, setIsImportOpen] = useState(false);

  const {
    skus,
    meta,
    isLoading,
    isError,
    filters,
    handleSearch,
    handleCategoryChange,
    handleStatusChange,
    handlePageChange,
    handleLimitChange,
    resetFilters,
    refetch,
    createSKU,
    updateSKU,
    toggleSKUStatus,
    deleteSKU,
    bulkDeleteSKUs,
    adjustStock,
    importSKU,
    downloadTemplate,
    isCreating,
    isUpdating,
    isAdjusting,
    isImporting,
  } = useSKU();

  const handleOpenCreate = () => {
    setEditingSKU(null);
    setIsFormOpen(true);
  };

  const handleEdit = (skuItem: SKU) => {
    setEditingSKU(skuItem);
    setIsFormOpen(true);
  };

  const handleStockAdjustmentSubmit = async (dto: StockAdjustmentDTO) => {
    await adjustStock(dto);
    setAdjustingSKU(null);
  };

  const handleSubmitForm = async (data: CreateSKUDTO | UpdateSKUDTO) => {
    if (editingSKU) {
      await updateSKU(editingSKU.sku || editingSKU.id, data as UpdateSKUDTO);
    } else {
      await createSKU(data as CreateSKUDTO);
    }
  };

  return (
    <PageContainer>
      <PageHeader
        title="SKU Management"
        description="จัดการรหัสสินค้า ราคา ต้นทุน และสต็อกเริ่มต้นของ Chawy ERP"
      />

      <div className="space-y-4">
        <SKUSearch
          filters={filters}
          onSearch={handleSearch}
          onCategoryChange={handleCategoryChange}
          onStatusChange={handleStatusChange}
          onReset={resetFilters}
        >
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/booth"
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "h-9 whitespace-nowrap gap-1.5 text-xs",
              )}
              title="ไปหน้า Booth"
            >
              <Store className="h-3.5 w-3.5 text-slate-500" />
              Booth
            </Link>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={downloadTemplate}
              className="h-9 whitespace-nowrap gap-1.5 text-xs"
              title="ดาวน์โหลดไฟล์แม่แบบ Excel สำหรับอัปโหลด SKU"
            >
              <Download className="h-3.5 w-3.5 text-slate-500" />
              ดาวน์โหลด Template
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsImportOpen(true)}
              className="h-9 whitespace-nowrap gap-1.5 border-emerald-600/30 text-xs text-emerald-700 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950/30"
              title="นำเข้า SKU จากไฟล์ Excel (.xlsx)"
            >
              <UploadCloud className="h-3.5 w-3.5" />
              นำเข้า XLSX
            </Button>
            <Button
              size="sm"
              onClick={handleOpenCreate}
              className="h-9 whitespace-nowrap text-xs"
            >
              <Plus className="mr-1.5 h-3.5 w-3.5" />
              New SKU
            </Button>
          </div>
        </SKUSearch>

        <SKUTable
          skus={skus}
          meta={meta}
          isLoading={isLoading}
          isError={isError}
          onPageChange={handlePageChange}
          onLimitChange={handleLimitChange}
          onRetry={refetch}
          onDelete={deleteSKU}
          onBulkDelete={bulkDeleteSKUs}
          onEdit={handleEdit}
          onChangeStatus={toggleSKUStatus}
          onAdjustStock={setAdjustingSKU}
        />
      </div>

      <SKUForm
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        initialData={editingSKU}
        onSubmit={handleSubmitForm}
        isSubmitting={isCreating || isUpdating}
      />

      <SKUStockAdjustmentModal
        selectedSKU={adjustingSKU}
        open={Boolean(adjustingSKU)}
        onOpenChange={(open) => {
          if (!open) setAdjustingSKU(null);
        }}
        onSubmit={handleStockAdjustmentSubmit}
        isSubmitting={isAdjusting}
      />

      <SKUImportModal
        open={isImportOpen}
        onOpenChange={setIsImportOpen}
        onImport={importSKU}
        onDownloadTemplate={downloadTemplate}
        isImporting={isImporting}
      />
    </PageContainer>
  );
}
