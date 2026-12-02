import type {
  AdjustStockInput,
  DamageInput,
  InventoryTransaction,
  ProductOption,
  PurchaseOrder,
  PurchaseOrderInput,
  ReceiveInput,
  StockLevelRow,
  StockQuery,
  Supplier,
  SupplierInput,
  TransactionQuery,
  TransferStockInput,
  Warehouse,
  WarehouseInput,
  WriteOffInput,
} from '@/features/inventory/types'

export interface InventoryService {
  listWarehouses(): Promise<Warehouse[]>
  saveWarehouse(id: string | null, input: WarehouseInput): Promise<Warehouse>
  listStockLevels(query: StockQuery): Promise<StockLevelRow[]>
  listTransactions(query: TransactionQuery): Promise<InventoryTransaction[]>
  listProductOptions(): Promise<ProductOption[]>
  adjustStock(input: AdjustStockInput): Promise<void>
  transferStock(input: TransferStockInput): Promise<void>
  reportDamage(input: DamageInput): Promise<void>
  writeOffDamage(input: WriteOffInput): Promise<void>
  listSuppliers(): Promise<Supplier[]>
  saveSupplier(id: string | null, input: SupplierInput): Promise<Supplier>
  removeSupplier(id: string): Promise<void>
  listPurchaseOrders(): Promise<PurchaseOrder[]>
  createPurchaseOrder(input: PurchaseOrderInput): Promise<PurchaseOrder>
  sendPurchaseOrder(id: string): Promise<void>
  cancelPurchaseOrder(id: string): Promise<void>
  receivePurchaseOrder(id: string, input: ReceiveInput): Promise<void>
}
