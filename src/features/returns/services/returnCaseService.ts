import type { ReturnCase, ReturnCaseCreateInput, ReturnCaseQuery } from '@/features/returns/types'

export interface ReturnCaseService {
  list(query: ReturnCaseQuery): Promise<ReturnCase[]>
  approve(id: string): Promise<ReturnCase>
  reject(id: string): Promise<ReturnCase>
  complete(id: string): Promise<ReturnCase>
  markRefundProcessed(id: string): Promise<ReturnCase>
  create(input: ReturnCaseCreateInput): Promise<ReturnCase>
}
