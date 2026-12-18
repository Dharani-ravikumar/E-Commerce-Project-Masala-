
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import {
  X,
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  ChevronLeft,
  ArrowRight,
  CheckCircle
} from 'lucide-react'

import { useCart } from '../context/CartContext'

import {
  placeOrder,
  validateCoupon,
  getAvailableCoupons
} from '../services/api'

import DeliveryDetails from './DeliveryDetails'

export default function CartDrawer({ open, onClose }) {
  const navigate = useNavigate()

  const {
    items,
    total,
    count,
    changeQuantity,
    removeItem,
    clearCart
  } = useCart()

  const [step, setStep] = useState('cart')

  // CUSTOMER FORM
  const [form, setForm] = useState({
    customer_name: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    pincode: ''
  })

  const [fieldErrors, setFieldErrors] = useState({})
  const [formMessage, setFormMessage] = useState('')

  // COUPONS
  const [coupons, setCoupons] = useState([])
  const [couponsLoading, setCouponsLoading] = useState(false)
  const [couponsError, setCouponsError] = useState('')

  const [couponCode, setCouponCode] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState('')
  const [discountAmount, setDiscountAmount] = useState(0)

  const [couponError, setCouponError] = useState('')
  const [couponMessage, setCouponMessage] = useState('')
  const [couponBusy, setCouponBusy] = useState(false)

  // ORDER
  const [busy, setBusy] = useState(false)
  const [orderSuccess, setOrderSuccess] = useState(false)
  const [successOrderId, setSuccessOrderId] = useState('')

  // FINAL TOTAL
  const finalTotal = Math.max(
    Number(total) - discountAmount,
    0
  )

  // PRICE FORMAT
  const formatPrice = (price) =>
    `₹${Number(price || 0).toFixed(2)}`

  // RESET TEMPORARY SUCCESS STATE WHEN DRAWER OPENS
  useEffect(() => {
    if (open) {
      setOrderSuccess(false)
      setSuccessOrderId('')
      setStep('cart')
    }
  }, [open])

  // RESET STEP WHEN DRAWER CLOSES
  useEffect(() => {
    if (!open) {
      setStep('cart')
    }
  }, [open])

  // PREVENT BACKGROUND SCROLL
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''

    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  // ESCAPE KEY
  useEffect(() => {
    if (!open) return

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        if (orderSuccess) {
          continueShopping()
        } else {
          onClose()
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [open, onClose, orderSuccess])

  // LOAD COUPONS
  useEffect(() => {
    if (!open || step !== 'checkout') return

    let cancelled = false

    async function loadCoupons() {
      setCouponsLoading(true)
      setCouponsError('')

      try {
        const result = await getAvailableCoupons()

        if (!cancelled) {
          setCoupons(Array.isArray(result) ? result : [])
        }
      } catch (err) {
        if (!cancelled) {
          setCouponsError(
            err.message || 'Unable to load offers.'
          )
        }
      } finally {
        if (!cancelled) {
          setCouponsLoading(false)
        }
      }
    }

    loadCoupons()

    return () => {
      cancelled = true
    }
  }, [open, step])

  // FORM INPUT CHANGE
  const change = (e) => {
    const { name, value } = e.target

    setForm((prev) => ({
      ...prev,
      [name]: value
    }))

    setFieldErrors((prev) => ({
      ...prev,
      [name]: ''
    }))

    setFormMessage('')
  }

  // FORM VALIDATION
  function validateForm() {
    const errors = {}

    if (!form.customer_name.trim()) {
      errors.customer_name = 'Full name is required.'
    } else if (form.customer_name.trim().length < 2) {
      errors.customer_name = 'Enter a valid full name.'
    }

    const phone = form.phone.replace(/[\s-]/g, '')

    if (!phone.trim()) {
      errors.phone = 'Phone number is required.'
    } else if (!/^(?:\+91)?[6-9]\d{9}$/.test(phone)) {
      errors.phone = 'Enter a valid 10-digit phone number.'
    }

    if (!form.email.trim()) {
      errors.email = 'Email address is required.'
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
    ) {
      errors.email = 'Enter a valid email address.'
    }

    if (!form.address.trim()) {
      errors.address = 'Full delivery address is required.'
    } else if (form.address.trim().length < 5) {
      errors.address = 'Enter a complete delivery address.'
    }

    if (!form.city.trim()) {
      errors.city = 'City is required.'
    }

    const pincode = form.pincode.trim()

    if (!pincode) {
      errors.pincode = 'PIN code is required.'
    } else if (!/^[1-9][0-9]{5}$/.test(pincode)) {
      errors.pincode = 'Enter a valid 6-digit PIN code.'
    }

    return errors
  }

  // APPLY COUPON
  async function applyCoupon(code = couponCode) {
    const selectedCode = code.trim().toUpperCase()

    if (!selectedCode) {
      setCouponError('Please enter a coupon code.')
      return
    }

    if (!form.phone.trim()) {
      setCouponError(
        'Please enter your phone number before applying a coupon.'
      )
      return
    }

    if (Number(total) <= 0) {
      setCouponError('Your cart is empty.')
      return
    }

    setCouponBusy(true)
    setCouponError('')
    setCouponMessage('')

    try {
      const result = await validateCoupon(
        selectedCode,
        Number(total),
        form.phone
      )

      setCouponCode(result.coupon_code)
      setAppliedCoupon(result.coupon_code)
      setDiscountAmount(Number(result.discount_amount))

      setCouponMessage(
        result.message || 'Coupon applied successfully!'
      )
    } catch (err) {
      setAppliedCoupon('')
      setDiscountAmount(0)

      setCouponError(
        err.message || 'Unable to apply coupon.'
      )
    } finally {
      setCouponBusy(false)
    }
  }

  // SELECT AVAILABLE OFFER
  function selectOffer(code) {
    if (!form.phone.trim()) {
      setCouponError(
        'Please enter your phone number before applying a coupon.'
      )
      return
    }

    setCouponCode(code)
    setCouponError('')
    setCouponMessage('')

    applyCoupon(code)
  }

  // REMOVE COUPON
  function removeCoupon() {
    setCouponCode('')
    setAppliedCoupon('')
    setDiscountAmount(0)
    setCouponError('')
    setCouponMessage('')
  }

  // COUPON DISCOUNT LABEL
  function getDiscountLabel(coupon) {
    const type = String(coupon.discount_type).toUpperCase()

    if (type === 'PERCENTAGE') {
      return `${coupon.discount_value}% OFF`
    }

    return `₹${coupon.discount_value} OFF`
  }

  // PLACE ORDER
  async function submit(e) {
    e.preventDefault()

    setFormMessage('')

    if (!items.length) {
      setFormMessage('Your cart is empty.')
      return
    }

    const errors = validateForm()

    setFieldErrors(errors)

    if (Object.keys(errors).length > 0) {
      setFormMessage(
        'Please correct the highlighted fields.'
      )
      return
    }

    setBusy(true)

    const payload = {
      ...form,

      customer_name: form.customer_name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      address: form.address.trim(),
      city: form.city.trim(),
      pincode: form.pincode.trim(),

      items: items.map((item) => ({
        product_id: item.id,
        name: item.name,
        quantity: item.quantity,
        unit_price: Number(item.price),
        weight: item.weight
      })),

      total_amount: Number(finalTotal.toFixed(2)),
      coupon_code: appliedCoupon || null
    }

    try {
      const order = await placeOrder(payload)

      // CLEAR CART AFTER SUCCESSFUL ORDER
      clearCart()

      // SAVE ORDER ID FOR TRACKING
      setSuccessOrderId(order.id)

      // SHOW SUCCESS POPUP
      setOrderSuccess(true)

      // RESET CART STEP
      setStep('cart')

      removeCoupon()

    } catch (err) {
      setFormMessage(
        err.message || 'Unable to place your order.'
      )
    } finally {
      setBusy(false)
    }
  }

  // TRACK ORDER
  function trackOrder() {
    const orderId = successOrderId
    const phone = form.phone.trim()

    setOrderSuccess(false)
    setSuccessOrderId('')
    onClose()

    navigate(
      `/order-status?order=${orderId}&phone=${encodeURIComponent(phone)}`
    )
  }

  // CONTINUE SHOPPING
  function continueShopping() {
    // CLOSE PREVIOUS ORDER SUCCESS POPUP
    setOrderSuccess(false)

    // CLEAR TEMPORARY ORDER DETAILS
    setSuccessOrderId('')

    // RESET DRAWER STEP
    setStep('cart')

    // RESET CHECKOUT MESSAGES
    setFormMessage('')
    setFieldErrors({})

    // RESET COUPON DETAILS
    removeCoupon()

    // CLOSE DRAWER
    onClose()

    // OPEN SHOP PAGE
    navigate('/shop')
  }

  // GO TO SHOP FROM HEADER ARROW
  function goToShop() {
    onClose()
    navigate('/shop')
  }

  return (
    <div
      className={`fixed inset-x-0 bottom-0 top-[96px] z-30 flex justify-end ${
        open
          ? 'visible pointer-events-auto'
          : 'invisible pointer-events-none'
      }`}
      aria-hidden={!open}
    >
      {/* BACKGROUND OVERLAY */}
      <button
        type="button"
        aria-label="Close shopping cart"
        tabIndex={open ? 0 : -1}
        onClick={onClose}
        className={`absolute inset-0 bg-black/35 backdrop-blur-[2px] transition-opacity duration-300 ${
          open ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* RIGHT SIDE DRAWER */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart and checkout"
        className={`relative z-10 flex h-full w-[94%] max-w-[500px] flex-col overflow-hidden rounded-l-[28px] bg-cream shadow-2xl transition-transform duration-300 ease-in-out ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* DRAWER HEADER */}
        <div className="flex shrink-0 items-center gap-3 border-b border-sand px-5 py-4">
          {step === 'checkout' && !orderSuccess && (
            <button
              type="button"
              onClick={() => {
                setStep('cart')
                setFormMessage('')
              }}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-sand text-cocoa transition hover:bg-sand"
              aria-label="Back to shopping bag"
            >
              <ChevronLeft size={20} />
            </button>
          )}

          <div className="min-w-0 flex-1">
            {step === 'cart' ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={goToShop}
                  aria-label="Go to shopping page"
                  title="Continue shopping"
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-sand text-cocoa transition hover:bg-sand hover:text-caramel"
                >
                  <ArrowRight size={17} className="rotate-180" />
                </button>

                <div className="min-w-0">
                  <h2 className="font-serif text-xl font-semibold text-cocoa">
                    Your Shopping Bag
                  </h2>

                  <p className="mt-1 text-[10px] text-caramel">
                    {count} {count === 1 ? 'item' : 'items'} in your cart
                  </p>
                </div>
              </div>
            ) : (
              <>
                <p className="eyebrow text-[9px]">
                  Almost there
                </p>

                <h2 className="mt-1 font-serif text-xl font-semibold text-cocoa">
                  Delivery Details
                </h2>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-sand text-cocoa transition hover:bg-sand"
            aria-label="Close cart"
          >
            <X size={18} />
          </button>
        </div>

        {/* MAIN FORM */}
        <form
          onSubmit={submit}
          noValidate
          className="flex min-h-0 flex-1 flex-col"
        >
          {/* SCROLLABLE CONTENT */}
          <div className="flex-1 overflow-y-auto px-5 py-4">
            {/* STEP 1 - SHOPPING BAG */}
            {step === 'cart' && (
              <div>
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-cocoa">
                  Cart Items
                </h3>

                {items.length === 0 ? (
                  <div className="rounded-xl border border-sand bg-white p-8 text-center">
                    <ShoppingBag
                      size={32}
                      className="mx-auto text-caramel"
                    />

                    <h3 className="mt-3 font-serif text-lg text-cocoa">
                      Your cart is empty
                    </h3>

                    <p className="mt-1 text-[10px] text-stone-500">
                      Add some delicious traditional products!
                    </p>

                    <button
                      type="button"
                      onClick={goToShop}
                      className="btn-primary mt-5 px-5 py-2 text-xs"
                    >
                      Continue Shopping
                    </button>
                  </div>
                ) : (
                  <div className="divide-y divide-sand">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        className="flex gap-3 py-3"
                      >
                        <img
                          src={
                            item.image_url ||
                            item.image ||
                            '/placeholders/product.svg'
                          }
                          alt={item.name}
                          className="h-[76px] w-[76px] shrink-0 rounded-xl bg-white object-cover"
                        />

                        <div className="min-w-0 flex-1">
                          <h4 className="line-clamp-2 text-xs font-semibold text-cocoa">
                            {item.name}
                          </h4>

                          {item.weight && (
                            <p className="mt-1 text-[10px] text-stone-500">
                              {item.weight}
                            </p>
                          )}

                          <p className="mt-1 text-xs font-semibold text-caramel">
                            {formatPrice(item.price)}
                          </p>

                          <div className="mt-2 flex items-center justify-between">
                            <div className="flex items-center rounded-full border border-sand">
                              <button
                                type="button"
                                onClick={() =>
                                  changeQuantity(
                                    item.id,
                                    item.quantity - 1
                                  )
                                }
                                className="grid h-7 w-7 place-items-center text-cocoa"
                                aria-label="Decrease quantity"
                              >
                                <Minus size={12} />
                              </button>

                              <span className="w-6 text-center text-[11px] font-semibold">
                                {item.quantity}
                              </span>

                              <button
                                type="button"
                                disabled={
                                  item.quantity >=
                                  Number(item.stock_quantity ?? 0)
                                }
                                onClick={() =>
                                  changeQuantity(
                                    item.id,
                                    item.quantity + 1
                                  )
                                }
                                className="grid h-7 w-7 place-items-center text-cocoa disabled:opacity-30"
                                aria-label="Increase quantity"
                              >
                                <Plus size={12} />
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => removeItem(item.id)}
                              className="text-stone-400 transition hover:text-red-600"
                              aria-label={`Remove ${item.name}`}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>

                        <p className="shrink-0 text-[11px] font-semibold text-cocoa">
                          {formatPrice(
                            Number(item.price) * item.quantity
                          )}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* STEP 2 - DELIVERY DETAILS */}
            {step === 'checkout' && items.length > 0 && (
              <DeliveryDetails
                form={form}
                change={change}
                setForm={setForm}
                fieldErrors={fieldErrors}
                setFieldErrors={setFieldErrors}
                formMessage={formMessage}
                setFormMessage={setFormMessage}
                coupons={coupons}
                couponsLoading={couponsLoading}
                couponsError={couponsError}
                couponCode={couponCode}
                setCouponCode={setCouponCode}
                appliedCoupon={appliedCoupon}
                setAppliedCoupon={setAppliedCoupon}
                discountAmount={discountAmount}
                couponError={couponError}
                setCouponError={setCouponError}
                couponMessage={couponMessage}
                setCouponMessage={setCouponMessage}
                couponBusy={couponBusy}
                busy={busy}
                applyCoupon={applyCoupon}
                selectOffer={selectOffer}
                removeCoupon={removeCoupon}
                getDiscountLabel={getDiscountLabel}
                formatPrice={formatPrice}
              />
            )}
          </div>

          {/* FIXED BOTTOM SUMMARY */}
          {items.length > 0 && (
            <div className="shrink-0 border-t border-sand bg-white px-5 py-4">
              <div className="flex justify-between text-[11px]">
                <span>Subtotal</span>
                <strong>{formatPrice(total)}</strong>
              </div>

              {step === 'checkout' && (
                <div className="mt-2 flex justify-between text-[11px]">
                  <span>Coupon discount</span>

                  <strong className="text-green-700">
                    - {formatPrice(discountAmount)}
                  </strong>
                </div>
              )}

              <div className="mt-2 flex justify-between border-t border-sand pt-2 text-sm font-bold text-cocoa">
                <span>
                  {step === 'checkout' ? 'Final Total' : 'Total'}
                </span>

                <strong>
                  {formatPrice(
                    step === 'checkout'
                      ? finalTotal
                      : total
                  )}
                </strong>
              </div>

              {step === 'cart' ? (
                <button
                  type="button"
                  onClick={() => {
                    setFormMessage('')
                    setStep('checkout')
                  }}
                  className="btn-primary mt-4 w-full justify-center py-3 text-xs"
                >
                  Proceed to Checkout
                </button>
              ) : (
                <>
                  <p className="mt-2 text-[9px] text-stone-500">
                    No online payment is collected. Our team will contact you to confirm your order.
                  </p>

                  {formMessage && (
                    <p className="mt-2 text-[10px] text-red-600">
                      {formMessage}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={
                      busy ||
                      !items.length ||
                      couponBusy
                    }
                    className="btn-primary mt-3 w-full justify-center py-3 text-xs disabled:opacity-50"
                  >
                    {busy ? 'Placing order...' : 'Place Order'}
                  </button>
                </>
              )}
            </div>
          )}
        </form>

        {/* ORDER SUCCESS POPUP */}
        {orderSuccess && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/40 p-5 backdrop-blur-sm">
            <div className="w-full max-w-[340px] rounded-3xl bg-white px-6 py-8 text-center shadow-2xl">
              <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-green-50">
                <CheckCircle
                  size={38}
                  className="text-green-600"
                />
              </div>

              <h2 className="mt-5 font-serif text-2xl font-semibold text-cocoa">
                Order Placed!
              </h2>

              <p className="mt-2 text-xs leading-6 text-stone-500">
                Thank you for shopping with Nattu Masala.
                Your order has been received successfully.
                Our team will contact you shortly to confirm your order.
              </p>

              <div className="mt-4 rounded-xl bg-cream p-3">
                <p className="text-[10px] text-stone-500">
                  Order ID
                </p>

                <p className="mt-1 break-all text-xs font-semibold text-cocoa">
                  {successOrderId}
                </p>
              </div>

              <button
                type="button"
                onClick={trackOrder}
                className="btn-primary mt-6 w-full justify-center py-3 text-xs"
              >
                Track My Order
              </button>

              <button
                type="button"
                onClick={continueShopping}
                className="btn-primary mt-5 w-full justify-center py-3 text-xs"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  )
}
