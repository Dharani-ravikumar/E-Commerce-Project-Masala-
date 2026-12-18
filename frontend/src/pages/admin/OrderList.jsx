
import { useEffect, useState, useCallback, useMemo } from 'react'

import {
  Search,
  RefreshCw,
  Eye,
  X,
  Package,
  ChevronLeft,
  ChevronRight,
  Check,
  AlertTriangle
} from 'lucide-react'

import {
  getAdminOrders,
  updateOrderStatus
} from '../../services/api'

// ---------------- FORMAT DATE (IST) ----------------
function formatDate(date) {
  if (!date) return '-'

  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) return '-'

  return parsedDate.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  })
}

const statuses = [
  'placed',
  'under_review',
  'confirmed',
  'shipped',
  'delivered',
  'cancelled'
]

const statusColors = {
  placed: 'bg-blue-100 text-blue-700',
  under_review: 'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-indigo-100 text-indigo-700',
  shipped: 'bg-purple-100 text-purple-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700'
}

const statusCards = [
  {
    label: 'Under Review',
    status: 'under_review',
    color: 'text-yellow-700',
    bg: 'bg-yellow-50',
    border: 'border-yellow-200'
  },
  {
    label: 'Confirmed',
    status: 'confirmed',
    color: 'text-indigo-700',
    bg: 'bg-indigo-50',
    border: 'border-indigo-200'
  },
  {
    label: 'Delivered',
    status: 'delivered',
    color: 'text-green-700',
    bg: 'bg-green-50',
    border: 'border-green-200'
  },
  {
    label: 'Cancelled',
    status: 'cancelled',
    color: 'text-red-700',
    bg: 'bg-red-50',
    border: 'border-red-200'
  }
]

export default function OrderList() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')

  const [selectedOrder, setSelectedOrder] = useState(null)
  const [updatingId, setUpdatingId] = useState(null)

  const [error, setError] = useState('')
  const [statusNotice, setStatusNotice] = useState(null)
  const [cancelConfirm, setCancelConfirm] = useState(null)

  const [currentPage, setCurrentPage] = useState(1)

  const ORDERS_PER_PAGE = 10

  // ---------------- LOAD ORDERS ----------------

  const loadOrders = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const token = localStorage.getItem('nattu-admin-token')

      if (!token) {
        throw new Error(
          'Admin token not found. Please login to access orders.'
        )
      }

      const data = await getAdminOrders(token)

      const orderList = Array.isArray(data) ? data : []

      // Show newest orders first.
      orderList.sort((a, b) => {
        const dateA = new Date(a.created_at || 0).getTime()
        const dateB = new Date(b.created_at || 0).getTime()
        return dateB - dateA
      })

      setOrders(orderList)
    } catch (err) {
      setError(err.message || 'Unable to load orders')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadOrders()
  }, [loadOrders])

  // ---------------- AUTO HIDE NOTIFICATION ----------------

  useEffect(() => {
    if (!statusNotice) return

    const timer = setTimeout(() => {
      setStatusNotice(null)
    }, 3000)

    return () => clearTimeout(timer)
  }, [statusNotice])

  // ---------------- STATUS COUNTS ----------------

  const statusCounts = useMemo(() => ({
    under_review: orders.filter(
      order => order.status === 'under_review'
    ).length,

    confirmed: orders.filter(
      order => order.status === 'confirmed'
    ).length,

    delivered: orders.filter(
      order => order.status === 'delivered'
    ).length,

    cancelled: orders.filter(
      order => order.status === 'cancelled'
    ).length
  }), [orders])

  // ---------------- UPDATE ORDER STATUS ----------------

  const handleStatusChange = async (orderId, newStatus) => {
    const currentOrder = orders.find(
      order => order.id === orderId
    )

    if (currentOrder?.status === 'cancelled') {
      setStatusNotice({
        orderId,
        type: 'error',
        message: 'A cancelled order cannot be reopened.'
      })
      return
    }

    if (newStatus === 'cancelled') {
      setCancelConfirm({
        orderId,
        previousStatus: currentOrder?.status
      })
      return
    }

    await saveOrderStatus(orderId, newStatus)
  }

  // ---------------- SAVE ORDER STATUS ----------------

  const saveOrderStatus = async (orderId, newStatus) => {
    try {
      setUpdatingId(orderId)
      setError('')
      setStatusNotice(null)

      const token = localStorage.getItem('nattu-admin-token')

      if (!token) {
        throw new Error('Admin token not found. Please login again.')
      }

      await updateOrderStatus(orderId, newStatus, token)

      setOrders(prev =>
        prev.map(order =>
          order.id === orderId
            ? { ...order, status: newStatus }
            : order
        )
      )

      setSelectedOrder(prev =>
        prev?.id === orderId
          ? { ...prev, status: newStatus }
          : prev
      )

      setStatusNotice({
        orderId,
        type: 'success',
        status: newStatus
      })

    } catch (err) {
      setError(err.message || 'Failed to update order status')
    } finally {
      setUpdatingId(null)
    }
  }

  // ---------------- CONFIRM CANCELLATION ----------------

  const confirmCancellation = async () => {
    if (!cancelConfirm) return

    const { orderId } = cancelConfirm

    const currentOrder = orders.find(
      order => order.id === orderId
    )

    if (!currentOrder || currentOrder.status === 'cancelled') {
      setCancelConfirm(null)
      return
    }

    setCancelConfirm(null)

    await saveOrderStatus(orderId, 'cancelled')
  }

  // ---------------- FILTER ORDERS ----------------

  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      const searchValue = search.toLowerCase().trim()

      const matchesSearch =
        order.customer_name?.toLowerCase().includes(searchValue) ||
        order.phone?.includes(searchValue) ||
        order.id?.toLowerCase().includes(searchValue)

      const matchesStatus =
        filterStatus === 'all' || order.status === filterStatus

      return matchesSearch && matchesStatus
    })
  }, [orders, search, filterStatus])

  // ---------------- PAGINATION ----------------

  const totalPages = Math.max(
    1,
    Math.ceil(filteredOrders.length / ORDERS_PER_PAGE)
  )

  const startIndex = (currentPage - 1) * ORDERS_PER_PAGE

  const paginatedOrders = filteredOrders.slice(
    startIndex,
    startIndex + ORDERS_PER_PAGE
  )

  const startItem =
    filteredOrders.length === 0 ? 0 : startIndex + 1

  const endItem = Math.min(
    startIndex + ORDERS_PER_PAGE,
    filteredOrders.length
  )

  useEffect(() => {
    setCurrentPage(1)
  }, [search, filterStatus])

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages)
    }
  }, [currentPage, totalPages])

  // ---------------- PAGE NAVIGATION ----------------

  const goToPage = page => {
    if (page < 1 || page > totalPages) return

    setCurrentPage(page)

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }

  // ---------------- FORMAT AMOUNTS ----------------

  const formatAmount = amount => {
    const value = Number(amount)

    return Number.isFinite(value)
      ? `₹${value.toFixed(2)}`
      : '-'
  }

  // ---------------- ORDER ITEM AMOUNTS ----------------

  const getItemQuantity = item => {
    const quantity = Number(item?.quantity ?? item?.qty ?? 1)

    return Number.isFinite(quantity) && quantity > 0
      ? quantity
      : 1
  }

  const getItemUnitPrice = item => {
    const candidates = [
      item?.unit_price,
      item?.price,
      item?.selling_price,
      item?.product_price
    ]

    for (const candidate of candidates) {
      if (candidate !== null && candidate !== undefined && candidate !== '') {
        const value = Number(candidate)
        if (Number.isFinite(value)) return value
      }
    }

    return null
  }

  const getItemLineTotal = item => {
    const totalCandidates = [
      item?.line_total,
      item?.total_price,
      item?.item_total,
      item?.subtotal,
      item?.amount
    ]

    for (const candidate of totalCandidates) {
      if (candidate !== null && candidate !== undefined && candidate !== '') {
        const value = Number(candidate)
        if (Number.isFinite(value)) return value
      }
    }

    const unitPrice = getItemUnitPrice(item)

    return unitPrice === null
      ? null
      : unitPrice * getItemQuantity(item)
  }

  const formatStatus = status =>
    status?.replace('_', ' ') || '-'

  // ---------------- RETURN ----------------

  return (
    <div className="space-y-4 text-xs">

      {/* Header */}

      <div>
        <h1 className="text-xs font-semibold text-[#4b3025]">
          Orders Management
        </h1>

        <p className="mt-1 text-xs text-gray-500">
          View and manage customer orders.
        </p>
      </div>

      {/* Error */}

      {error && (
        <div className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          <span>{error}</span>

          <button
            onClick={() => setError('')}
            aria-label="Close error"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Status Cards */}

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">

        {statusCards.map(card => (
          <button
            key={card.status}
            type="button"
            onClick={() =>
              setFilterStatus(
                filterStatus === card.status ? 'all' : card.status
              )
            }
            className={`rounded-xl border p-3 text-left transition hover:shadow-sm ${card.bg} ${card.border} ${
              filterStatus === card.status
                ? 'ring-2 ring-[#8b5e45] ring-offset-1'
                : ''
            }`}
          >
            <p className={`text-xs font-medium ${card.color}`}>
              {card.label}
            </p>

            <p className={`mt-2 text-lg font-semibold ${card.color}`}>
              {statusCounts[card.status]}
            </p>
          </button>
        ))}

      </div>

      {/* Search, Filter and Refresh */}

      <div className="flex flex-col gap-3 rounded-xl border border-[#EDE3D7] bg-white p-3 shadow-sm sm:flex-row">

        <div className="relative flex-1">

          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search customer, phone or order ID..."
            className="w-full rounded-lg border border-[#E8DED2] py-2 pl-9 pr-3 text-xs outline-none focus:border-[#98704D]"
          />

        </div>

        <select
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value)}
          className="rounded-lg border border-[#E8DED2] bg-white px-3 py-2 text-xs capitalize outline-none focus:border-[#98704D]"
        >
          <option value="all">All Status</option>

          {statuses.map(status => (
            <option key={status} value={status}>
              {formatStatus(status)}
            </option>
          ))}
        </select>

        <button
          onClick={loadOrders}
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

      {/* Order Count */}

      <div className="flex items-center gap-2 text-xs text-[#8B7866]">
        <Package size={15} />
        {filteredOrders.length} orders found
      </div>

      {/* Orders Table */}

      <div className="overflow-hidden rounded-2xl border border-[#EDE3D7] bg-white shadow-sm">

        {loading ? (

          <div className="p-8 text-center text-xs text-[#8B7866]">
            Loading orders...
          </div>

        ) : filteredOrders.length === 0 ? (

          <div className="p-8 text-center">

            <Package
              size={30}
              className="mx-auto mb-3 text-[#C5B39F]"
            />

            <p className="text-xs font-semibold text-[#574333]">
              No orders found
            </p>

            <p className="mt-1 text-xs text-[#9B8A79]">
              Try another search or filter.
            </p>

          </div>

        ) : (

          <>

            <div className="overflow-x-auto">

              <table className="w-full min-w-[900px] whitespace-nowrap text-left text-xs">

                <thead className="bg-[#FAF7F2] text-xs uppercase text-[#8B7866]">
                  <tr>
                    <th className="px-4 py-3">Order ID</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Items</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#F0E8DF]">

                  {paginatedOrders.map(order => (

                    <tr
                      key={order.id}
                      className="hover:bg-[#FFFCF8]"
                    >

                      <td className="px-4 py-3 font-medium text-[#6b3e2e]">
                        #{order.id?.slice(0, 8)}
                      </td>

                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-800">
                          {order.customer_name}
                        </p>

                        <p className="mt-1 text-gray-500">
                          {order.phone}
                        </p>
                      </td>

                      <td className="px-4 py-3 text-gray-600">
                        {formatDate(order.created_at)}
                      </td>

                      <td className="px-4 py-3 text-gray-600">
                        {order.items?.length || 0} items
                      </td>

                      <td className="px-4 py-3 font-semibold text-gray-800">
                        {formatAmount(order.total_amount)}
                      </td>

                      <td className="px-4 py-3">

                        <div className="flex flex-col items-start">

                          {order.status === 'cancelled' ? (

                            <span
                              className={`inline-flex rounded-md px-2 py-1 text-xs font-medium capitalize ${statusColors.cancelled}`}
                            >
                              Cancelled
                            </span>

                          ) : (

                            <select
                              value={order.status}
                              disabled={updatingId === order.id}
                              onChange={e =>
                                handleStatusChange(
                                  order.id,
                                  e.target.value
                                )
                              }
                              className={`rounded-md border-0 px-2 py-1 text-xs font-medium capitalize outline-none disabled:opacity-50 ${
                                statusColors[order.status] ||
                                'bg-gray-100 text-gray-700'
                              }`}
                            >
                              {statuses.map(status => (
                                <option key={status} value={status}>
                                  {formatStatus(status)}
                                </option>
                              ))}
                            </select>

                          )}

                          <div className="flex h-4 items-center gap-1">

                            {updatingId === order.id ? (

                              <RefreshCw
                                size={11}
                                className="animate-spin text-[#8b5e45]"
                              />

                            ) : statusNotice?.orderId === order.id ? (

                              statusNotice.type === 'error' ? (

                                <>
                                  <X
                                    size={12}
                                    strokeWidth={3}
                                    className="shrink-0 text-red-600"
                                  />

                                  <span className="text-[10px] font-medium leading-3 text-red-600">
                                    {statusNotice.message}
                                  </span>
                                </>

                              ) : statusNotice.status === 'cancelled' ? (

                                <>
                                  <X
                                    size={12}
                                    strokeWidth={3}
                                    className="shrink-0 text-red-600"
                                  />

                                  <span className="text-[10px] font-medium leading-3 text-red-600">
                                    Cancelled
                                  </span>
                                </>

                              ) : (

                                <>
                                  <Check
                                    size={12}
                                    strokeWidth={3}
                                    className="shrink-0 text-green-600"
                                  />

                                  <span className="text-[10px] font-medium leading-3 text-green-600">
                                    Status updated
                                  </span>
                                </>

                              )

                            ) : null}

                          </div>

                        </div>

                      </td>

                      <td className="px-4 py-3">

                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="flex items-center gap-1 font-medium text-[#8b5e45] hover:text-[#543022]"
                        >
                          <Eye size={13} />
                          View
                        </button>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

            {/* Pagination */}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EDE3D7] px-5 py-4">

              <p className="text-xs text-[#8B7866]">
                Showing {startItem}–{endItem} of {filteredOrders.length} orders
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

      {/* Order Details Modal */}

      {selectedOrder && (

        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3">

          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white">

            <div className="flex items-center justify-between border-b p-4">

              <div>
                <h2 className="text-xs font-semibold text-[#4b3025]">
                  Order Details
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  #{selectedOrder.id}
                </p>
              </div>

              <button
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg p-1 hover:bg-gray-100"
                aria-label="Close order details"
              >
                <X size={16} />
              </button>

            </div>

            <div className="space-y-4 p-4">

              <div className="grid grid-cols-2 gap-3">

                <div>
                  <p className="text-gray-500">Customer</p>
                  <p className="mt-1 font-medium">
                    {selectedOrder.customer_name}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500">Phone</p>
                  <p className="mt-1 font-medium">
                    {selectedOrder.phone}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500">Email</p>
                  <p className="mt-1 font-medium">
                    {selectedOrder.email || '-'}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500">Order Date</p>
                  <p className="mt-1 font-medium">
                  {formatDate(selectedOrder.created_at)}
                  </p>
                </div>

              </div>

              <div className="border-t pt-3">
                <p className="mb-2 font-semibold">
                  Delivery Address
                </p>

                <p className="leading-5 text-gray-600">
                  {selectedOrder.address}, {selectedOrder.city} - {selectedOrder.pincode}
                </p>
              </div>

              <div className="border-t pt-3">

                <p className="mb-2 font-semibold">
                  Order Items
                </p>

                <div className="space-y-2">

                  {(selectedOrder.items || []).map((item, index) => (

                    <div
                      key={item.product_id || index}
                      className="flex justify-between gap-3 rounded-lg bg-[#faf7f3] p-3"
                    >

                      <div>
                        <p className="font-medium">
                          {item.name}
                        </p>

                        <p className="mt-1 text-gray-500">
                          Quantity: {getItemQuantity(item)}
                          {getItemUnitPrice(item) !== null && (
                            <> × {formatAmount(getItemUnitPrice(item))} each</>
                          )}
                        </p>
                      </div>

                      <p className="shrink-0 text-right font-semibold text-[#6b3e2e]">
                        {formatAmount(getItemLineTotal(item))}
                      </p>

                    </div>

                  ))}

                </div>

              </div>

              <div className="flex justify-between border-t pt-3 font-semibold">
                <span>Total Amount</span>

                <span className="text-[#6b3e2e]">
                  {formatAmount(selectedOrder.total_amount)}
                </span>
              </div>

              <div className="border-t pt-3">

                <p className="mb-2 font-semibold">
                  Order Status
                </p>

                <span
                  className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
                    statusColors[selectedOrder.status] ||
                    'bg-gray-100 text-gray-700'
                  }`}
                >
                  {formatStatus(selectedOrder.status)}
                </span>

                <p className="mt-2 text-[10px] text-gray-500">
                  {selectedOrder.status === 'cancelled'
                    ? 'This order has been cancelled and cannot be reopened.'
                    : 'To update the order status, use the status selector in the orders table.'}
                </p>

              </div>

            </div>

          </div>

        </div>

      )}

      {/* Cancellation Confirmation Modal */}

      {cancelConfirm && (

        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-3">

          <div className="w-full max-w-sm rounded-xl bg-white p-5 shadow-xl">

            <div className="mb-3 flex items-center gap-2">

              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-red-100">
                <AlertTriangle
                  size={18}
                  className="text-red-600"
                />
              </div>

              <h2 className="text-sm font-semibold text-[#4b3025]">
                Confirm Cancellation
              </h2>

            </div>

            <p className="text-xs leading-5 text-gray-600">
              Are you sure you want to cancel this order?
              Once cancelled, this order cannot be reopened.
            </p>

            <div className="mt-5 flex justify-end gap-2">

              <button
                type="button"
                onClick={() => setCancelConfirm(null)}
                disabled={updatingId === cancelConfirm.orderId}
                className="rounded-lg border border-gray-200 px-4 py-2 text-xs font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50"
              >
                No, Go Back
              </button>

              <button
                type="button"
                onClick={confirmCancellation}
                disabled={updatingId === cancelConfirm.orderId}
                className="rounded-lg bg-red-600 px-4 py-2 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-50"
              >
                Yes, Cancel Order
              </button>

            </div>

          </div>

        </div>

      )}

    </div>
  )
}
