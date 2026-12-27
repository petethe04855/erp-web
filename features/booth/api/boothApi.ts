import { read, writeRecord } from "@/lib/api";
import type {
  BoothCatalog,
  BoothConfig,
  BoothSale,
  BoothSaleResult,
  CreateBoothSaleDTO,
} from "../types/booth";

export const boothApi = {
  getCatalog: () => read<BoothCatalog>("/pos/catalog"),

  saveConfig: async (config: BoothConfig) =>
    (await writeRecord<BoothCatalog>("/pos/config", config, "put")).data,

  listSales: (date?: string) =>
    read<BoothSale[]>("/pos/sales", date ? { date } : undefined),

  createSale: async (dto: CreateBoothSaleDTO) =>
    (await writeRecord<BoothSaleResult>("/pos/sales", dto)).data,

  voidSale: async (id: number, reason?: string) =>
    (await writeRecord<BoothSale>(`/pos/sales/${id}/void`, { reason: reason ?? "" })).data,
};
