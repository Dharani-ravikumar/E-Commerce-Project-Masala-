
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import {
  Plus,
  Search,
  Pencil,
  Trash2,
  TicketPercent,
  RefreshCw,
  ChevronLeft,
  ChevronRight
} from 'lucide-react'

import {
  getAdminCoupons,
  deleteAdminCoupon
} from '../../services/api'

const ITEMS_PER_PAGE = 10

export default function CouponList() {
  const navigate = useNavigate()

  const [coupons, setCoupons] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deletingId, setDeletingId] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)

  const token = localStorage.getItem('nattu-admin-token')

  // Fetch coupons
  const fetchCoupons = async () => {
    try {
      setLoading(true)
      setError('')

      const data = await getAdminCoupons(token)
      setCoupons(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err.message || 'Failed to load coupons')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCoupons()
  }, [])

  // Delete coupon
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this coupon?'
    )

    if (!confirmed) return

    try {
      setDeletingId(id)

      await deleteAdminCoupon(id, token)

      setCoupons(prev =>
        prev.filter(coupon => coupon.id !== id)
      )
    } catch (err) {
      alert(err.message || 'Failed to delete coupon')
    } finally {
      setDeletingId(null)
    }
  }

  // Search coupons
  const filteredCoupons = useMemo(() => {
    return coupons.filter(coupon =>
      (coupon.code || '')
        .toLowerCase()
        .includes(search.toLowerCase())
    )
  }, [coupons, search])

  // Pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredCoupons.length / ITEMS_PER_PAGE)
  )

  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE

  const currentCoupons = filteredCoupons.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  )

  const startItem = filteredCoupons.length === 0
    ? 0
    : startIndex + 1

  const endItem = Math.min(
    startIndex + ITEMS_PER_PAGE,
    filteredCoupons.length
  )

  useEffect(() => {
    setCurrentPage(1)
  }, [search])

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages)
    }
  }, [currentPage, totalPages])

  function goToPage(page) {
    if (page < 1 || page > totalPages) return
    setCurrentPage(page)
  }

  // Format date
  const formatDate = (date) => {
    if (!date) return '-'

    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  }

  return (
    <div className="space-y-4 text-xs">

      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

        <div>
          <h2 className="text-xs font-semibold text-gray-900">
            Coupon Management
          </h2>

          <p className="mt-1 text-xs text-gray-500">
            Manage your store discount coupons
          </p>
        </div>

        <button
          onClick={() => navigate('/admin/dashboard/add-coupon')}
          className="flex items-center justify-center gap-2 rounded-lg bg-[#6B4B32] px-3 py-2 text-xs font-medium text-white hover:bg-[#543A27]"
        >
          <Plus size={14} />
          Add Coupon
        </button>

      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">

        <div className="rounded-lg border border-gray-200 bg-white p-3">
          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-500">Total Coupons</p>
            <TicketPercent size={16} className="text-[#6B4B32]" />
          </div>

          <h3 className="mt-2 text-xs font-semibold text-gray-900">
            {coupons.length}
          </h3>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-3">
          <p className="text-xs text-gray-500">Active Coupons</p>

          <h3 className="mt-2 text-xs font-semibold text-green-600">
            {coupons.filter(c => c.is_active).length}
          </h3>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-3">
          <p className="text-xs text-gray-500">Inactive Coupons</p>

          <h3 className="mt-2 text-xs font-semibold text-red-600">
            {coupons.filter(c => !c.is_active).length}
          </h3>
        </div>

      </div>

      {/* Search and Refresh */}
      <div className="rounded-lg border border-gray-200 bg-white p-3">

        <div className="flex flex-col gap-2 sm:flex-row">

          <div className="relative flex-1">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              placeholder="Search coupon code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-gray-300 py-2 pl-8 pr-3 text-xs outline-none focus:border-[#98704D] focus:ring-1 focus:ring-[#98704D]"
            />
          </div>

          <button
            onClick={fetchCoupons}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-lg border border-[#DCCBB9] px-3 py-2 text-xs font-semibold text-[#574333] hover:bg-[#FAF7F2] disabled:opacity-60"
          >
            <RefreshCw
              size={13}
              className={loading ? 'animate-spin' : ''}
            />
            Refresh
          </button>

        </div>

      </div>

      {/* Coupon Table */}
      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">

        <div className="border-b border-gray-200 px-3 py-3">
          <h3 className="text-xs font-semibold text-gray-900">
            All Coupons
          </h3>
        </div>

        {loading ? (

          <div className="p-8 text-center text-xs text-gray-500">
            Loading coupons...
          </div>

        ) : error ? (

          <div className="p-8 text-center">
            <p className="text-xs text-red-600">{error}</p>

            <button
              onClick={fetchCoupons}
              className="mt-2 text-xs font-medium text-[#6B4B32] hover:text-[#543A27]"
            >
              Try Again
            </button>
          </div>

        ) : filteredCoupons.length === 0 ? (

          <div className="p-8 text-center text-xs text-gray-500">
            No coupons found.
          </div>

        ) : (

          <>

            <div className="overflow-x-auto">

              <table className="w-full min-w-[750px] text-left text-xs">

                <thead className="bg-[#FAF7F2] text-gray-500">
                  <tr>
                    <th className="px-4 py-3 font-medium">Coupon</th>
                    <th className="px-4 py-3 font-medium">Discount</th>
                    <th className="px-4 py-3 font-medium">Min. Order</th>
                    {/* <th className="px-4 py-3 font-medium">Usage</th> */}
                    <th className="px-4 py-3 font-medium">Expiry</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 text-center font-medium">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">

                  {currentCoupons.map(coupon => (

                    <tr key={coupon.id} className="hover:bg-[#FFFCF8]">

                      <td className="px-4 py-3">
                        <span className="font-semibold text-gray-900">
                          {coupon.code}
                        </span>
                      </td>

                      <td className="px-4 py-3 text-gray-700">
                        {coupon.discount_type === 'percentage'
                          ? `${coupon.discount_value}%`
                          : `₹${coupon.discount_value}`}
                      </td>

                      <td className="px-4 py-3 text-gray-700">
                        ₹{coupon.min_order_amount}
                      </td>

                      {/* <td className="px-4 py-3 text-gray-700">
                        {coupon.used_count} / {coupon.usage_limit ?? '∞'}
                      </td> */}

                      <td className="px-4 py-3 text-gray-700">
                        {formatDate(coupon.expires_at)}
                      </td>

                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2 py-1 text-xs font-medium ${
                            coupon.is_active
                              ? 'bg-green-100 text-green-700'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {coupon.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-2">

                          <button
                            onClick={() =>
                              navigate(
                                `/admin/dashboard/add-coupon?edit=${coupon.id}`
                              )
                            }
                            title="Edit coupon"
                            className="rounded p-1.5 text-blue-600 hover:bg-blue-50"
                          >
                            <Pencil size={14} />
                          </button>

                          <button
                            onClick={() => handleDelete(coupon.id)}
                            disabled={deletingId === coupon.id}
                            title="Delete coupon"
                            className="rounded p-1.5 text-red-600 hover:bg-red-50 disabled:opacity-50"
                          >
                            <Trash2 size={14} />
                          </button>

                        </div>
                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

            {/* Pagination */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 px-4 py-4">

              <p className="text-xs text-gray-500">
                Showing {startItem}–{endItem} of {filteredCoupons.length} coupons
              </p>

              <div className="flex items-center gap-2">

                <button
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="flex items-center gap-1 rounded-lg border border-[#DCCBB9] px-3 py-2 text-xs font-medium text-[#6B4B32] transition hover:bg-[#F5E8D8] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={14} />
                  Previous
                </button>

                <span className="min-w-16 text-center text-xs font-semibold text-[#6B4B32]">
                  {currentPage} / {totalPages}
                </span>

                <button
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="flex items-center gap-1 rounded-lg border border-[#DCCBB9] px-3 py-2 text-xs font-medium text-[#6B4B32] transition hover:bg-[#F5E8D8] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={14} />
                </button>

              </div>

            </div>

          </>

        )}

      </div>

    </div>
  )
}
