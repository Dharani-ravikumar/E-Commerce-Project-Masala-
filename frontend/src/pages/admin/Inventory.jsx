
import { useEffect, useMemo, useState } from 'react'

import {
  Search,
  Boxes,
  Package,
  AlertTriangle,
  XCircle,
  Plus,
  Minus,
  RefreshCw,
  ChevronLeft,
  ChevronRight
} from 'lucide-react'

import {
  getAdminInventory,
  addStockMovement,
  updateMinimumStock
} from '../../services/api'

const ITEMS_PER_PAGE = 10

export default function Inventory() {
  const [products, setProducts] = useState([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [currentPage, setCurrentPage] = useState(1)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [selectedProduct, setSelectedProduct] = useState(null)
  const [action, setAction] = useState('purchase')
  const [quantity, setQuantity] = useState('')
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)

  const [minimumProduct, setMinimumProduct] = useState(null)
  const [minimumStock, setMinimumStock] = useState('')

  const token = localStorage.getItem('nattu-admin-token')

  // ---------------- LOAD INVENTORY ----------------

  async function loadInventory() {
    try {
      setLoading(true)
      setError('')

      const data = await getAdminInventory(token)

      setProducts(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err.message || 'Unable to load inventory')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadInventory()
  }, [])

  // ---------------- STATISTICS ----------------

  const stats = useMemo(() => ({
    total: products.length,
    inStock: products.filter(
      p => p.stock_status === 'In Stock'
    ).length,
    lowStock: products.filter(
      p => p.stock_status === 'Low Stock'
    ).length,
    outOfStock: products.filter(
      p => p.stock_status === 'Out of Stock'
    ).length
  }), [products])

  // ---------------- FILTER PRODUCTS ----------------

  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const matchesSearch = (product.name || '')
        .toLowerCase()
        .includes(search.toLowerCase())

      const matchesFilter =
        filter === 'All' ||
        product.stock_status === filter

      return matchesSearch && matchesFilter
    })
  }, [products, search, filter])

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
  }, [search, filter])

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages)
    }
  }, [currentPage, totalPages])

  const startItem = filteredProducts.length === 0
    ? 0
    : startIndex + 1

  const endItem = Math.min(
    startIndex + ITEMS_PER_PAGE,
    filteredProducts.length
  )

  function goToPage(page) {
    if (page < 1 || page > totalPages) return

    setCurrentPage(page)

    // Keep the current page position unchanged.
  }

  // ---------------- STOCK STATUS ----------------

  function statusStyle(status) {
    if (status === 'In Stock') {
      return 'bg-green-100 text-green-700'
    }

    if (status === 'Low Stock') {
      return 'bg-yellow-100 text-yellow-700'
    }

    return 'bg-red-100 text-red-700'
  }

  // ---------------- STOCK MODAL ----------------

  function openStockModal(product, type) {
    setSelectedProduct(product)
    setAction(type)
    setQuantity('')
    setNote('')
    setError('')
    setSuccess('')
  }

  async function handleStockUpdate(e) {
    e.preventDefault()

    const amount = Number(quantity)

    if (!Number.isInteger(amount) || amount <= 0) {
      setError('Enter a valid whole number greater than zero')
      return
    }

    if (
      action === 'sale' &&
      amount > Number(selectedProduct.stock_quantity)
    ) {
      setError('Quantity cannot exceed available stock')
      return
    }

    try {
      setSaving(true)
      setError('')

      await addStockMovement(
        selectedProduct.id,
        {
          movement_type: action,
          quantity: amount,
          note
        },
        token
      )

      setSelectedProduct(null)
      setSuccess('Stock updated successfully')

      await loadInventory()
    } catch (err) {
      setError(err.message || 'Stock update failed')
    } finally {
      setSaving(false)
    }
  }

  // ---------------- MINIMUM STOCK ----------------

  function openMinimumModal(product) {
    setMinimumProduct(product)
    setMinimumStock(String(product.min_stock_level ?? 5))
    setError('')
    setSuccess('')
  }

  async function handleMinimumUpdate(e) {
    e.preventDefault()

    const amount = Number(minimumStock)

    if (
      minimumStock === '' ||
      !Number.isInteger(amount) ||
      amount < 0
    ) {
      setError('Enter a valid minimum stock level')
      return
    }

    try {
      setSaving(true)
      setError('')

      await updateMinimumStock(
        minimumProduct.id,
        amount,
        token
      )

      setMinimumProduct(null)
      setSuccess('Minimum stock updated successfully')

      await loadInventory()
    } catch (err) {
      setError(err.message || 'Unable to update minimum stock')
    } finally {
      setSaving(false)
    }
  }

  function clearMessages() {
    setError('')
    setSuccess('')
  }

  // ---------------- RETURN ----------------

  return (
    <div className="mt-4 w-full min-w-0 text-xs">

      {/* Messages */}

      {error && (
        <div className="mb-4 flex items-center justify-between gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          <span>{error}</span>

          <button
            onClick={() => setError('')}
            aria-label="Close error"
          >
            <XCircle size={15} />
          </button>
        </div>
      )}

      {success && (
        <div className="mb-4 flex items-center justify-between gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-xs text-green-700">
          <span>{success}</span>

          <button
            onClick={() => setSuccess('')}
            aria-label="Close success message"
          >
            <XCircle size={15} />
          </button>
        </div>
      )}

      {/* Statistics */}

      <div className="mb-4 grid grid-cols-2 gap-3 xl:grid-cols-4">

        <StatCard
          title="Total Products"
          value={stats.total}
          icon={Boxes}
          color="bg-blue-100 text-blue-700"
        />

        <StatCard
          title="In Stock"
          value={stats.inStock}
          icon={Package}
          color="bg-green-100 text-green-700"
        />

        <StatCard
          title="Low Stock"
          value={stats.lowStock}
          icon={AlertTriangle}
          color="bg-yellow-100 text-yellow-700"
        />

        <StatCard
          title="Out of Stock"
          value={stats.outOfStock}
          icon={XCircle}
          color="bg-red-100 text-red-700"
        />

      </div>

      {/* Page Heading */}

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

        <div>
          <h2 className="text-xs font-bold text-[#3E3025]">
            Stock Inventory
          </h2>

          <p className="mt-1 text-xs text-[#8B7866]">
            Manage product quantities and stock levels.
          </p>
        </div>

        {/* <button
          onClick={loadInventory}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-lg border border-[#DCCBB9] px-3 py-2 text-xs font-semibold text-[#574333] hover:bg-[#FAF7F2] disabled:opacity-60"
        >
          <RefreshCw
            size={14}
            className={loading ? 'animate-spin' : ''}
          />

          Refresh
        </button> */}

      </div>

      {/* Search and Filter */}

      
      {/* Search and Filter */}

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
          value={filter}
          onChange={e => setFilter(e.target.value)}
          className="rounded-lg border border-[#E8DED2] bg-white px-3 py-2 text-xs outline-none focus:border-[#98704D]"
        >
          <option value="All">All Products</option>
          <option value="In Stock">In Stock</option>
          <option value="Low Stock">Low Stock</option>
          <option value="Out of Stock">Out of Stock</option>
        </select>

        <button
          onClick={loadInventory}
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


      {/* Product Count */}

      <div className="mb-3 flex items-center gap-2 text-xs text-[#8B7866]">
        <Package size={15} />

        {filteredProducts.length} products found
      </div>

      {/* Inventory Table and Pagination */}

      <div className="overflow-hidden rounded-2xl border border-[#EDE3D7] bg-white shadow-sm">

        {loading ? (

          <div className="p-8 text-center text-xs text-[#8B7866]">
            Loading inventory...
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
              Try another search or filter.
            </p>

          </div>

        ) : (

          <>

            {/* Table */}

            <div className="overflow-x-auto">

              <table className="w-full min-w-[750px] text-left text-xs">

                <thead className="bg-[#FAF7F2] text-xs uppercase text-[#8B7866]">

                  <tr>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Available Stock</th>
                    <th className="px-4 py-3">Minimum Stock</th>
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

                      {/* Product */}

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
                              {product.weight || ''}
                            </p>
                          </div>

                        </div>

                      </td>

                      {/* Available Stock */}

                      <td className="px-4 py-3 text-xs font-semibold text-[#3E3025]">
                        {product.stock_quantity}
                      </td>

                      {/* Minimum Stock */}

                      <td className="px-4 py-3 text-xs text-[#715D4B]">
                        {product.min_stock_level ?? 0}
                      </td>

                      {/* Status */}

                      <td className="px-4 py-3">

                        <span
                          className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyle(product.stock_status)}`}
                        >
                          {product.stock_status}
                        </span>

                      </td>

                      {/* Actions */}

                      <td className="px-4 py-3">

                        <div className="flex items-center justify-center gap-2">

                          <button
                            onClick={() => openStockModal(product, 'purchase')}
                            title="Add stock"
                            className="flex items-center gap-1 rounded-lg border border-green-100 px-2 py-1.5 text-xs font-semibold text-green-700 hover:bg-green-50"
                          >
                            <Plus size={13} />
                            Add
                          </button>

                          <button
                            onClick={() => openStockModal(product, 'sale')}
                            disabled={Number(product.stock_quantity) <= 0}
                            title="Reduce stock"
                            className="flex items-center gap-1 rounded-lg border border-red-100 px-2 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Minus size={13} />
                            Reduce
                          </button>

                          <button
                            onClick={() => openMinimumModal(product)}
                            title="Update minimum stock"
                            className="whitespace-nowrap rounded-lg border border-blue-100 px-2 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50"
                          >
                            Min Stock
                          </button>

                        </div>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

            {/* Pagination - Attached to table card */}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EDE3D7] px-5 py-4">

              <p className="text-xs text-[#8B7866]">
                Showing {startItem}–{endItem} of {filteredProducts.length} products
              </p>

              <div className="flex items-center gap-2">

                <button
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

      {/* Add / Reduce Stock Modal */}

      {selectedProduct && (

        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/50 p-3 sm:p-4">

          <div className="my-auto w-full max-w-sm rounded-xl bg-white p-4 shadow-xl sm:p-5">

            <div className="mb-4 flex items-center justify-between">

              <h3 className="text-sm font-bold text-[#3E3025]">
                {action === 'purchase' ? 'Add Stock' : 'Reduce Stock'}
              </h3>

              <button onClick={() => setSelectedProduct(null)}>
                <XCircle size={17} className="text-gray-400" />
              </button>

            </div>

            <div className="mb-4 space-y-2 text-xs text-gray-600">

              <p>
                Product: <strong>{selectedProduct.name}</strong>
              </p>

              <p>
                Current Stock: <strong>{selectedProduct.stock_quantity}</strong>
              </p>

            </div>

            {error && (
              <p className="mb-3 rounded-lg bg-red-50 p-2 text-xs text-red-700">
                {error}
              </p>
            )}

            <form onSubmit={handleStockUpdate} className="space-y-3">

              <div>

                <label className="mb-1 block text-xs font-semibold text-gray-700">
                  Quantity
                </label>

                <input
                  type="number"
                  min="1"
                  step="1"
                  required
                  value={quantity}
                  onChange={e => setQuantity(e.target.value)}
                  placeholder="Enter quantity"
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-xs outline-none focus:border-[#D8AD70]"
                />

              </div>

              <div>

                <label className="mb-1 block text-xs font-semibold text-gray-700">
                  Note (Optional)
                </label>

                <textarea
                  value={note}
                  onChange={e => setNote(e.target.value)}
                  placeholder="Enter a note..."
                  rows="3"
                  className="w-full resize-y rounded-lg border border-gray-200 px-3 py-2 text-xs outline-none focus:border-[#D8AD70]"
                />

              </div>

              <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row">

                <button
                  type="button"
                  onClick={() => setSelectedProduct(null)}
                  className="flex-1 rounded-lg border border-gray-200 py-2 text-xs font-semibold text-gray-600"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 rounded-lg bg-[#3E3025] py-2 text-xs font-semibold text-white hover:bg-[#594332] disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Update Stock'}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

      {/* Minimum Stock Modal */}

      {minimumProduct && (

        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/50 p-3 sm:p-4">

          <div className="my-auto w-full max-w-sm rounded-xl bg-white p-4 shadow-xl sm:p-5">

            <div className="mb-4 flex items-center justify-between">

              <h3 className="text-sm font-bold text-[#3E3025]">
                Minimum Stock Level
              </h3>

              <button onClick={() => setMinimumProduct(null)}>
                <XCircle size={17} className="text-gray-400" />
              </button>

            </div>

            <p className="mb-4 text-xs text-gray-600">
              Product: <strong>{minimumProduct.name}</strong>
            </p>

            {error && (
              <p className="mb-3 rounded-lg bg-red-50 p-2 text-xs text-red-700">
                {error}
              </p>
            )}

            <form onSubmit={handleMinimumUpdate} className="space-y-3">

              <div>

                <label className="mb-1 block text-xs font-semibold text-gray-700">
                  Minimum Quantity
                </label>

                <input
                  type="number"
                  min="0"
                  step="1"
                  required
                  value={minimumStock}
                  onChange={e => setMinimumStock(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-xs outline-none focus:border-[#D8AD70]"
                />

              </div>

              <div className="flex flex-col-reverse gap-2 sm:flex-row">

                <button
                  type="button"
                  onClick={() => setMinimumProduct(null)}
                  className="flex-1 rounded-lg border border-gray-200 py-2 text-xs font-semibold text-gray-600"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 rounded-lg bg-[#3E3025] py-2 text-xs font-semibold text-white disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save'}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  )
}

// ---------------- STAT CARD ----------------

function StatCard({ title, value, icon: Icon, color }) {
  return (
    <div className="min-w-0 rounded-xl border border-[#E8DED2] bg-white p-3 shadow-sm sm:p-4">

      <div className="flex items-center justify-between gap-2">

        <div className="min-w-0">

          <p className="text-xs font-medium text-gray-500">
            {title}
          </p>

          <h3 className="mt-2 text-lg font-bold text-[#3E3025] sm:text-xl">
            {value}
          </h3>

        </div>

        <div className={`shrink-0 rounded-lg p-2 sm:p-3 ${color}`}>
          <Icon size={17} />
        </div>

      </div>

    </div>
  )
}
