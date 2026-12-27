"use client";

import { useFilters } from "@/hooks/useFilters";
import {
  useGoodsIssueListQuery,
  useCreateGoodsIssueMutation,
  useUpdateGoodsIssueMutation,
  useVoidGoodsIssueMutation,
} from "../queries/warehouseQueries";
import {
  GoodsIssueQueryParams,
  CreateGoodsIssueDTO,
  UpdateGoodsIssueDTO,
  VoidGoodsIssueDTO,
} from "../types/warehouse";

export function useGoodsIssue() {
  const { filters, setFilters, query } = useFilters<GoodsIssueQueryParams>({
    search: "",
    reason: "all",
    page: 1,
    limit: 10,
  });

  const { data, isLoading, isError, refetch } = useGoodsIssueListQuery(query);
  const createMutation = useCreateGoodsIssueMutation();
  const updateMutation = useUpdateGoodsIssueMutation();
  const voidMutation = useVoidGoodsIssueMutation();

  const handleSearch = (search: string) => {
    setFilters((prev) => ({ ...prev, search, page: 1 }));
  };

  const handleReasonChange = (reason: string) => {
    setFilters((prev) => ({ ...prev, reason, page: 1 }));
  };

  const handlePageChange = (page: number) => {
    setFilters((prev) => ({ ...prev, page }));
  };

  const resetFilters = () => {
    setFilters({ search: "", reason: "all", page: 1, limit: 10 });
  };

  const createIssue = async (dto: CreateGoodsIssueDTO) => {
    return createMutation.mutateAsync(dto);
  };

  const updateIssue = async (dto: UpdateGoodsIssueDTO) => {
    return updateMutation.mutateAsync(dto);
  };

  const voidIssue = async (dto: VoidGoodsIssueDTO) => {
    return voidMutation.mutateAsync(dto);
  };

  return {
    issues: data?.data || [],
    meta: data?.meta || { page: 1, limit: 10, total: 0, totalPages: 1 },
    isLoading,
    isError,
    filters,
    handleSearch,
    handleReasonChange,
    handlePageChange,
    resetFilters,
    refetch,
    createIssue,
    isCreating: createMutation.isPending,
    updateIssue,
    isUpdating: updateMutation.isPending,
    voidIssue,
    isVoiding: voidMutation.isPending,
  };
}
