
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal } from 'lucide-react'

import { getProducts, getCategories } from '../services/api'

import {
  fallbackProducts,
  categories as fallbackCategories
} from '../data/fallback'

import ProductCard from '../components/common/ProductCard'

export default function Shop() {
  const [products, setProducts] = useState(fallbackProducts)
  const [categories, setCategories] = useState(fallbackCategories)

  const [searchParams] = useSearchParams()
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('featured')

  // Fetch products and categories
  useEffect(() => {
    getProducts()
      .then(setProducts)
      .catch((error) =>
        console.error('Products loading error:', error)
      )

    getCategories()
      .then(setCategories)
      .catch((error) =>
        console.error('Categories loading error:', error)
      )
  }, [])

  const category = searchParams.get('category')

  // Category ID to slug mapping
  const categoryById = useMemo(() => {
    const map = {}

    categories.forEach((cat) => {
      map[String(cat.id)] = cat.slug
    })

    return map
  }, [categories])

  // Convert names into URL-friendly slugs
  const makeSlug = (value) => {
    return String(value || '')
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-')
  }

  // Filter and sort products
  const filtered = useMemo(() => {
    let rows = products.filter((product) => {
      const productName = String(product.name || '').toLowerCase()

      const matchesSearch =
        !search || productName.includes(search.toLowerCase())

      const categoryId =
        product.category_id || product.category?.id

      const productCategory =
        categoryById[String(categoryId)] ||
        product.category?.slug ||
        product.category_slug ||
        product.category?.name ||
        product.category_name ||
        (typeof product.category === 'string'
          ? product.category
          : '')

      const productCategorySlug = makeSlug(productCategory)

      const matchesCategory =
        !category ||
        productCategorySlug === makeSlug(category)

      return matchesSearch && matchesCategory
    })

    if (sort === 'low') {
      rows = [...rows].sort(
        (a, b) => Number(a.price || 0) - Number(b.price || 0)
      )
    }

    if (sort === 'high') {
      rows = [...rows].sort(
        (a, b) => Number(b.price || 0) - Number(a.price || 0)
      )
    }

    return rows
  }, [products, search, sort, category, categoryById])

  return (
    <section className="container-shell py-8 sm:py-10">

      {/* Search - Heading - Sort */}
      <div className="
        grid
        grid-cols-1
        md:grid-cols-[1fr_1.5fr_1fr]
        items-center
        gap-5
        mb-9
      ">

        {/* Search Bar - Left */}
        <div className="relative w-full md:max-w-[280px]">

          <Search
            size={16}
            strokeWidth={1.8}
            className="
              absolute
              left-4
              top-1/2
              -translate-y-1/2
              text-stone-400
              pointer-events-none
              z-10
            "
          />

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search masalas, podis..."
            aria-label="Search products"
            className="
              field
              !w-full
              !h-11
              !pl-12
              !pr-4
              !py-2.5
              !rounded-full
              text-sm
              placeholder:text-stone-400
              focus:outline-none
              focus:ring-2
              focus:ring-[#B78A5A]/30
              focus:border-[#B78A5A]
            "
          />

        </div>

        {/* Page Heading - Center */}
        <div className="text-center order-first md:order-none">

          <p className="eyebrow">
            The Nattu Masala collection
          </p>

          <h1 className="
            font-serif
            text-3xl
            sm:text-4xl
            text-cocoa
            mt-2
          ">
            Shop all products
          </h1>

          <p className="text-xs text-stone-500 mt-2">
            Find the flavours that belong in your kitchen.
          </p>

        </div>

        {/* Sort - Right */}
        <div className="
          flex
          items-center
          gap-2
          text-[11px]
          text-stone-500
          md:justify-end
        ">

          <SlidersHorizontal size={14} />

          <span>Sort by</span>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="
              field
              !w-auto
              !min-w-[145px]
              !h-11
              !rounded-full
              !px-3
              text-xs
            "
          >
            <option value="featured">Featured</option>
            <option value="low">Price: low to high</option>
            <option value="high">Price: high to low</option>
          </select>

        </div>

      </div>

      {/* Product Count */}
      <div className="mb-4">
        <p className="text-[11px] text-stone-500">
          {filtered.length} products found
        </p>
      </div>

      {/* Product List */}
      {filtered.length > 0 ? (
        <div className="
          grid
          grid-cols-2
          sm:grid-cols-2
          md:grid-cols-3
          lg:grid-cols-4
          gap-x-3
          sm:gap-x-4
          gap-y-6
          sm:gap-y-8
        ">

          {filtered.map((product) => (
            <div
              key={product.id}
              className="
                min-w-0
                transform-gpu
                transition-all
                duration-300
                ease-out
                hover:-translate-y-1
                active:scale-[0.98]
              "
            >
              <ProductCard product={product} />
            </div>
          ))}

        </div>
      ) : (
        <p className="text-center py-20 text-xs text-stone-500">
          No products found. Try another search.
        </p>
      )}

    </section>
  )
}
