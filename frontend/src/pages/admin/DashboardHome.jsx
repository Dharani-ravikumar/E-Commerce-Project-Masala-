
import { useEffect, useState } from 'react'
import {
  ShoppingBag,
  Package,
  Clock,
  IndianRupee,
  RefreshCw,
  ChevronLeft,
  ChevronRight
} from 'lucide-react'

import { getAdminOrders, getProducts } from '../../services/api'
import StatCard from '../../components/admin/StatCard'

export default function DashboardHome() {
  const [orders, setOrders] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  const ORDERS_PER_PAGE = 10

  const loadDashboard = async (showLoading = true) => {
    const token = localStorage.getItem('nattu-admin-token')

    if (!token) {
      setError('Admin login required.')
      setLoading(false)
      return
    }

    if (showLoading) {
      setLoading(true)
    }

    setError('')

    try {
      const [orderData, productData] = await Promise.all([
        getAdminOrders(token),
        getProducts()
      ])

      setOrders(orderData)
      setProducts(productData)
    } catch (err) {
      setError(err.message || 'Unable to load dashboard data.')
    } finally {
      if (showLoading) {
        setLoading(false)
      }
    }
  }

  // Initial load and automatic update every 30 seconds.
  useEffect(() => {
    loadDashboard()

    const interval = setInterval(() => {
      loadDashboard(false)
    }, 3000)

    return () => clearInterval(interval)
  }, [])

  const pendingOrders = orders.filter(order =>
    ['placed', 'under_review'].includes(order.status)
  ).length

  const revenue = orders
    .filter(order => order.status !== 'cancelled')
    .reduce((total, order) => total + Number(order.total_amount || 0), 0)

  const recentOrders = [...orders]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))

  // Pagination calculations
  const totalPages = Math.ceil(
    recentOrders.length / ORDERS_PER_PAGE
  )

  const startIndex = (currentPage - 1) * ORDERS_PER_PAGE

  const paginatedOrders = recentOrders.slice(
    startIndex,
    startIndex + ORDERS_PER_PAGE
  )

  const formatPrice = amount =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount)

  const formatDate = date =>
    new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })

  const statusStyle = {
    placed: 'bg-blue-100 text-blue-700',
    under_review: 'bg-yellow-100 text-yellow-700',
    confirmed: 'bg-purple-100 text-purple-700',
    shipped: 'bg-indigo-100 text-indigo-700',
    delivered: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-700'
  }

  if (loading) {
    return (
      <div className="flex min-h-60 items-center justify-center">
        <div className="text-center">
          <RefreshCw className="mx-auto animate-spin text-[#A47745]" size={30} />
          <p className="mt-3 text-xs text-[#8B7866]">
            Loading dashboard...
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-7 text-xs">

      {error && (
        <div className="rounded-xl bg-red-50 p-4 text-xs text-red-600">
          {error}
          <button
            onClick={() => loadDashboard()}
            className="ml-3 text-xs font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {!error && (
        <>
          {/* Statistics */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

            <StatCard
              title="Total Orders"
              value={orders.length}
              icon={ShoppingBag}
              description="All orders received"
            />

            <StatCard
              title="Total Products"
              value={products.length}
              icon={Package}
              description="Active products in store"
              iconBg="bg-blue-50"
              iconColor="text-blue-600"
            />

            <StatCard
              title="Pending Orders"
              value={pendingOrders}
              icon={Clock}
              description="Placed and under review"
              iconBg="bg-yellow-50"
              iconColor="text-yellow-600"
            />

            <StatCard
              title="Total Revenue"
              value={formatPrice(revenue)}
              icon={IndianRupee}
              description="Excluding cancelled orders"
              iconBg="bg-green-50"
              iconColor="text-green-600"
            />

          </div>

          {/* Recent Orders */}
          <div className="overflow-hidden rounded-2xl border border-[#EDE3D7] bg-white shadow-sm">

            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EDE3D7] p-5">
              <div>
                <h2 className="text-xs font-bold text-[#3E3025]">
                  Recent Orders
                </h2>
                <p className="mt-1 text-xs text-[#8B7866]">
                  Latest customer orders
                </p>
                {/* <p className="mt-1 text-[10px] text-green-700">
                  Automatically updates every 30 seconds
                </p> */}
              </div>

              <button
                onClick={() => loadDashboard()}
                className="flex items-center gap-2 rounded-lg bg-[#F5E8D8] px-4 py-2 text-xs font-semibold text-[#6B4B32] hover:bg-[#EBD7BE]"
              >
                <RefreshCw size={16} />
                Refresh
              </button>
            </div>

            {recentOrders.length === 0 ? (
              <div className="p-10 text-center text-xs text-[#8B7866]">
                No orders received yet.
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[650px] text-left text-xs">
                    <thead className="bg-[#FAF7F2] text-xs uppercase text-[#8B7866]">
                      <tr>
                        <th className="px-5 py-4">Customer</th>
                        <th className="px-5 py-4">Order ID</th>
                        <th className="px-5 py-4">Date</th>
                        <th className="px-5 py-4">Amount</th>
                        <th className="px-5 py-4">Status</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-[#F0E8DF]">
                      {paginatedOrders.map(order => (
                        <tr key={order.id} className="hover:bg-[#FAF7F2]">
                          <td className="px-5 py-4">
                            <p className="text-xs font-semibold text-[#3E3025]">
                              {order.customer_name}
                            </p>
                            <p className="text-xs text-[#8B7866]">
                              {order.phone}
                            </p>
                          </td>

                          <td className="px-5 py-4 text-xs text-[#6B5A49]">
                            #{order.id.slice(0, 8)}
                          </td>

                          <td className="px-5 py-4 text-xs text-[#6B5A49]">
                            {formatDate(order.created_at)}
                          </td>

                          <td className="px-5 py-4 text-xs font-semibold text-[#3E3025]">
                            {formatPrice(order.total_amount)}
                          </td>

                          <td className="px-5 py-4">
                            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              statusStyle[order.status] || 'bg-gray-100 text-gray-700'
                            }`}>
                              {order.status.replace('_', ' ')}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EDE3D7] px-5 py-4">

                  <p className="text-xs text-[#8B7866]">
                    Showing {startIndex + 1}–{Math.min(
                      startIndex + ORDERS_PER_PAGE,
                      recentOrders.length
                    )} of {recentOrders.length} orders
                  </p>

                  <div className="flex items-center gap-2">

                    <button
                      onClick={() => setCurrentPage(page => Math.max(1, page - 1))}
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
                      onClick={() => setCurrentPage(page =>
                        Math.min(totalPages, page + 1)
                      )}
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
        </>
      )}
    </div>
  )
}
