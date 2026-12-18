
// import { useEffect, useMemo, useState } from 'react'

// import {
//   ShoppingBag,
//   Clock,
//   CheckCircle,
//   Truck,
//   PackageCheck,
//   XCircle,
//   RefreshCw,
//   ChevronLeft,
//   ChevronRight,
//   Search,
//   X
// } from 'lucide-react'

// import { getAdminOrders } from '../../services/api'

// const ORDERS_PER_PAGE = 10

// export default function CustomerList() {
//   const [orders, setOrders] = useState([])
//   const [loading, setLoading] = useState(true)
//   const [error, setError] = useState('')
//   const [currentPage, setCurrentPage] = useState(1)

//   const [search, setSearch] = useState('')
//   const [filter, setFilter] = useState('All')

//   const loadOrders = async (showLoading = true) => {
//     const token = localStorage.getItem('nattu-admin-token')

//     if (!token) {
//       setError('Admin login required.')
//       setLoading(false)
//       return
//     }

//     if (showLoading) setLoading(true)

//     setError('')

//     try {
//       const orderData = await getAdminOrders(token)
//       setOrders(Array.isArray(orderData) ? orderData : [])
//     } catch (err) {
//       setError(err.message || 'Unable to load customer orders.')
//     } finally {
//       if (showLoading) setLoading(false)
//     }
//   }

//   // Initial load and automatic refresh
//   useEffect(() => {
//     loadOrders()

//     const interval = setInterval(() => {
//       loadOrders(false)
//     }, 30000)

//     return () => clearInterval(interval)
//   }, [])

//   // Status counts
//   const pendingOrders = orders.filter(order =>
//     ['placed', 'under_review'].includes(order.status)
//   ).length

//   const confirmedOrders = orders.filter(
//     order => order.status === 'confirmed'
//   ).length

//   const shippedOrders = orders.filter(
//     order => order.status === 'shipped'
//   ).length

//   const deliveredOrders = orders.filter(
//     order => order.status === 'delivered'
//   ).length

//   const cancelledOrders = orders.filter(
//     order => order.status === 'cancelled'
//   ).length

//   const recentOrders = useMemo(() => {
//     return [...orders].sort(
//       (a, b) => new Date(b.created_at) - new Date(a.created_at)
//     )
//   }, [orders])

//   // Search and filter
//   const filteredOrders = useMemo(() => {
//     const searchValue = search.toLowerCase().trim()

//     return recentOrders.filter(order => {
//       const customerName = String(
//         order.customer_name || ''
//       ).toLowerCase()

//       const phone = String(order.phone || '').toLowerCase()
//       const orderId = String(order.id || '').toLowerCase()

//       const matchesSearch =
//         !searchValue ||
//         customerName.includes(searchValue) ||
//         phone.includes(searchValue) ||
//         orderId.includes(searchValue) ||
//         orderId.slice(0, 8).includes(searchValue)

//       const matchesFilter =
//         filter === 'All' ||
//         (filter === 'pending'
//           ? ['placed', 'under_review'].includes(order.status)
//           : order.status === filter)

//       return matchesSearch && matchesFilter
//     })
//   }, [recentOrders, search, filter])

//   // Pagination
//   const totalPages = Math.max(
//     1,
//     Math.ceil(filteredOrders.length / ORDERS_PER_PAGE)
//   )

//   const startIndex = (currentPage - 1) * ORDERS_PER_PAGE

//   const paginatedOrders = filteredOrders.slice(
//     startIndex,
//     startIndex + ORDERS_PER_PAGE
//   )

//   useEffect(() => {
//     setCurrentPage(1)
//   }, [search, filter])

//   const formatPrice = amount =>
//     new Intl.NumberFormat('en-IN', {
//       style: 'currency',
//       currency: 'INR',
//       maximumFractionDigits: 0
//     }).format(Number(amount || 0))

//   const formatDate = date => {
//     if (!date) return '-'

//     return new Date(date).toLocaleDateString('en-IN', {
//       day: '2-digit',
//       month: 'short',
//       year: 'numeric'
//     })
//   }

//   const statusStyle = {
//     placed: 'bg-blue-100 text-blue-700',
//     under_review: 'bg-yellow-100 text-yellow-700',
//     confirmed: 'bg-purple-100 text-purple-700',
//     shipped: 'bg-indigo-100 text-indigo-700',
//     delivered: 'bg-green-100 text-green-700',
//     cancelled: 'bg-red-100 text-red-700'
//   }

//   const formatStatus = status =>
//     String(status || '').replace('_', ' ')

//   // Status card component
//   const statusCards = [
//     {
//       title: 'Pending',
//       value: pendingOrders,
//       icon: Clock,
//       iconBg: 'bg-yellow-50',
//       iconColor: 'text-yellow-600',
//       filter: 'pending'
//     },
//     {
//       title: 'Confirmed',
//       value: confirmedOrders,
//       icon: CheckCircle,
//       iconBg: 'bg-purple-50',
//       iconColor: 'text-purple-600',
//       filter: 'confirmed'
//     },
//     {
//       title: 'Shipped',
//       value: shippedOrders,
//       icon: Truck,
//       iconBg: 'bg-indigo-50',
//       iconColor: 'text-indigo-600',
//       filter: 'shipped'
//     },
//     {
//       title: 'Delivered',
//       value: deliveredOrders,
//       icon: PackageCheck,
//       iconBg: 'bg-green-50',
//       iconColor: 'text-green-600',
//       filter: 'delivered'
//     },
//     {
//       title: 'Cancelled',
//       value: cancelledOrders,
//       icon: XCircle,
//       iconBg: 'bg-red-50',
//       iconColor: 'text-red-600',
//       filter: 'cancelled'
//     },
//     {
//       title: 'Total Orders',
//       value: orders.length,
//       icon: ShoppingBag,
//       iconBg: 'bg-blue-50',
//       iconColor: 'text-blue-600',
//       filter: 'All'
//     }
//   ]

//   if (loading) {
//     return (
//       <div className="flex min-h-60 items-center justify-center">
//         <div className="text-center">
//           <RefreshCw
//             className="mx-auto animate-spin text-[#A47745]"
//             size={30}
//           />

//           <p className="mt-3 text-xs text-[#8B7866]">
//             Loading customer orders...
//           </p>
//         </div>
//       </div>
//     )
//   }

//   return (
//     <div className="space-y-6 text-xs">

//       {/* Error */}
//       {error && (
//         <div className="rounded-xl bg-red-50 p-4 text-xs text-red-600">
//           {error}

//           <button
//             onClick={() => loadOrders()}
//             className="ml-3 font-semibold underline"
//           >
//             Retry
//           </button>
//         </div>
//       )}

//       {!error && (
//         <>
//           {/* Order Status Cards */}
//           <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

//             {statusCards.map((card, index) => {
//               const Icon = card.icon

//               return (
//                 <button
//                   key={card.title}
//                   type="button"
//                   onClick={() => setFilter(card.filter)}
//                   className={`flex items-center justify-between rounded-xl border bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
//                     filter === card.filter
//                       ? 'border-[#A47745] ring-1 ring-[#A47745]/20'
//                       : 'border-[#EDE3D7]'
//                   }`}
//                 >

//                   <div>
//                     <p className="text-xs font-medium text-[#8B7866]">
//                       {card.title}
//                     </p>

//                     <p className="mt-2 text-2xl font-bold text-[#3E3025]">
//                       {card.value}
//                     </p>

//                     <p className="mt-1 text-[11px] text-[#A18D79]">
//                       {card.title === 'Total Orders'
//                         ? 'All customer orders'
//                         : `${card.title} orders`}
//                     </p>
//                   </div>

//                   <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.iconBg}`}>
//                     <Icon size={21} className={card.iconColor} />
//                   </div>

//                 </button>
//               )
//             })}

//           </div>

//           {/* Customer Orders */}
//           <div className="overflow-hidden rounded-2xl border border-[#EDE3D7] bg-white shadow-sm">

//             {/* Heading */}
//             <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EDE3D7] p-5">

//               <div>
//                 <h2 className="text-xs font-bold text-[#3E3025]">
//                   Customer List
//                 </h2>

//                 <p className="mt-1 text-xs text-[#8B7866]">
//                   View and manage customer orders
//                 </p>
//               </div>

//               <button
//                 onClick={() => loadOrders()}
//                 className="flex items-center gap-2 rounded-lg bg-[#F5E8D8] px-4 py-2 text-xs font-semibold text-[#6B4B32] transition hover:bg-[#EBD7BE]"
//               >
//                 <RefreshCw size={14} />
//                 Refresh
//               </button>

//             </div>

//             {/* Search and Filter */}
//             <div className="border-b border-[#EDE3D7] bg-[#FFFEFC] p-4">

//               <div className="flex flex-col gap-3 rounded-xl border border-[#EDE3D7] bg-white p-3 shadow-sm sm:flex-row">

//                 {/* Search */}
//                 <div className="relative min-w-0 flex-1">

//                   <Search
//                     size={15}
//                     className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A18D79]"
//                   />

//                   <input
//                     type="text"
//                     value={search}
//                     onChange={e => setSearch(e.target.value)}
//                     placeholder="Search customer name, phone or order ID..."
//                     className="h-10 w-full rounded-lg border border-[#E8DED2] bg-white py-2 pl-9 pr-10 text-xs text-[#3E3025] outline-none transition placeholder:text-[#B3A493] focus:border-[#98704D]"
//                   />

//                   {search && (
//                     <button
//                       type="button"
//                       onClick={() => setSearch('')}
//                       className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A18D79] hover:text-[#6B4B32]"
//                       aria-label="Clear search"
//                     >
//                       <X size={15} />
//                     </button>
//                   )}

//                 </div>

//                 {/* Filter */}
//                 <select
//                   value={filter}
//                   onChange={e => setFilter(e.target.value)}
//                   className="h-10 w-full rounded-lg border border-[#E8DED2] bg-white px-3 text-xs text-[#6B5A49] outline-none focus:border-[#98704D] sm:w-44"
//                 >
//                   <option value="All">All Orders</option>
//                   <option value="pending">Pending</option>
//                   <option value="confirmed">Confirmed</option>
//                   <option value="shipped">Shipped</option>
//                   <option value="delivered">Delivered</option>
//                   <option value="cancelled">Cancelled</option>
//                 </select>

//               </div>

//             </div>

//             {/* Total Count Between Search and List */}
//             <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EDE3D7] bg-[#FAF7F2] px-5 py-3">

//               <p className="text-xs font-semibold text-[#3E3025]">
//                 Total Orders
//               </p>

//               <p className="text-sm font-bold text-[#8B603B]">
//                 {filteredOrders.length}
//                 <span className="ml-1 text-xs font-normal text-[#8B7866]">
//                   {filteredOrders.length === 1 ? 'order' : 'orders'}
//                 </span>
//               </p>

//             </div>

//             {/* Orders List */}
//             {filteredOrders.length === 0 ? (

//               <div className="p-10 text-center text-xs text-[#8B7866]">
//                 {search || filter !== 'All'
//                   ? 'No matching orders found.'
//                   : 'No customer orders found.'}
//               </div>

//             ) : (

//               <>
//                 <div className="overflow-x-auto">

//                   <table className="w-full min-w-[650px] text-left text-xs">

//                     <thead className="bg-[#FAF7F2] text-xs uppercase text-[#8B7866]">
//                       <tr>
//                         <th className="px-5 py-4">Customer</th>
//                         <th className="px-5 py-4">Order ID</th>
//                         <th className="px-5 py-4">Date</th>
//                         <th className="px-5 py-4">Amount</th>
//                         <th className="px-5 py-4">Status</th>
//                       </tr>
//                     </thead>

//                     <tbody className="divide-y divide-[#F0E8DF]">

//                       {paginatedOrders.map(order => (

//                         <tr
//                           key={order.id}
//                           className="transition hover:bg-[#FAF7F2]"
//                         >

//                           <td className="px-5 py-4">
//                             <p className="text-xs font-semibold text-[#3E3025]">
//                               {order.customer_name || '-'}
//                             </p>

//                             <p className="text-xs text-[#8B7866]">
//                               {order.phone || '-'}
//                             </p>
//                           </td>

//                           <td className="px-5 py-4 text-xs text-[#6B5A49]">
//                             #{String(order.id || '').slice(0, 8)}
//                           </td>

//                           <td className="px-5 py-4 text-xs text-[#6B5A49]">
//                             {formatDate(order.created_at)}
//                           </td>

//                           <td className="px-5 py-4 text-xs font-semibold text-[#3E3025]">
//                             {formatPrice(order.total_amount)}
//                           </td>

//                           <td className="px-5 py-4">
//                             <span
//                               className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
//                                 statusStyle[order.status] ||
//                                 'bg-gray-100 text-gray-700'
//                               }`}
//                             >
//                               {formatStatus(order.status)}
//                             </span>
//                           </td>

//                         </tr>

//                       ))}

//                     </tbody>

//                   </table>

//                 </div>

//                 {/* Pagination */}
//                 <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EDE3D7] px-5 py-4">

//                   <p className="text-xs text-[#8B7866]">
//                     Showing {startIndex + 1}–
//                     {Math.min(
//                       startIndex + ORDERS_PER_PAGE,
//                       filteredOrders.length
//                     )}{' '}
//                     of {filteredOrders.length} orders
//                   </p>

//                   <div className="flex items-center gap-2">

//                     <button
//                       onClick={() =>
//                         setCurrentPage(page => Math.max(1, page - 1))
//                       }
//                       disabled={currentPage === 1}
//                       className="flex items-center gap-1 rounded-lg border border-[#EDE3D7] px-3 py-2 text-xs font-medium text-[#6B4B32] transition hover:bg-[#F5E8D8] disabled:cursor-not-allowed disabled:opacity-40"
//                     >
//                       <ChevronLeft size={15} />
//                       Previous
//                     </button>

//                     <span className="min-w-16 text-center text-xs font-semibold text-[#6B4B32]">
//                       {currentPage} / {totalPages}
//                     </span>

//                     <button
//                       onClick={() =>
//                         setCurrentPage(page =>
//                           Math.min(totalPages, page + 1)
//                         )
//                       }
//                       disabled={currentPage >= totalPages}
//                       className="flex items-center gap-1 rounded-lg border border-[#EDE3D7] px-3 py-2 text-xs font-medium text-[#6B4B32] transition hover:bg-[#F5E8D8] disabled:cursor-not-allowed disabled:opacity-40"
//                     >
//                       Next
//                       <ChevronRight size={15} />
//                     </button>

//                   </div>

//                 </div>
//               </>
//             )}

//           </div>
//         </>
//       )}

//     </div>
//   )
// }
