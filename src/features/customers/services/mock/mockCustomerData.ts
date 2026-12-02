import type { Address } from '@/features/orders/types'
import type { Customer, SupportTicket, TicketChannel, TicketStatus } from '@/features/customers/types'
import { createSeedProducts } from '@/features/products/services/mock/mockProductData'
import { seededRandom } from '@/lib/seededRandom'

const DAY_MS = 24 * 60 * 60 * 1000
export const SEED_NOW = Date.now()
export const daysAgoIso = (days: number): string => new Date(SEED_NOW - days * DAY_MS).toISOString()

export const SEED_PRODUCTS = createSeedProducts()

const NAMES = [
  'Ananya Reddy', 'Rahul Verma', 'Meera Iyer', 'Arjun Mehta', 'Kavya Nair', 'Vikram Singh',
  'Priya Shah', 'Sanjay Gupta', 'Neha Joshi', 'Rohan Das', 'Ishita Kapoor', 'Karthik Rao',
  'Divya Menon', 'Aditya Bose', 'Pooja Pillai', 'Manish Agarwal',
]

const PLACES = [
  { city: 'Hyderabad', state: 'Telangana', pin: '500034' },
  { city: 'Bengaluru', state: 'Karnataka', pin: '560068' },
  { city: 'Mumbai', state: 'Maharashtra', pin: '400053' },
  { city: 'Chennai', state: 'Tamil Nadu', pin: '600040' },
  { city: 'Pune', state: 'Maharashtra', pin: '411014' },
  { city: 'Delhi', state: 'Delhi', pin: '110016' },
  { city: 'Kochi', state: 'Kerala', pin: '682030' },
  { city: 'Ahmedabad', state: 'Gujarat', pin: '380015' },
]

const STREETS = ['Road No. 12, Banjara Hills', '4th Cross, Indiranagar', 'Linking Road, Bandra West', 'Anna Nagar 2nd Avenue', 'Baner Road', 'Sector 17, Dwarka', 'Marine Drive Lane 3', 'Satellite Road']
const SUBJECTS = ['Delivery delayed', 'Damaged corner on sofa', 'Assembly help needed', 'Refund status', 'Change delivery address', 'Invoice request for GST', 'Product care question', 'Coupon not applied']
const SUMMARIES = [
  'Customer asked for an update on the delivery date. Confirmed the carrier and shared the tracking number.',
  'Customer reported a chipped corner on arrival and sent photos. Replacement part raised.',
  'Customer needs help with the assembly guide for the dining table. Sent the video link.',
  'Customer asked when the refund would reach their account. Explained the 5 to 7 day bank timeline.',
  'Customer wants the delivery moved to a work address. Updated the address before dispatch.',
  'Customer needs a GST invoice in their company name. Re-issued with the GSTIN.',
  'Customer asked how to clean the fabric on the armchair. Shared the care card.',
  'Coupon was rejected at checkout. Checked the minimum order value and explained the rule.',
]

export function createSeedCustomers(): Customer[] {
  const rand = seededRandom(20261)
  const products = SEED_PRODUCTS.filter((product) => product.isActive)

  return NAMES.map((name, index): Customer => {
    const place = PLACES[index % PLACES.length]
    const slug = name.toLowerCase().replace(' ', '.')
    const createdAgo = 20 + Math.floor(rand() * 600)
    const addresses: Address[] = [
      {
        id: `addr_${index}_1`,
        label: 'Home',
        name,
        phone: `98${String(10000000 + index * 7919).slice(0, 8)}`,
        line1: `${Math.floor(rand() * 200) + 1}, ${STREETS[index % STREETS.length]}`,
        line2: '',
        city: place.city,
        state: place.state,
        postcode: place.pin,
        isDefault: true,
      },
    ]
    if (rand() < 0.45) {
      const other = PLACES[(index + 3) % PLACES.length]
      addresses.push({
        id: `addr_${index}_2`,
        label: 'Work',
        name,
        phone: addresses[0].phone,
        line1: `Tower ${Math.floor(rand() * 5) + 1}, Business Park`,
        line2: 'Floor 9',
        city: other.city,
        state: other.state,
        postcode: other.pin,
        isDefault: false,
      })
    }

    const wishlist = Array.from({ length: Math.floor(rand() * 5) }, () => products[Math.floor(rand() * products.length)].id)
    const tickets: SupportTicket[] = Array.from({ length: Math.floor(rand() * 3) }, (_, t): SupportTicket => {
      const subjectIndex = (index + t * 3) % SUBJECTS.length
      const status: TicketStatus = (['open', 'pending', 'resolved'] as const)[Math.floor(rand() * 3)]
      const channel: TicketChannel = (['email', 'chat', 'phone'] as const)[Math.floor(rand() * 3)]
      const openedDaysAgo = 3 + Math.floor(rand() * 150)
      return {
        id: `tkt_${index}_${t}`,
        subject: SUBJECTS[subjectIndex],
        summary: SUMMARIES[subjectIndex],
        channel,
        status,
        openedAt: daysAgoIso(openedDaysAgo),
        updatedAt: daysAgoIso(Math.max(0, openedDaysAgo - 1)),
        relatedOrderNumber: null,
      }
    })

    return {
      id: `cus_${String(index + 1).padStart(3, '0')}`,
      name,
      email: `${slug}@example.com`,
      phone: addresses[0].phone,
      accountStatus: index === 13 ? 'suspended' : index === 14 ? 'closed' : 'active',
      createdAt: daysAgoIso(createdAgo),
      marketingOptIn: rand() > 0.4,
      addresses,
      wishlist: [...new Set(wishlist)],
      tickets,
    }
  })
}

// Shared seed. Both the customer and order stores start from this list, so their ids always match.
export const SEED_CUSTOMERS: Customer[] = createSeedCustomers()
