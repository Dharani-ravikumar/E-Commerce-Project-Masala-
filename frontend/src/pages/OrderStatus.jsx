
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'

import {
  Check,
  Package,
  ClipboardList,
  BadgeCheck,
  Truck,
  XCircle,
  ShoppingBag
} from 'lucide-react'

import { getOrder, cancelOrder } from '../services/api'

const steps = [
  {
    status: 'placed',
    label: 'Order Placed',
    description: 'Your order has been received.',
    icon: ShoppingBag
  },
  {
    status: 'under_review',
    label: 'Under Review',
    description: 'Your order is being reviewed.',
    icon: ClipboardList
  },
  {
    status: 'confirmed',
    label: 'Confirmed',
    description: 'Your order has been confirmed.',
    icon: BadgeCheck
  },
  {
    status: 'shipped',
    label: 'Shipping',
    description: 'Your order is on its way.',
    icon: Truck
  },
  {
    status: 'delivered',
    label: 'Delivered',
    description: 'Your order has been delivered.',
    icon: Package
  }
]

const statusLabels = {
  placed: 'Placed',
  under_review: 'Under Review',
  confirmed: 'Confirmed',
  shipped: 'Shipping',
  delivered: 'Delivered',
  cancelled: 'Cancelled'
}

export default function OrderStatus() {
  const [params] = useSearchParams()

  const [id, setId] = useState(params.get('order') || '')
  const [phone, setPhone] = useState(params.get('phone') || '')

  const [order, setOrder] = useState(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const [loading, setLoading] = useState(false)
  const [cancelling, setCancelling] = useState(false)

  // FIND ORDER
  async function lookup(e) {
    e.preventDefault()

    setError('')
    setMessage('')
    setOrder(null)
    setLoading(true)

    try {
      const result = await getOrder(id.trim(), phone.trim())
      setOrder(result)
    } catch (err) {
      setError(err.message || 'Unable to find your order.')
    } finally {
      setLoading(false)
    }
  }

  // CANCEL ORDER
  async function handleCancelOrder() {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this order?'
    )

    if (!confirmed) return

    setCancelling(true)
    setError('')
    setMessage('')

    try {
      const updatedOrder = await cancelOrder(
        id.trim(),
        phone.trim()
      )

      setOrder(updatedOrder)
      setMessage('Your order has been cancelled successfully.')
    } catch (err) {
      setError(err.message || 'Unable to cancel this order.')
    } finally {
      setCancelling(false)
    }
  }

  const currentStepIndex = order
    ? steps.findIndex(step => step.status === order.status)
    : -1

  const isCancelled = order?.status === 'cancelled'

  const canCancel =
    order &&
    ['placed', 'under_review', 'confirmed'].includes(order.status)

  return (
    <section className="container-shell py-10 sm:py-14">

      {/* PAGE HEADING */}
      <div className="mb-8 text-center">
        <p className="eyebrow">Stay in the loop</p>

        <h1 className="mt-2 font-serif text-3xl sm:text-4xl text-cocoa">
          Track Your Order
        </h1>

        <p className="mt-2 text-xs text-stone-500">
          Follow your Nattu Masala order from placement to delivery.
        </p>
      </div>

      {/* TWO COLUMN LAYOUT */}
      <div className="mx-auto grid max-w-5xl grid-cols-1 items-start gap-5 lg:grid-cols-[0.85fr_1.15fr]">

        {/* LEFT SIDE - ORDER SEARCH FORM */}
        <div className="rounded-2xl border border-sand bg-cream p-4 sm:p-5">

          <div className="mb-4">
            <p className="eyebrow text-[9px]">
              Order lookup
            </p>

            <h2 className="mt-1 font-serif text-xl text-cocoa">
              Find Your Order
            </h2>

            <p className="mt-1 text-[10px] leading-5 text-stone-500">
              Enter the order ID and phone number used at checkout.
            </p>
          </div>

          <form onSubmit={lookup} className="grid gap-3">

            {/* ORDER ID */}
            <label className="form-label text-xs">
              Order ID

              <input
                className="field mt-1.5 h-9 w-full px-3 text-xs"
                value={id}
                onChange={e => setId(e.target.value)}
                placeholder="Enter your order ID"
                required
              />
            </label>

            {/* PHONE */}
            <label className="form-label text-xs">
              Phone number

              <input
                className="field mt-1.5 h-9 w-full px-3 text-xs"
                type="tel"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="Enter your phone number"
                required
              />
            </label>

            {/* ERROR */}
            {error && (
              <p className="rounded-lg bg-red-50 p-2.5 text-[11px] text-red-700">
                {error}
              </p>
            )}

            {/* SEARCH BUTTON */}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary mt-1 w-full justify-center py-2.5 text-xs disabled:opacity-50"
            >
              {loading ? 'Checking...' : 'Check Order Status'}
            </button>

          </form>

          {/* HELPFUL MESSAGE */}
          <div className="mt-4 rounded-xl border border-sand bg-white p-3">
            <div className="flex items-start gap-2">
              <ShoppingBag
                size={16}
                className="mt-0.5 shrink-0 text-caramel"
              />

              <p className="text-[10px] leading-5 text-stone-500">
                Your order details are protected. Please use the same
                phone number provided during checkout.
              </p>
            </div>
          </div>

        </div>

        {/* RIGHT SIDE - ORDER STATUS */}
        <div className="min-w-0 rounded-2xl border border-sand bg-white p-4 sm:p-5">

          {!order ? (

            /* EMPTY STATE */
            <div className="flex min-h-[300px] flex-col items-center justify-center text-center">

              <div className="grid h-14 w-14 place-items-center rounded-full bg-cream">
                <Package size={25} className="text-caramel" />
              </div>

              <h2 className="mt-4 font-serif text-xl text-cocoa">
                Order Status
              </h2>

              <p className="mt-2 max-w-[250px] text-[11px] leading-5 text-stone-500">
                Your order tracking details will appear here after you
                enter your order ID and phone number.
              </p>

            </div>

          ) : (

            <div>

              {/* ORDER HEADER */}
              <div className="flex flex-wrap items-center justify-between gap-3">

                <div>
                  <p className="text-[9px] uppercase tracking-wider text-stone-500">
                    Current Order Status
                  </p>

                  <h2 className="mt-1 font-serif text-xl font-semibold text-cocoa">
                    {statusLabels[order.status] || order.status}
                  </h2>
                </div>

                <span
                  className={`rounded-full px-3 py-1.5 text-[10px] font-semibold ${
                    isCancelled
                      ? 'bg-red-50 text-red-700'
                      : order.status === 'delivered'
                        ? 'bg-green-50 text-green-700'
                        : 'bg-cream text-cocoa'
                  }`}
                >
                  {statusLabels[order.status] || order.status}
                </span>

              </div>

              {/* ORDER ID */}
              <div className="mt-4 rounded-xl bg-cream p-3">
                <p className="text-[9px] uppercase tracking-wider text-stone-500">
                  Order ID
                </p>

                <p className="mt-1 break-all text-xs font-semibold text-cocoa">
                  #{order.id}
                </p>
              </div>

              <div className="my-4 border-t border-sand" />

              {/* CANCELLED */}
              {isCancelled ? (

                <div className="rounded-xl border border-red-200 bg-red-50 p-4">

                  <div className="flex items-center gap-3">
                    <XCircle
                      size={27}
                      className="shrink-0 text-red-600"
                    />

                    <div>
                      <h3 className="text-sm font-semibold text-red-700">
                        Order Cancelled
                      </h3>

                      <p className="mt-1 text-[10px] text-red-600">
                        This order has been cancelled.
                      </p>
                    </div>
                  </div>

                </div>

              ) : (

                /* ORDER TIMELINE */
                <div>

                  <h3 className="mb-4 text-xs font-semibold text-cocoa">
                    Order Tracking
                  </h3>

                  <div className="space-y-0">

                    {steps.map((step, index) => {
                      const Icon = step.icon

                      const isCompleted = index < currentStepIndex
                      const isCurrent = index === currentStepIndex
                      const isFuture = index > currentStepIndex

                      return (
                        <div
                          key={step.status}
                          className="flex gap-3"
                        >

                          {/* ICON AND LINE */}
                          <div className="flex flex-col items-center">

                            <div
                              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                                isCompleted
                                  ? 'bg-green-100 text-green-700'
                                  : isCurrent
                                    ? 'bg-cocoa text-white'
                                    : 'bg-stone-100 text-stone-400'
                              }`}
                            >
                              {isCompleted ? (
                                <Check size={16} />
                              ) : (
                                <Icon size={15} />
                              )}
                            </div>

                            {index !== steps.length - 1 && (
                              <div
                                className={`h-9 w-0.5 ${
                                  isCompleted
                                    ? 'bg-green-500'
                                    : 'bg-stone-200'
                                }`}
                              />
                            )}

                          </div>

                          {/* STEP DETAILS */}
                          <div className="min-w-0 pb-5 pt-0.5">

                            <div className="flex flex-wrap items-center gap-2">

                              <p
                                className={`text-xs font-semibold ${
                                  isCompleted
                                    ? 'text-green-700'
                                    : isCurrent
                                      ? 'text-cocoa'
                                      : 'text-stone-400'
                                }`}
                              >
                                {step.label}
                              </p>

                              {isCurrent && (
                                <span className="rounded-full bg-cocoa px-2 py-0.5 text-[8px] text-white">
                                  Current
                                </span>
                              )}

                            </div>

                            <p
                              className={`mt-0.5 text-[10px] ${
                                isFuture
                                  ? 'text-stone-400'
                                  : 'text-stone-500'
                              }`}
                            >
                              {step.description}
                            </p>

                          </div>

                        </div>
                      )
                    })}

                  </div>

                </div>
              )}

              {/* TOTAL AMOUNT */}
              <div className="mt-2 border-t border-sand pt-4">

                <div className="flex items-center justify-between">
                  <span className="text-xs text-stone-500">
                    Total Amount
                  </span>

                  <span className="text-base font-bold text-cocoa">
                    ₹{Number(order.total_amount || 0).toFixed(2)}
                  </span>
                </div>

              </div>

              {/* CANCEL ORDER */}
              {canCancel && (
                <div className="mt-4">

                  <button
                    type="button"
                    onClick={handleCancelOrder}
                    disabled={cancelling}
                    className="w-full rounded-lg bg-red-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
                  >
                    {cancelling
                      ? 'Cancelling Order...'
                      : 'Cancel Order'}
                  </button>

                  <p className="mt-2 text-center text-[9px] text-stone-500">
                    You can cancel your order before it is shipped.
                  </p>

                </div>
              )}

              {/* SUCCESS MESSAGE */}
              {message && (
                <p className="mt-3 rounded-lg bg-green-50 p-3 text-[11px] text-green-700">
                  {message}
                </p>
              )}

              {/* ERROR MESSAGE */}
              {error && (
                <p className="mt-3 rounded-lg bg-red-50 p-3 text-[11px] text-red-700">
                  {error}
                </p>
              )}

            </div>

          )}

        </div>

      </div>

    </section>
  )
}
