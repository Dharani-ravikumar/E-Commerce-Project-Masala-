
import { useEffect, useMemo, useState } from 'react'

import {
  Search,
  History,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Package,
  XCircle
} from 'lucide-react'

import {
  getAdminInventory,
  getStockMovements
} from '../../services/api'

const ITEMS_PER_PAGE = 10

export default function StockMovementHistory() {
  const [products, setProducts] = useState([])
  const [movements, setMovements] = useState([])

  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [currentPage, setCurrentPage] = useState(1)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const token = localStorage.getItem('nattu-admin-token')

  // ---------------- LOAD HISTORY ----------------

  async function loadHistory() {
    try {
      setLoading(true)
      setError('')

      const [inventoryData, movementData] = await Promise.all([
        getAdminInventory(token),
        getStockMovements(token)
      ])

      setProducts(Array.isArray(inventoryData) ? inventoryData : [])
      setMovements(Array.isArray(movementData) ? movementData : [])
    } catch (err) {
      setError(err.message || 'Unable to load stock movement history')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadHistory()
  }, [])

  // ---------------- PRODUCT MAP ----------------

  const productMap = useMemo(() => {
    return new Map(
      products.map(product => [
        String(product.id),
        product.name
      ])
    )
  }, [products])

  // ---------------- MOVEMENT LABEL ----------------

  function movementLabel(type) {
    const labels = {
      purchase: 'Add Stock',
      sale: 'Sale',
      return: 'Cancelled',
      cancelled: 'Cancelled',
      damage: 'Damaged',
      adjustment: 'Adjustment'
    }

    return labels[type] || type || '-'
  }

  // ---------------- MOVEMENT STYLE ----------------

  function movementStyle(type) {
    const styles = {
      purchase: 'bg-green-100 text-green-700',
      sale: 'bg-orange-100 text-orange-700',
      return: 'bg-red-100 text-red-700',
      cancelled: 'bg-red-100 text-red-700',
     // damage: 'bg-orange-100 text-orange-700',
      //adjustment: 'bg-purple-100 text-purple-700'
    }

    return styles[type] || 'bg-gray-100 text-gray-700'
  }

  // ---------------- CANCEL CHECK ----------------

  function isCancelled(type) {
    return type === 'return' || type === 'cancelled'
  }

  // ---------------- FORMAT DATE ----------------

  function formatDate(date) {
    if (!date) return '-'

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) return '-'

    return parsedDate.toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short'
    })
  }

  // ---------------- FILTER MOVEMENTS ----------------

  const filteredMovements = useMemo(() => {
    const searchValue = search.toLowerCase().trim()

    return movements.filter(movement => {
      const productName =
        productMap.get(String(movement.product_id)) || 'Product'

      const movementName = movementLabel(movement.movement_type)

      const matchesSearch =
        productName.toLowerCase().includes(searchValue) ||
        movementName.toLowerCase().includes(searchValue) ||
        String(movement.note || '').toLowerCase().includes(searchValue) ||
        String(movement.quantity ?? '').includes(searchValue)

      let matchesFilter = true

      if (filter === 'Sales') {
        matchesFilter = movement.movement_type === 'sale'
      } else if (filter === 'Add Stock') {
        matchesFilter = movement.movement_type === 'purchase'
      } else if (filter === 'Cancelled') {
        matchesFilter = isCancelled(movement.movement_type)
      }

      return matchesSearch && matchesFilter
    })
  }, [movements, productMap, search, filter])

  // ---------------- PAGINATION ----------------

  const totalPages = Math.max(
    1,
    Math.ceil(filteredMovements.length / ITEMS_PER_PAGE)
  )

  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE

  const currentMovements = filteredMovements.slice(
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

  const startItem = filteredMovements.length === 0
    ? 0
    : startIndex + 1

  const endItem = Math.min(
    startIndex + ITEMS_PER_PAGE,
    filteredMovements.length
  )

  function goToPage(page) {
    if (page < 1 || page > totalPages) return
    setCurrentPage(page)
  }

  // ---------------- RETURN ----------------

  return (
    <div className="mt-4 w-full min-w-0 text-xs">

      {/* ERROR MESSAGE */}

      {error && (
        <div className="mb-4 flex items-center justify-between gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          <span>{error}</span>

          <button
            type="button"
            onClick={() => setError('')}
            aria-label="Close error"
          >
            <XCircle size={15} />
          </button>
        </div>
      )}

      {/* PAGE HEADER */}

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

        <div className="flex items-center gap-2">
          <div className="rounded-lg bg-[#FAF7F2] p-2">
            <History size={17} className="text-[#A77A45]" />
          </div>

          <div>
            <h2 className="text-xs font-bold text-[#3E3025]">
              Stock Movement History
            </h2>

            <p className="mt-1 text-xs text-[#8B7866]">
              Track all product stock changes.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={loadHistory}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-lg border border-[#DCCBB9] px-3 py-2 text-xs font-semibold text-[#574333] hover:bg-[#FAF7F2] disabled:opacity-50"
        >
          <RefreshCw
            size={14}
            className={loading ? 'animate-spin' : ''}
          />
          Refresh
        </button>

      </div>

      {/* SEARCH AND FILTER - SAME AS INVENTORY */}

      <div className="mb-4 flex flex-col gap-3 rounded-xl border border-[#EDE3D7] bg-white p-3 shadow-sm sm:flex-row">

        {/* SEARCH */}

        <div className="relative flex-1">

          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9B8A79]"
          />

          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search product, movement, quantity or note..."
            className="w-full rounded-lg border border-[#E8DED2] py-2 pl-9 pr-3 text-xs outline-none focus:border-[#98704D]"
          />

        </div>

        {/* FILTER DROPDOWN */}

        <select
          value={filter}
          onChange={e => setFilter(e.target.value)}
          className="w-full rounded-lg border border-[#E8DED2] bg-white px-3 py-2 text-xs outline-none focus:border-[#98704D] sm:w-auto"
        >
          <option value="All">All Movements</option>
          <option value="Sales">Sales</option>
          <option value="Add Stock">Add Stock</option>
          <option value="Cancelled">Cancelled</option>
        </select>

      </div>

      {/* MOVEMENT COUNT */}

      <div className="mb-3 flex items-center gap-2 text-xs text-[#8B7866]">
        <Package size={15} />
        {filteredMovements.length} movements found
      </div>

      {/* MOVEMENT LIST */}

      <div className="overflow-hidden rounded-2xl border border-[#EDE3D7] bg-white shadow-sm">

        {loading ? (

          <div className="p-8 text-center text-xs text-[#8B7866]">
            Loading stock movement history...
          </div>

        ) : filteredMovements.length === 0 ? (

          <div className="p-8 text-center">

            <Package
              size={30}
              className="mx-auto mb-3 text-[#C5B39F]"
            />

            <p className="text-xs font-semibold text-[#574333]">
              No stock movements found
            </p>

            <p className="mt-1 text-xs text-[#9B8A79]">
              Try another search or filter.
            </p>

          </div>

        ) : (

          <>

            {/* TABLE */}

            <div className="overflow-x-auto">

             
<table className="w-full min-w-[850px] table-fixed text-left text-xs">
  <colgroup>
    <col className="w-[18%]" />
    <col className="w-[17%]" />
    <col className="w-[14%]" />
    <col className="w-[10%]" />
    <col className="w-[10%]" />
    <col className="w-[10%]" />
    <col className="w-[21%]" />
  </colgroup>

  <thead className="bg-[#FAF7F2] text-xs uppercase text-[#8B7866]">
    <tr>
      <th className="whitespace-nowrap px-4 py-3">Date</th>
      <th className="whitespace-nowrap px-4 py-3">Product</th>
      <th className="whitespace-nowrap px-4 py-3">Movement</th>
      <th className="whitespace-nowrap px-4 py-3">Quantity</th>
      <th className="whitespace-nowrap px-4 py-3">Before</th>
      <th className="whitespace-nowrap px-4 py-3">After</th>
      <th className="px-4 py-3">Note</th>
    </tr>
  </thead>

  <tbody className="divide-y divide-[#F0E8DF]">
    {currentMovements.map(movement => (
      <tr
        key={movement.id}
        className="hover:bg-[#FFFCF8]"
      >
        <td className="whitespace-nowrap px-4 py-4 text-[#8B7866]">
          {formatDate(movement.created_at)}
        </td>

        <td className="break-words px-4 py-4">
          <p className="font-semibold text-[#3E3025]">
            {productMap.get(String(movement.product_id)) || 'Product'}
          </p>
        </td>

        <td className="whitespace-nowrap px-4 py-4">
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${movementStyle(movement.movement_type)}`}
          >
            {movementLabel(movement.movement_type)}
          </span>
        </td>

        <td className="whitespace-nowrap px-4 py-4 font-semibold text-[#3E3025]">
          {movement.quantity}
        </td>

        <td className="whitespace-nowrap px-4 py-4 text-[#715D4B]">
          {movement.stock_before ?? '-'}
        </td>

        <td className="whitespace-nowrap px-4 py-4 font-semibold text-[#3E3025]">
          {movement.stock_after ?? '-'}
        </td>

        <td className="px-4 py-4 text-[#8B7866]">
          <span className="block break-words">
            {movement.note || '-'}
          </span>
        </td>
      </tr>
    ))}
  </tbody>
</table>


            </div>

            {/* PAGINATION */}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EDE3D7] px-5 py-4">

              <p className="text-xs text-[#8B7866]">
                Showing {startItem}–{endItem} of {filteredMovements.length} movements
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

    </div>
  )
}
