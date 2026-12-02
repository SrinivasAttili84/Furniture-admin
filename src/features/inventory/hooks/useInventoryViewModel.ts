import { useMemo, useState } from 'react'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useSearchParams } from 'react-router'
import { STRINGS } from '@/constants/strings'
import { queryKeys } from '@/constants/queryKeys'
import { inventoryService } from '@/features/inventory/services'
import type {
  AdjustStockInput,
  DamageInput,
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
import { normalizeApiError } from '@/services/http/errors'

const N = STRINGS.inventory.notice

export const INVENTORY_TABS = ['stock', 'warehouses', 'transactions', 'damaged', 'suppliers', 'purchaseOrders'] as const
export type InventoryTab = (typeof INVENTORY_TABS)[number]

export type InventoryModal =
  | { kind: 'adjust'; productId?: string; warehouseId?: string }
  | { kind: 'transfer'; productId?: string; fromWarehouseId?: string }
  | { kind: 'damage'; productId?: string; warehouseId?: string }
  | { kind: 'writeOff'; productId: string; warehouseId: string; damaged: number }
  | { kind: 'warehouse'; warehouse: Warehouse | null }
  | { kind: 'supplier'; supplier: Supplier | null }
  | { kind: 'purchaseOrder' }
  | { kind: 'receive'; order: PurchaseOrder }

export interface WarehouseUsage {
  warehouse: Warehouse
  used: number
  percent: number
}

const ALL_STOCK: StockQuery = { search: '', warehouseId: 'all', status: 'all', category: 'all' }
const ALL_TRANSACTIONS: TransactionQuery = { search: '', type: 'all', warehouseId: 'all' }

// One mutation per action. Every success refreshes all inventory data so stock, history and POs stay in step.
function useInventoryAction<TVars>(mutationFn: (vars: TVars) => Promise<unknown>, onDone: (vars: TVars) => void) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: (_result, vars) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.inventory.all })
      onDone(vars)
    },
  })
}

const messageOf = (error: unknown): string | null => (error ? normalizeApiError(error).message : null)

function summarise(rows: StockLevelRow[]) {
  return rows.reduce(
    (acc, row) => {
      acc.onHand += row.onHand
      acc.available += row.available
      acc.reserved += row.reserved
      acc.damaged += row.damaged
      if (row.status === 'low') acc.low += 1
      if (row.status === 'out') acc.out += 1
      return acc
    },
    { onHand: 0, available: 0, reserved: 0, damaged: 0, low: 0, out: 0, lines: rows.length },
  )
}

export function useInventoryViewModel() {
  const [searchParams, setSearchParams] = useSearchParams()
  const tabParam = searchParams.get('tab') ?? ''
  const tab: InventoryTab = (INVENTORY_TABS as readonly string[]).includes(tabParam) ? (tabParam as InventoryTab) : 'stock'
  const setTab = (next: InventoryTab) =>
    setSearchParams(
      (prev) => {
        const params = new URLSearchParams(prev)
        params.set('tab', next)
        return params
      },
      { replace: true },
    )

  const [stockFilters, setStockFilters] = useState<StockQuery>(ALL_STOCK)
  const [txFilters, setTxFilters] = useState<TransactionQuery>(ALL_TRANSACTIONS)
  const [modal, setModal] = useState<InventoryModal | null>(null)
  const [pendingDelete, setPendingDelete] = useState<Supplier | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const warehousesQuery = useQuery({
    queryKey: queryKeys.inventory.warehouses(),
    queryFn: () => inventoryService.listWarehouses(),
  })
  // Unfiltered levels feed the KPIs, damaged tab and utilisation, so they never change with table filters.
  const allLevelsQuery = useQuery({
    queryKey: queryKeys.inventory.levels(ALL_STOCK),
    queryFn: () => inventoryService.listStockLevels(ALL_STOCK),
  })
  const stockQuery = useQuery({
    queryKey: queryKeys.inventory.levels(stockFilters),
    queryFn: () => inventoryService.listStockLevels(stockFilters),
    enabled: tab === 'stock',
    placeholderData: keepPreviousData,
  })
  const transactionsQuery = useQuery({
    queryKey: queryKeys.inventory.transactions(txFilters),
    queryFn: () => inventoryService.listTransactions(txFilters),
    enabled: tab === 'transactions',
    placeholderData: keepPreviousData,
  })
  const suppliersQuery = useQuery({
    queryKey: queryKeys.inventory.suppliers(),
    queryFn: () => inventoryService.listSuppliers(),
  })
  const purchaseOrdersQuery = useQuery({
    queryKey: queryKeys.inventory.purchaseOrders(),
    queryFn: () => inventoryService.listPurchaseOrders(),
  })
  const productsQuery = useQuery({
    queryKey: queryKeys.inventory.products(),
    queryFn: () => inventoryService.listProductOptions(),
    staleTime: 5 * 60_000,
  })

  const warehouses = useMemo(() => warehousesQuery.data ?? [], [warehousesQuery.data])
  const allLevels = useMemo(() => allLevelsQuery.data ?? [], [allLevelsQuery.data])
  const totals = useMemo(() => summarise(allLevels), [allLevels])
  const damagedRows = useMemo(() => allLevels.filter((row) => row.damaged > 0), [allLevels])
  const categoryOptions = useMemo(() => [...new Set(allLevels.map((row) => row.category))].sort(), [allLevels])

  // Physical units in a warehouse are sellable on-hand plus damaged, measured against capacity.
  const warehouseUsage: WarehouseUsage[] = useMemo(
    () =>
      warehouses.map((warehouse) => {
        const used = allLevels
          .filter((row) => row.warehouseId === warehouse.id)
          .reduce((sum, row) => sum + row.onHand + row.damaged, 0)
        const percent = warehouse.capacityUnits > 0 ? Math.min(100, Math.round((used / warehouse.capacityUnits) * 100)) : 0
        return { warehouse, used, percent }
      }),
    [warehouses, allLevels],
  )

  const finish = (message: string) => {
    setNotice(message)
    setModal(null)
  }

  const adjust = useInventoryAction((input: AdjustStockInput) => inventoryService.adjustStock(input), () => finish(N.adjusted))
  const transfer = useInventoryAction((input: TransferStockInput) => inventoryService.transferStock(input), () => finish(N.transferred))
  const damage = useInventoryAction((input: DamageInput) => inventoryService.reportDamage(input), () => finish(N.damaged))
  const writeOff = useInventoryAction((input: WriteOffInput) => inventoryService.writeOffDamage(input), () => finish(N.writtenOff))
  const saveWarehouse = useInventoryAction(
    ({ id, input }: { id: string | null; input: WarehouseInput }) => inventoryService.saveWarehouse(id, input),
    (vars) => finish(vars.id ? N.warehouseUpdated : N.warehouseCreated),
  )
  const saveSupplier = useInventoryAction(
    ({ id, input }: { id: string | null; input: SupplierInput }) => inventoryService.saveSupplier(id, input),
    (vars) => finish(vars.id ? N.supplierUpdated : N.supplierCreated),
  )
  const removeSupplier = useInventoryAction(
    (id: string) => inventoryService.removeSupplier(id),
    () => {
      setPendingDelete(null)
      setNotice(N.supplierDeleted)
    },
  )
  const createPurchaseOrder = useInventoryAction((input: PurchaseOrderInput) => inventoryService.createPurchaseOrder(input), () => finish(N.poCreated))
  const sendPurchaseOrder = useInventoryAction((id: string) => inventoryService.sendPurchaseOrder(id), () => setNotice(N.poSent))
  const cancelPurchaseOrder = useInventoryAction((id: string) => inventoryService.cancelPurchaseOrder(id), () => setNotice(N.poCancelled))
  const receivePurchaseOrder = useInventoryAction(
    ({ id, input }: { id: string; input: ReceiveInput }) => inventoryService.receivePurchaseOrder(id, input),
    () => finish(N.received),
  )

  const stockFiltersActive =
    stockFilters.search.trim() !== '' || stockFilters.warehouseId !== 'all' || stockFilters.status !== 'all' || stockFilters.category !== 'all'
  const txFiltersActive = txFilters.search.trim() !== '' || txFilters.type !== 'all' || txFilters.warehouseId !== 'all'

  const activeQuery = {
    stock: stockQuery,
    warehouses: warehousesQuery,
    transactions: transactionsQuery,
    damaged: allLevelsQuery,
    suppliers: suppliersQuery,
    purchaseOrders: purchaseOrdersQuery,
  }[tab]

  return {
    tab,
    setTab,
    isLoading: activeQuery.isPending,
    loadErrorMessage: messageOf(activeQuery.error),
    retryLoad: () => void activeQuery.refetch(),
    notice,
    dismissNotice: () => setNotice(null),

    totals,
    allLevels,
    kpisLoading: allLevelsQuery.isPending,
    warehouses,
    warehouseUsage,
    damagedRows,

    stockRows: stockQuery.data ?? [],
    stockFilters,
    setStockFilter: (patch: Partial<StockQuery>) => setStockFilters((prev) => ({ ...prev, ...patch })),
    stockFiltersActive,
    clearStockFilters: () => setStockFilters(ALL_STOCK),
    categoryOptions,

    transactions: transactionsQuery.data ?? [],
    txFilters,
    setTxFilter: (patch: Partial<TransactionQuery>) => setTxFilters((prev) => ({ ...prev, ...patch })),
    txFiltersActive,
    clearTxFilters: () => setTxFilters(ALL_TRANSACTIONS),

    suppliers: suppliersQuery.data ?? [],
    purchaseOrders: purchaseOrdersQuery.data ?? [],
    productOptions: productsQuery.data ?? [],

    modal,
    openModal: setModal,
    closeModal: () => setModal(null),

    pendingDelete,
    requestDeleteSupplier: setPendingDelete,
    cancelDeleteSupplier: () => setPendingDelete(null),
    confirmDeleteSupplier: () => {
      if (pendingDelete) removeSupplier.mutate(pendingDelete.id)
    },

    mutations: {
      adjust,
      transfer,
      damage,
      writeOff,
      saveWarehouse,
      saveSupplier,
      createPurchaseOrder,
      sendPurchaseOrder,
      cancelPurchaseOrder,
      receivePurchaseOrder,
    },
    errors: {
      adjust: messageOf(adjust.error),
      transfer: messageOf(transfer.error),
      damage: messageOf(damage.error),
      writeOff: messageOf(writeOff.error),
      warehouse: messageOf(saveWarehouse.error),
      supplier: messageOf(saveSupplier.error),
      purchaseOrder: messageOf(createPurchaseOrder.error),
      receive: messageOf(receivePurchaseOrder.error),
      rowAction: messageOf(sendPurchaseOrder.error ?? cancelPurchaseOrder.error ?? removeSupplier.error),
    },
    isRowBusy: sendPurchaseOrder.isPending || cancelPurchaseOrder.isPending || removeSupplier.isPending,
  }
}
