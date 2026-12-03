import { createSeedCustomers } from '@/features/customers/services/mock/mockCustomerData'
import { createSeedProducts } from '@/features/products/services/mock/mockProductData'
import type { Question, Review, ReviewStatus } from '@/features/reviews/types'

const TITLES = [
  'Lovely finish, solid build',
  'Comfortable and well made',
  'Looks better in person',
  'Good value for the price',
  'Took a while to assemble',
  'Colour is slightly different',
  'Sturdy and stylish',
  'Exactly as described',
]
const BODIES = [
  'Arrived well packed. The wood grain is even and the joints feel tight after a week of use.',
  'We have had it for a month and it has held up well. Cushions are firm without being hard.',
  'The photos do not do it justice. The finish reads warm in our living room.',
  'Priced fairly for the quality. Delivery crew were careful on the stairs.',
  'Assembly took about an hour with two people. The instructions were clear enough.',
  'The shade is a touch lighter than the listing, but still pleasant with our rug.',
  'Feels sturdy when you sit down, and it fits the space we measured.',
  'Matches the description exactly. Would buy again from this store.',
]
const QUESTIONS = [
  'Is the frame solid wood or engineered wood?',
  'Can the cushion covers be removed for washing?',
  'What is the maximum weight this can take?',
  'Does this come with assembly tools?',
  'Is it suitable for a small apartment balcony?',
]
const ANSWERS = [
  'The frame is solid sheesham wood with plywood backing.',
  'Yes, the covers unzip and can be machine washed on a gentle cycle.',
  'It is rated for up to 150 kg when used on a flat surface.',
  'All fittings and an Allen key are included in the box.',
]

const daysAgo = (days: number): string => new Date(Date.now() - days * 86_400_000).toISOString()

function statusFor(index: number): ReviewStatus {
  if (index % 5 === 0) return 'pending'
  if (index % 7 === 3) return 'rejected'
  return 'approved'
}

// Built from the same product and customer seeds as the rest of the admin, so names and IDs line up across modules.
export function createSeedReviews(): Review[] {
  const products = createSeedProducts().slice(0, 8)
  const customers = createSeedCustomers().slice(0, 6)
  const rows: Review[] = []
  let index = 0
  products.forEach((product, productIndex) => {
    customers.slice(0, 3).forEach((customer, customerIndex) => {
      const status = statusFor(index)
      const rating = 3 + ((productIndex + customerIndex * 2 + index) % 3)
      rows.push({
        id: `rev-${index + 1}`,
        productId: product.id,
        productName: product.name,
        customerId: customer.id,
        customerName: customer.name,
        rating,
        title: TITLES[index % TITLES.length],
        body: BODIES[index % BODIES.length],
        status,
        moderationNote: status === 'rejected' ? 'Contains personal contact details. Please remove them and resubmit.' : null,
        createdAt: daysAgo(1 + index * 2),
        moderatedAt: status === 'pending' ? null : daysAgo(index * 2),
      })
      index += 1
    })
  })
  return rows
}

export function createSeedQuestions(): Question[] {
  const products = createSeedProducts().slice(0, 8)
  const customers = createSeedCustomers().slice(0, 6)
  return QUESTIONS.map((text, index) => {
    const product = products[index % products.length]
    const customer = customers[index % customers.length]
    const answered = index % 2 === 0
    return {
      id: `qna-${index + 1}`,
      productId: product?.id ?? '',
      productName: product?.name ?? '',
      customerName: customer?.name ?? '',
      question: text,
      answer: answered ? ANSWERS[index % ANSWERS.length] ?? null : null,
      status: answered ? 'approved' : index === 1 ? 'rejected' : 'pending',
      createdAt: daysAgo(2 + index * 3),
      answeredAt: answered ? daysAgo(index) : null,
    }
  })
}
