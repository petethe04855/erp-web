export interface GoodsReceiveRecord {
  id: number;
  grnNumber: string;
  poNumber: string;
  receivedDate: string;
  totalItems: number;
}

export interface GoodsIssueRecord {
  id: number;
  issueNumber: string;
  sku?: string;
  orderNumber?: string;
  reason: string;
  warehouse: string;
  issuedDate: string;
  totalItems: number;
  status?: "ACTIVE" | "VOIDED" | string;
  canVoid?: boolean;
}

export interface VoidGoodsIssueDTO {
  id: number;
  reason: string;
}

export interface UpdateGoodsIssueDTO {
  id: number;
  sku: string;
  quantity: number;
  reason: string;
  warehouse: string;
  orderNumber?: string;
}

export interface GoodsReceiveQueryParams {
  search?: string;
  warehouse?: string;
  status?: string;
  page?: number;
  limit?: number;
}

export interface GoodsIssueQueryParams {
  search?: string;
  reason?: string;
  page?: number;
  limit?: number;
}

export interface CreateGoodsReceiveDTO {
  poNumber: string;
  warehouse: string;
  sku: string;
  quantity: number;
  unitCost?: number;
  retailPrice?: number;
  lotNumber: string;
  receiveDate: string;
  expiryDate: string;
}

export interface CreateGoodsIssueDTO {
  reason: string;
  orderNumber?: string;
  warehouse: string;
  sku: string;
  quantity: number;
}
