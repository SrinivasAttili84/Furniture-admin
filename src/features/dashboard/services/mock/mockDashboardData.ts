import type { OrderStatus } from '@/features/dashboard/types'
import modernSofaImg from '@/assets/products/modern-sofa.png'
import diningTableImg from '@/assets/products/dining-table.png'
import accentChairImg from '@/assets/products/accent-chair.png'
import bedroomBedImg from '@/assets/products/bedroom-bed.png'
import storageCabinetImg from '@/assets/products/storage-cabinet.png'
import tvUnitImg from '@/assets/products/tv-unit.png'

// Deterministic sample data for the mock layer only. Replaced by API responses later.
const DAY_MS = 86_400_000
const SEED = 20261202
const TOTAL_CUSTOMERS = 12_460
const RECENT_SIGNUPS = 1_860
const TOTAL_ORDERS = 4_850
const WINDOW_DAYS = 365

export type ProductCategory = 'Living Room' | 'Dining' | 'Bedroom' | 'Storage'

export interface MockProduct {
  id: string
  name: string
  category: ProductCategory
  price: number
  stock: number
  lowStockThreshold: number
  warehouse: string
  thumbnail: string | null
  weight: number
}

export const MOCK_PRODUCTS: readonly MockProduct[] = [
  { id: 'prd_modern_sofa', name: 'Modern Sofa', category: 'Living Room', price: 89999, stock: 5, lowStockThreshold: 10, warehouse: 'Main Warehouse, Hyderabad', thumbnail: modernSofaImg, weight: 16 },
  { id: 'prd_dining_table', name: 'Dining Table', category: 'Dining', price: 69999, stock: 48, lowStockThreshold: 15, warehouse: 'Main Warehouse, Hyderabad', thumbnail: diningTableImg, weight: 13 },
  { id: 'prd_accent_chair', name: 'Accent Chair', category: 'Living Room', price: 34999, stock: 36, lowStockThreshold: 10, warehouse: 'Regional Warehouse, Bengaluru', thumbnail: accentChairImg, weight: 14 },
  { id: 'prd_bedroom_bed', name: 'Bedroom Bed', category: 'Bedroom', price: 79999, stock: 14, lowStockThreshold: 10, warehouse: 'Main Warehouse, Hyderabad', thumbnail: bedroomBedImg, weight: 9 },
  { id: 'prd_storage_cabinet', name: 'Storage Cabinet', category: 'Storage', price: 49999, stock: 22, lowStockThreshold: 10, warehouse: 'Regional Warehouse, Bengaluru', thumbnail: storageCabinetImg, weight: 10 },
  { id: 'prd_tv_unit', name: 'TV Unit', category: 'Living Room', price: 39999, stock: 9, lowStockThreshold: 10, warehouse: 'Main Warehouse, Hyderabad', thumbnail: tvUnitImg, weight: 9 },
  { id: 'prd_dining_chair', name: 'Dining Chair', category: 'Dining', price: 8499, stock: 12, lowStockThreshold: 20, warehouse: 'Regional Warehouse, Bengaluru', thumbnail: null, weight: 18 },
  { id: 'prd_coffee_table', name: 'Coffee Table', category: 'Living Room', price: 18999, stock: 0, lowStockThreshold: 5, warehouse: 'Regional Warehouse, Bengaluru', thumbnail: null, weight: 11 },
]

const FIRST_NAMES = ['Priya', 'Rohan', 'Anjali', 'Vikram', 'Neha', 'Arjun', 'Sneha', 'Karthik', 'Meera', 'Aditya', 'Pooja', 'Rahul', 'Ishita', 'Sanjay', 'Kavya', 'Harsh', 'Divya', 'Manish', 'Lakshmi', 'Faisal', 'Tanvi', 'Naveen']
const LAST_NAMES = ['Sharma', 'Mehta', 'Rao', 'Singh', 'Kapoor', 'Iyer', 'Reddy', 'Nair', 'Joshi', 'Kulkarni', 'Gupta', 'Verma', 'Desai', 'Menon', 'Chatterjee', 'Bhat', 'Khan', 'Shetty', 'Patel', 'Agarwal']
const CITIES = ['Hyderabad', 'Bengaluru', 'Chennai', 'Pune', 'Mumbai', 'Delhi NCR', 'Kochi', 'Ahmedabad', 'Jaipur', 'Kolkata']

export interface MockCustomer {
  name: string
  city: string
  signedUpAt: number
}

export interface MockOrderItem {
  productIndex: number
  quantity: number
  lineAmount: number
}

export interface MockOrder {
  orderNumber: string
  customerIndex: number
  placedAt: number
  items: MockOrderItem[]
  amount: number
  status: OrderStatus
  returnRequestedAt: number | null
}

export interface MockDataset {
  customers: MockCustomer[]
  signupTimes: number[]
  orders: MockOrder[]
}

function createRandom(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function pickOne<T>(random: () => number, items: readonly T[]): T {
  return items[Math.floor(random() * items.length)]
}

function pickWeightedIndex(random: () => number, weights: readonly number[]): number {
  const total = weights.reduce((sum, weight) => sum + weight, 0)
  let roll = random() * total
  for (let index = 0; index < weights.length; index++) {
    roll -= weights[index]
    if (roll <= 0) return index
  }
  return weights.length - 1
}

// Number of sorted values that are less than or equal to `value`.
export function countAtOrBefore(sorted: readonly number[], value: number): number {
  let low = 0
  let high = sorted.length
  while (low < high) {
    const mid = (low + high) >>> 1
    if (sorted[mid] <= value) low = mid + 1
    else high = mid
  }
  return low
}

function buildItems(random: () => number, productWeights: readonly number[]): MockOrderItem[] {
  const lineRoll = random()
  const lineCount = lineRoll < 0.7 ? 1 : lineRoll < 0.92 ? 2 : 3
  const discountRoll = random()
  const discount = discountRoll < 0.1 ? 0.15 : discountRoll < 0.35 ? 0.1 : 0
  const chosen = new Set<number>()
  const items: MockOrderItem[] = []

  for (let line = 0; line < lineCount; line++) {
    const productIndex = pickWeightedIndex(random, productWeights)
    if (chosen.has(productIndex)) continue
    chosen.add(productIndex)
    const quantity = random() < 0.8 ? 1 : 2
    const lineAmount = Math.round(MOCK_PRODUCTS[productIndex].price * quantity * (1 - discount))
    items.push({ productIndex, quantity, lineAmount })
  }
  return items
}

function statusFor(daysAgo: number, random: () => number): OrderStatus {
  if (daysAgo === 0) return random() < 0.4 ? 'pending' : 'processing'
  if (daysAgo <= 2) return 'processing'
  if (daysAgo <= 6) return 'shipped'
  return 'delivered'
}

export function generateDataset(nowMs: number): MockDataset {
  const random = createRandom(SEED)
  const nowDate = new Date(nowMs)

  const customers: MockCustomer[] = []
  for (let index = 0; index < TOTAL_CUSTOMERS; index++) {
    const isRecent = index >= TOTAL_CUSTOMERS - RECENT_SIGNUPS
    const signedUpAt = isRecent
      ? nowMs - random() * WINDOW_DAYS * DAY_MS
      : nowMs - (WINDOW_DAYS + 1 + random() * 900) * DAY_MS
    customers.push({
      name: `${pickOne(random, FIRST_NAMES)} ${pickOne(random, LAST_NAMES)}`,
      city: pickOne(random, CITIES),
      signedUpAt,
    })
  }
  customers.sort((a, b) => a.signedUpAt - b.signedUpAt)
  const signupTimes = customers.map((customer) => customer.signedUpAt)

  // Oldest day first. Weekends and recent weeks carry more volume.
  const dayWeights: number[] = []
  for (let daysAgo = WINDOW_DAYS - 1; daysAgo >= 0; daysAgo--) {
    const date = new Date(nowDate.getFullYear(), nowDate.getMonth(), nowDate.getDate() - daysAgo)
    const isWeekend = date.getDay() === 0 || date.getDay() === 6
    const growth = 1 + 0.5 * (1 - daysAgo / (WINDOW_DAYS - 1))
    dayWeights.push((isWeekend ? 1.25 : 1) * growth * (0.85 + random() * 0.3))
  }
  const weightTotal = dayWeights.reduce((sum, weight) => sum + weight, 0)
  const dayCounts = dayWeights.map((weight) => Math.floor((TOTAL_ORDERS * weight) / weightTotal))
  let remainder = TOTAL_ORDERS - dayCounts.reduce((sum, count) => sum + count, 0)
  for (let index = 0; remainder > 0; index++, remainder--) {
    dayCounts[index % dayCounts.length] += 1
  }

  const productWeights = MOCK_PRODUCTS.map((product) => product.weight)
  const orders: MockOrder[] = []

  dayCounts.forEach((count, dayIndex) => {
    const daysAgo = WINDOW_DAYS - 1 - dayIndex
    const dayStart = new Date(nowDate.getFullYear(), nowDate.getMonth(), nowDate.getDate() - daysAgo).getTime()

    for (let order = 0; order < count; order++) {
      const placedAt = Math.min(dayStart + random() * DAY_MS, nowMs)
      const eligibleCustomers = countAtOrBefore(signupTimes, placedAt)
      const customerIndex = Math.floor(random() * eligibleCustomers)
      const items = buildItems(random, productWeights)
      const amount = items.reduce((sum, item) => sum + item.lineAmount, 0)
      let status = statusFor(daysAgo, random)
      let returnRequestedAt: number | null = null

      if (daysAgo >= 4 && random() < 0.045) {
        const requestedAt = placedAt + (3 + Math.floor(random() * 8)) * DAY_MS
        if (requestedAt <= nowMs) {
          returnRequestedAt = requestedAt
          status = 'returned'
        }
      }

      orders.push({ orderNumber: '', customerIndex, placedAt, items, amount, status, returnRequestedAt })
    }
  })

  orders.sort((a, b) => a.placedAt - b.placedAt)
  orders.forEach((order, index) => {
    order.orderNumber = `FL${1000001 + index}`
  })

  return { customers, signupTimes, orders }
}

let cachedDataset: MockDataset | null = null

export function getMockDataset(): MockDataset {
  if (!cachedDataset) {
    cachedDataset = generateDataset(Date.now())
  }
  return cachedDataset
}
