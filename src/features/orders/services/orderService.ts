import type {
  CancelInput,
  Order,
  OrderQuery,
  OrderSummary,
  Paged,
  ResolveReturnInput,
  ReturnInput,
  ShipInput,
  StatusUpdateInput,
} from '@/features/orders/types'

export interface OrderService {
  list(query: OrderQuery): Promise<Paged<OrderSummary>>
  get(id: string): Promise<Order>
  updateStatus(id: string, input: StatusUpdateInput): Promise<Order>
  ship(id: string, input: ShipInput): Promise<Order>
  cancel(id: string, input: CancelInput): Promise<Order>
  requestReturn(id: string, input: ReturnInput): Promise<Order>
  resolveReturn(id: string, input: ResolveReturnInput): Promise<Order>
}
