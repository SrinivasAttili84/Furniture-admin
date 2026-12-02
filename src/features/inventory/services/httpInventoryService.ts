import { ENDPOINTS } from '@/services/endpoints'
import { deleteRequest, getRequest, postRequest, putRequest } from '@/services/http/apiClient'
import type { InventoryService } from '@/features/inventory/services/inventoryService'

// Ready for the FastAPI backend; inactive while mock services are enabled.
export const httpInventoryService: InventoryService = {
  listWarehouses: () => getRequest(ENDPOINTS.inventory.warehouses),
  saveWarehouse: (id, input) =>
    id ? putRequest(`${ENDPOINTS.inventory.warehouses}/${id}`, input) : postRequest(ENDPOINTS.inventory.warehouses, input),
  listStockLevels: (query) => getRequest(ENDPOINTS.inventory.levels, { ...query }),
  listTransactions: (query) => getRequest(ENDPOINTS.inventory.transactions, { ...query }),
  listProductOptions: () => getRequest(ENDPOINTS.products.list),
  adjustStock: async (input) => {
    await postRequest(ENDPOINTS.inventory.adjust, input)
  },
  transferStock: async (input) => {
    await postRequest(ENDPOINTS.inventory.transfer, input)
  },
  reportDamage: async (input) => {
    await postRequest(ENDPOINTS.inventory.damage, input)
  },
  writeOffDamage: async (input) => {
    await postRequest(ENDPOINTS.inventory.writeOff, input)
  },
  listSuppliers: () => getRequest(ENDPOINTS.inventory.suppliers),
  saveSupplier: (id, input) =>
    id ? putRequest(ENDPOINTS.inventory.supplierDetail(id), input) : postRequest(ENDPOINTS.inventory.suppliers, input),
  removeSupplier: (id) => deleteRequest(ENDPOINTS.inventory.supplierDetail(id)),
  listPurchaseOrders: () => getRequest(ENDPOINTS.inventory.purchaseOrders),
  createPurchaseOrder: (input) => postRequest(ENDPOINTS.inventory.purchaseOrders, input),
  sendPurchaseOrder: async (id) => {
    await postRequest(`${ENDPOINTS.inventory.purchaseOrderDetail(id)}/send`)
  },
  cancelPurchaseOrder: async (id) => {
    await postRequest(`${ENDPOINTS.inventory.purchaseOrderDetail(id)}/cancel`)
  },
  receivePurchaseOrder: async (id, input) => {
    await postRequest(ENDPOINTS.inventory.receivePurchaseOrder(id), input)
  },
}
