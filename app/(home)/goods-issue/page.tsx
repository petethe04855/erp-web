"use client";

import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import React, { useState } from "react";
import { PageContainer } from "@/components/layout/PageContainer";
import { Button, buttonVariants } from "@/components/ui/button";
import { Plus, Store } from "lucide-react";
import { cn } from "@/lib/utils";
import { useGoodsIssue } from "@/features/warehouse/hooks/useGoodsIssue";
import { GoodsIssueSearch } from "@/features/warehouse/components/GoodsIssueSearch";
import { GoodsIssueTable } from "@/features/warehouse/components/GoodsIssueTable";
import { GoodsIssueForm } from "@/features/warehouse/components/GoodsIssueForm";
import { GoodsIssueEditDialog } from "@/features/warehouse/components/GoodsIssueEditDialog";
import { GoodsIssueVoidDialog } from "@/features/warehouse/components/GoodsIssueVoidDialog";
import type { GoodsIssueRecord } from "@/features/warehouse/types/warehouse";

export default function GoodsIssuePage() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<GoodsIssueRecord | null>(null);
  const [voidTarget, setVoidTarget] = useState<GoodsIssueRecord | null>(null);

  const {
    issues,
    meta,
    isLoading,
    isError,
    filters,
    handleSearch,
    handleReasonChange,
    handlePageChange,
    resetFilters,
    refetch,
    createIssue,
    isCreating,
    updateIssue,
    isUpdating,
    voidIssue,
    isVoiding,
  } = useGoodsIssue();

  return (
    <PageContainer>
      <PageHeader
        title="Goods Issue (GIN)"
        description="ข้อมูลจริงจาก Chawy ERP"
      />

      <div className="space-y-4">
        <GoodsIssueSearch
          filters={filters}
          onSearch={handleSearch}
          onReasonChange={handleReasonChange}
          onReset={resetFilters}
          actions={
            <div className="flex items-center gap-2">
              <Link
                href="/booth"
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                  "h-9 whitespace-nowrap text-xs gap-1.5",
                )}
                title="ไปหน้า Booth"
              >
                <Store className="h-3.5 w-3.5 text-neutral-500" />
                คีย์ข้อมูล
              </Link>
              <Button
                size="sm"
                onClick={() => setIsFormOpen(true)}
                className="h-9 whitespace-nowrap"
              >
                <Plus className="mr-1.5 h-3.5 w-3.5" />
                New Goods Issue
              </Button>
            </div>
          }
        />

        <GoodsIssueTable
          issues={issues}
          meta={meta}
          isLoading={isLoading}
          isError={isError}
          onPageChange={handlePageChange}
          onRetry={refetch}
          onEdit={setEditTarget}
          onVoid={setVoidTarget}
        />
      </div>

      <GoodsIssueForm
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSubmit={createIssue}
        isSubmitting={isCreating}
      />

      <GoodsIssueEditDialog
        issue={editTarget}
        onOpenChange={(open) => {
          if (!open) setEditTarget(null);
        }}
        onConfirm={updateIssue}
        isSubmitting={isUpdating}
      />

      <GoodsIssueVoidDialog
        issue={voidTarget}
        onOpenChange={(open) => {
          if (!open) setVoidTarget(null);
        }}
        onConfirm={voidIssue}
        isSubmitting={isVoiding}
      />
    </PageContainer>
  );
}
