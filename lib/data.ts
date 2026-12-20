/**
 * Data layer for Last Option frontend
 * Currently uses mock data, will integrate with API later
 */

export interface Product {
  id: string
  name: string
  description: string
  price: number
  category: string
  image: string
  featured?: boolean
  tags: string[]
}

export interface Category {
  id: string
  name: string
  description: string
  slug: string
  featured?: boolean
}

export interface SearchResult {
  id: string
  title: string
  excerpt: string
  url: string
  score: number
}

// Mock products data
const mockProducts: Product[] = [
  {
    id: '1',
    name: 'Premium Headphones',
    description: 'High-quality wireless headphones with active noise cancellation',
    price: 299.99,
    category: 'electronics',
    image: '/images/headphones.jpg',
    featured: true,
    tags: ['audio', 'wireless', 'premium'],
  },
  {
    id: '2',
    name: 'Smart Watch Pro',
    description: 'Advanced smartwatch with health tracking features',
    price: 399.99,
    category: 'wearables',
    image: '/images/watch.jpg',
    featured: true,
    tags: ['wearable', 'health', 'smart'],
  },
  {
    id: '3',
    name: 'Bluetooth Speaker',
    description: 'Portable speaker with 360-degree sound',
    price: 89.99,
    category: 'electronics',
    image: '/images/speaker.jpg',
    tags: ['audio', 'portable', 'bluetooth'],
  },
  {
    id: '4',
    name: 'Laptop Stand',
    description: 'Aluminum ergonomic laptop stand with cooling',
    price: 79.99,
    category: 'accessories',
    image: '/images/stand.jpg',
    tags: ['accessory', 'ergonomic', 'cooling'],
  },
  {
    id: '5',
    name: 'Wireless Charger',
    description: 'Fast charging wireless charging pad',
    price: 49.99,
    category: 'accessories',
    image: '/images/charger.jpg',
    featured: true,
    tags: ['wireless', 'charging', 'accessory'],
  },
]

// Mock categories data
const mockCategories: Category[] = [
  {
    id: 'electronics',
    name: 'Electronics',
    description: 'Latest gadgets and electronic devices',
    slug: 'electronics',
    featured: true,
  },
  {
    id: 'wearables',
    name: 'Wearables',
    description: 'Smart devices you wear',
    slug: 'wearables',
    featured: true,
  },
  {
    id: 'accessories',
    name: 'Accessories',
    description: 'Essential accessories for your devices',
    slug: 'accessories',
  },
  {
    id: 'home',
    name: 'Home & Garden',
    description: 'Products for your home and garden',
    slug: 'home',
  },
  {
    id: 'outdoor',
    name: 'Outdoor',
    description: 'Gear for outdoor adventures',
    slug: 'outdoor',
  },
]

/**
 * Get all products
 */
export async function getAllProducts(): Promise<Product[]> {
  // In production, this would fetch from the API
  // const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/products`)
  // return res.json()
  return mockProducts
}

/**
 * Get product by ID
 */
export async function getProduct(id: string): Promise<Product | null> {
  const products = await getAllProducts()
  return products.find((p) => p.id === id) || null
}

/**
 * Get featured products
 */
export async function getFeaturedProducts(limit = 6): Promise<Product[]> {
  const products = await getAllProducts()
  return products.filter((p) => p.featured).slice(0, limit)
}

/**
 * Get products by category
 */
export async function getProductsByCategory(
  category: string,
  limit?: number,
): Promise<Product[]> {
  const products = await getAllProducts()
  const filtered = products.filter((p) => p.category === category)
  return limit ? filtered.slice(0, limit) : filtered
}

/**
 * Get all categories
 */
export async function getAllCategories(): Promise<Category[]> {
  // In production:
  // const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/categories`)
  // return res.json()
  return mockCategories
}

/**
 * Get category by ID or slug
 */
export async function getCategory(
  idOrSlug: string,
): Promise<Category | null> {
  const categories = await getAllCategories()
  return (
    categories.find((c) => c.id === idOrSlug || c.slug === idOrSlug) ||
    null
  )
}

/**
 * Search products using Fuse.js
 */
export async function searchProducts(query: string, limit = 10): Promise<Product[]> {
  const products = await getAllProducts()

  if (!query.trim()) return products.slice(0, limit)

  const Fuse = require('fuse.js')
  const fuse = new Fuse(products, {
    keys: ['name', 'description', 'tags'],
    threshold: 0.3,
    includeScore: true,
  })

  const results: any[] = fuse.search(query)
  return results.slice(0, limit).map((result: any) => result.item)
}

/**
 * Search categories
 */
export async function searchCategories(query: string, limit = 10): Promise<Category[]> {
  const categories = await getAllCategories()

  if (!query.trim()) return categories.slice(0, limit)

  const Fuse = require('fuse.js')
  const fuse = new Fuse(categories, {
    keys: ['name', 'description'],
    threshold: 0.3,
    includeScore: true,
  })

  const results: any[] = fuse.search(query)
  return results.slice(0, limit).map((result: any) => result.item)
}

/**
 * Convert data to search results format
 */
export function toSearchResult(
  items: Array<{ id: string; name: string; description: string }>,
  limit = 10,
): SearchResult[] {
  return items.slice(0, limit).map((item, index) => ({
    id: item.id,
    title: item.name,
    excerpt: item.description,
    url: `/items/${item.id}`,
    score: index,
  }))
}

// Export mock data for direct access in components
export const products = mockProducts
export const categories = mockCategories