
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import {
  Search,
  Pencil,
  Trash2,
  Plus,
  RefreshCw,
  Package,
  ChevronLeft,
  ChevronRight
} from 'lucide-react'

import {
  getAdminProducts,
  getCategories,
  deleteAdminProduct
} from '../../services/api'

import DeleteProductModal from '../../components/admin/DeleteProductModal'

const ITEMS_PER_PAGE = 10

export default function ProductList() {
  const navigate = useNavigate()

  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])

  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')

  const [loading, setLoading] = useState(true)
  const [deleteLoading, setDeleteLoading] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [selectedProduct, setSelectedProduct] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)

  const token = localStorage.getItem('nattu-admin-token')

  // ---------------- LOAD DATA ----------------

  async function loadData() {
    if (!token) {
      navigate('/admin')
      return
    }

    setLoading(true)
    setError('')

    try {
      const [productData, categoryData] = await Promise.all([
        getAdminProducts(token),
        getCategories()
      ])

      setProducts(Array.isArray(productData) ? productData : [])
      setCategories(Array.isArray(categoryData) ? categoryData : [])
    } catch (err) {
      setError(err.message || 'Unable to load products.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  // ---------------- FILTER PRODUCTS ----------------

  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const matchesSearch = (product.name || '')
        .toLowerCase()
        .includes(search.toLowerCase())

      const matchesCategory =
        categoryFilter === 'all' ||
        String(product.category_id) === String(categoryFilter)

      return matchesSearch && matchesCategory
    })
  }, [products, search, categoryFilter])

  // ---------------- PAGINATION ----------------

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / ITEMS_PER_PAGE)
  )

  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE

  const currentProducts = filteredProducts.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  )

  useEffect(() => {
    setCurrentPage(1)
  }, [search, categoryFilter])

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages)
    }
  }, [currentPage, totalPages])

  const startItem =
    filteredProducts.length === 0 ? 0 : startIndex + 1

  const endItem = Math.min(
    startIndex + ITEMS_PER_PAGE,
    filteredProducts.length
  )

  // ---------------- CATEGORY NAME ----------------

  function getCategoryName(categoryId) {
    const category = categories.find(
      item => String(item.id) === String(categoryId)
    )

    return category?.name || 'Uncategorized'
  }

  // ---------------- DELETE PRODUCT ----------------

  async function handleDelete() {
    if (!selectedProduct) return

    if (!token) {
      navigate('/admin')
      return
    }

    setDeleteLoading(true)
    setError('')
    setSuccess('')

    try {
      await deleteAdminProduct(selectedProduct.id, token)

      setProducts(prev =>
        prev.filter(product => product.id !== selectedProduct.id)
      )

      setSuccess('Product deleted successfully!')
      setSelectedProduct(null)
       setTimeout(() => {
    setSuccess('')
  }, 3000)

    } catch (err) {
      setError(err.message || 'Unable to delete product.')
    } finally {
      setDeleteLoading(false)
    }
  }

  // ---------------- PAGE NAVIGATION ----------------

  function goToPage(page) {
    if (page < 1 || page > totalPages) return

    setCurrentPage(page)

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }

  // ---------------- RETURN ----------------

  return (
    <div className="mt-4 text-xs">

      {/* PAGE HEADING */}

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

        <div>
          <h2 className="text-xs font-bold text-[#3E3025]">
            Product Management
          </h2>

          <p className="mt-1 text-xs text-[#8B7866]">
            Manage all your store products.
          </p>
        </div>

        {/* ADD CATEGORY AND ADD PRODUCT */}

        <div className="flex flex-wrap items-center gap-2">

          <button
            type="button"
          onClick={() => navigate('/admin/dashboard/add-category')}
            className="flex items-center justify-center gap-2 rounded-lg border border-[#765238] bg-white px-4 py-2 text-xs font-semibold text-[#765238] transition hover:bg-[#FAF7F2]"
          >
            <Plus size={16} />
            Add Category
          </button>

          <button
            type="button"
            onClick={() => navigate('/admin/dashboard/add-product')}
            className="flex items-center justify-center gap-2 rounded-lg bg-[#765238] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#5E402B]"
          >
            <Plus size={16} />
            Add Product
          </button>

        </div>

      </div>

      {/* MESSAGES */}

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 rounded-lg border border-green-200 bg-green-50 p-3 text-xs text-green-700">
          {success}
        </div>
      )}

      {/* SEARCH AND FILTER */}

      <div className="mb-4 flex flex-col gap-3 rounded-xl border border-[#EDE3D7] bg-white p-3 shadow-sm sm:flex-row">

        <div className="relative flex-1">

          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9B8A79]"
          />

          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full rounded-lg border border-[#E8DED2] py-2 pl-9 pr-3 text-xs outline-none focus:border-[#98704D]"
          />

        </div>

        <select
          value={categoryFilter}
          onChange={e => setCategoryFilter(e.target.value)}
          className="rounded-lg border border-[#E8DED2] bg-white px-3 py-2 text-xs outline-none focus:border-[#98704D]"
        >
          <option value="all">
            All Categories
          </option>

          {categories.map(category => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={loadData}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-lg border border-[#DCCBB9] px-3 py-2 text-xs font-semibold text-[#574333] hover:bg-[#FAF7F2] disabled:opacity-60"
        >
          <RefreshCw
            size={14}
            className={loading ? 'animate-spin' : ''}
          />
          Refresh
        </button>

      </div>

      {/* PRODUCT COUNT */}

      <div className="mb-3 flex items-center gap-2 text-xs text-[#8B7866]">
        <Package size={15} />
        {filteredProducts.length} products found
      </div>

      {/* PRODUCT TABLE */}

      <div className="overflow-hidden rounded-2xl border border-[#EDE3D7] bg-white shadow-sm">

        {loading ? (

          <div className="p-8 text-center text-xs text-[#8B7866]">
            Loading products...
          </div>

        ) : filteredProducts.length === 0 ? (

          <div className="p-8 text-center">

            <Package
              size={30}
              className="mx-auto mb-3 text-[#C5B39F]"
            />

            <p className="text-xs font-semibold text-[#574333]">
              No products found
            </p>

            <p className="mt-1 text-xs text-[#9B8A79]">
              Try another search or add a new product.
            </p>

          </div>

        ) : (

          <>

            <div className="overflow-x-auto">

              <table className="w-full min-w-[750px] text-left text-xs">

                <thead className="bg-[#FAF7F2] text-xs uppercase text-[#8B7866]">
                  <tr>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">Stock</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-center">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#F0E8DF]">

                  {currentProducts.map(product => (

                    <tr
                      key={product.id}
                      className="hover:bg-[#FFFCF8]"
                    >

                      {/* PRODUCT */}

                      <td className="px-4 py-3">

                        <div className="flex items-center gap-3">

                          {product.image_url ? (

                            <img
                              src={product.image_url}
                              alt={product.name}
                              className="h-10 w-10 rounded-lg border border-[#EDE3D7] object-cover"
                            />

                          ) : (

                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#FAF7F2]">
                              <Package
                                size={18}
                                className="text-[#B39A81]"
                              />
                            </div>

                          )}

                          <div>
                            <p className="text-xs font-semibold text-[#3E3025]">
                              {product.name}
                            </p>

                            <p className="text-xs text-[#9B8A79]">
                              {product.weight}
                            </p>
                          </div>

                        </div>

                      </td>

                      {/* CATEGORY */}

                      <td className="px-4 py-3 text-xs text-[#715D4B]">
                        {getCategoryName(product.category_id)}
                      </td>

                      {/* PRICE */}

                      <td className="px-4 py-3">
                        <p className="text-xs font-semibold text-[#3E3025]">
                          ₹{Number(product.price).toFixed(2)}
                        </p>

                        {product.mrp && (
                          <p className="text-xs text-[#9B8A79] line-through">
                            ₹{Number(product.mrp).toFixed(2)}
                          </p>
                        )}
                      </td>

                      {/* STOCK */}

                      <td className="px-4 py-3 text-xs text-[#715D4B]">
                        {product.stock_quantity}
                      </td>

                      {/* STATUS */}

                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            product.is_active
                              ? 'bg-green-50 text-green-700'
                              : 'bg-red-50 text-red-700'
                          }`}
                        >
                          {product.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>

                      {/* ACTIONS */}

                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-2">

                          <button
                            type="button"
                            onClick={() =>
                              navigate(
                                `/admin/dashboard/edit-product/${product.id}`
                              )
                            }
                            title="Edit product"
                            className="rounded-lg border border-[#E8DED2] p-1.5 text-[#765238] hover:bg-[#FAF7F2]"
                          >
                            <Pencil size={15} />
                          </button>

                          <button
                            type="button"
                            onClick={() => setSelectedProduct(product)}
                            title="Delete product"
                            className="rounded-lg border border-red-100 p-1.5 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 size={15} />
                          </button>

                        </div>
                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

            {/* PAGINATION */}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EDE3D7] px-5 py-4">

              <p className="text-xs text-[#8B7866]">
                Showing {startItem}–{endItem} of {filteredProducts.length} products
              </p>

              <div className="flex items-center gap-2">

                <button
                  type="button"
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="flex items-center gap-1 rounded-lg border border-[#EDE3D7] px-3 py-2 text-xs font-medium text-[#6B4B32] transition hover:bg-[#F5E8D8] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={15} />
                  Previous
                </button>

                <span className="min-w-16 text-center text-xs font-semibold text-[#6B4B32]">
                  {currentPage} / {totalPages}
                </span>

                <button
                  type="button"
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="flex items-center gap-1 rounded-lg border border-[#EDE3D7] px-3 py-2 text-xs font-medium text-[#6B4B32] transition hover:bg-[#F5E8D8] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={15} />
                </button>

              </div>

            </div>

          </>

        )}

      </div>

      {/* DELETE CONFIRMATION */}

      <DeleteProductModal
        isOpen={Boolean(selectedProduct)}
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onConfirm={handleDelete}
        loading={deleteLoading}
      />

    </div>
  )
}
