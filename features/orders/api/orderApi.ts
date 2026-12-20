import { list, searchList, read, writeRecord } from "@/lib/api";
import type { OrderRecord } from "@/types/records";
import type { Order, OrderDetail, OrderQueryParams, CreateOrderDTO } from "../types/order";
const map = (o: OrderRecord): Order => ({
  id: o.id,
  orderNumber: o.code,
  customerName: o.customer,
  orderDate: o.date,
  totalAmount: o.amount,
  fulfillmentStatus: o.status,
  paymentStatus: o.invRef || "—",
  channel: o.channel || "Manual",
  itemsCount: o.items,
  createdBy: o.createdBy,
});
export const orderApi = {
  getOrders: (params?: OrderQueryParams) =>
    searchList<OrderRecord, Order>(
      "/workspace/orders/search",
      {
        ...params,
        status: params?.fulfillmentStatus && params?.fulfillmentStatus !== "all" ? params.fulfillmentStatus : undefined,
        paymentStatus: params?.paymentStatus && params?.paymentStatus !== "all" ? params.paymentStatus : undefined,
        channel: params?.channel && params?.channel !== "all" ? params.channel : undefined,
        fulfillmentStatus: undefined,
      },
      map,
    ),
  getOrderByID: (id: string | number) =>
    read<OrderDetail>("/sales-orders/" + encodeURIComponent(id)),
  updateStatus: (id: string | number, status: string, note?: string) =>
    writeRecord("/sales-orders/" + encodeURIComponent(id) + "/status", {
      status,
      note: note || `Updated status to ${status}`,
    }, "put"),
  createInvoiceFromSO: (soRef: string | number) =>
    writeRecord<{ id: number; code?: string }>("/invoices/from-so/" + encodeURIComponent(soRef), {}),
  createOrder: async (dto: CreateOrderDTO) => {
    const res = await writeRecord<OrderRecord>("/sales-orders", {
      customer: dto.customerName,
      channel: dto.channel || "Manual",
      includeVat: dto.includeVat ?? true,
      lines: dto.items.map((i) => ({
        sku: i.sku,
        qty: i.quantity,
        unitPrice: i.price,
      })),
    });
    return { ...res, data: map(res.data) };
  },
};
