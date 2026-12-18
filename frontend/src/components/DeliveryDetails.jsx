
import { useEffect } from 'react'

export default function DeliveryDetails({
  form,
  change,
  setForm,
  fieldErrors,
  setFieldErrors,
  formMessage,
  setFormMessage,
  coupons,
  couponsLoading,
  couponsError,
  couponCode,
  setCouponCode,
  appliedCoupon,
  discountAmount,
  couponError,
  setCouponError,
  couponMessage,
  setCouponMessage,
  couponBusy,
  busy,
  applyCoupon,
  selectOffer,
  removeCoupon,
  getDiscountLabel,
  formatPrice
}) {
  // Hide coupon error messages after 5 seconds
  useEffect(() => {
    if (!couponError) return

    const timer = setTimeout(() => {
      setCouponError('')
    }, 5000)

    return () => clearTimeout(timer)
  }, [couponError, setCouponError])

  const inputClass = (name) =>
    `field mt-1 h-9 w-full px-3 text-xs ${
      fieldErrors[name]
        ? '!border-red-500 !ring-1 !ring-red-200 focus:!border-red-500'
        : ''
    }`

  const FieldError = ({ message }) => (
    <p className="min-h-[15px] pt-1 text-[10px] leading-tight text-red-600">
      {message || ''}
    </p>
  )

  return (
    <div>
      {/* CUSTOMER DETAILS */}
      <div>
        <p className="eyebrow text-[9px]">Almost there</p>

        <h3 className="mt-1 font-serif text-lg text-cocoa">
          Delivery Details
        </h3>

        <div className="mt-3 grid grid-cols-1 gap-x-3 gap-y-1 sm:grid-cols-2">
          <label className="form-label text-xs">
            Full name <span className="text-red-600">*</span>
            <input
              className={inputClass('customer_name')}
              name="customer_name"
              value={form.customer_name}
              onChange={change}
              placeholder="Enter your full name"
              disabled={busy}
              aria-invalid={!!fieldErrors.customer_name}
            />
            <FieldError message={fieldErrors.customer_name} />
          </label>

          <label className="form-label text-xs">
            Phone number <span className="text-red-600">*</span>
            <input
              className={inputClass('phone')}
              name="phone"
              type="tel"
              value={form.phone}
              onChange={change}
              placeholder="10-digit phone number"
              disabled={busy}
              aria-invalid={!!fieldErrors.phone}
            />
            <FieldError message={fieldErrors.phone} />
          </label>

          <label className="form-label text-xs sm:col-span-2">
            Email address <span className="text-red-600">*</span>
            <input
              className={inputClass('email')}
              name="email"
              type="email"
              value={form.email}
              onChange={change}
              placeholder="Enter your email address"
              disabled={busy}
              aria-invalid={!!fieldErrors.email}
            />
            <FieldError message={fieldErrors.email} />
          </label>

          <label className="form-label text-xs">
            City <span className="text-red-600">*</span>
            <input
              className={inputClass('city')}
              name="city"
              value={form.city}
              onChange={change}
              placeholder="Enter your city"
              disabled={busy}
              aria-invalid={!!fieldErrors.city}
            />
            <FieldError message={fieldErrors.city} />
          </label>

          <label className="form-label text-xs">
            PIN code <span className="text-red-600">*</span>
            <input
              className={inputClass('pincode')}
              name="pincode"
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={form.pincode}
              disabled={busy}
              onChange={(e) => {
                const value = e.target.value
                  .replace(/\D/g, '')
                  .slice(0, 6)

                setForm((prev) => ({
                  ...prev,
                  pincode: value
                }))

                setFieldErrors((prev) => ({
                  ...prev,
                  pincode: ''
                }))

                setFormMessage('')
              }}
              placeholder="6-digit PIN code"
              aria-invalid={!!fieldErrors.pincode}
            />
            <FieldError message={fieldErrors.pincode} />
          </label>

          <label className="form-label text-xs sm:col-span-2">
            Full delivery address <span className="text-red-600">*</span>
            <textarea
              className={`field mt-1 min-h-[65px] w-full resize-y px-3 py-2 text-xs ${
                fieldErrors.address
                  ? '!border-red-500 !ring-1 !ring-red-200'
                  : ''
              }`}
              name="address"
              value={form.address}
              onChange={change}
              placeholder="House number, street, area and landmark"
              disabled={busy}
              aria-invalid={!!fieldErrors.address}
            />
            <FieldError message={fieldErrors.address} />
          </label>
        </div>
      </div>

      {/* AVAILABLE COUPONS */}
      <div className="mt-4 border-t border-sand pt-4">
        <h3 className="text-xs font-semibold text-cocoa">
          Available Offers
        </h3>

        {couponsLoading && (
          <p className="mt-2 text-[10px] text-stone-500">
            Loading available offers...
          </p>
        )}

        {couponsError && (
          <p className="mt-2 text-[10px] text-red-600">
            {couponsError}
          </p>
        )}

        {!couponsLoading && !couponsError && coupons.length === 0 && (
          <p className="mt-2 text-[10px] text-stone-500">
            No offers available right now.
          </p>
        )}

        <div className="mt-2 grid gap-2">
          {coupons.map((coupon) => (
            <div
              key={coupon.code}
              className="rounded-lg border border-sand bg-white p-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-[10px] font-bold text-cocoa">
                    {coupon.code}
                  </p>

                  <p className="mt-0.5 text-sm font-bold text-green-700">
                    {getDiscountLabel(coupon)}
                  </p>

                  <p className="text-[9px] text-stone-500">
                    Minimum order: {formatPrice(coupon.min_order_amount)}
                  </p>

                  {coupon.max_discount != null && (
                    <p className="text-[9px] text-stone-500">
                      Maximum discount: {formatPrice(coupon.max_discount)}
                    </p>
                  )}

                  {coupon.expires_at && (
                    <p className="mt-0.5 text-[9px] text-stone-500">
                      Valid until:{' '}
                      {new Date(coupon.expires_at).toLocaleDateString('en-IN')}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => selectOffer(coupon.code)}
                  disabled={couponBusy || !!appliedCoupon || busy}
                  className="btn-primary shrink-0 px-3 py-2 text-[10px] disabled:opacity-50"
                >
                  {appliedCoupon === coupon.code ? 'Applied' : 'Use Offer'}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* MANUAL COUPON */}
        <div className="mt-3">
          <p className="mb-2 text-[10px] font-semibold text-cocoa">
            Have another coupon code?
          </p>

          <div className="flex gap-2">
            <input
              type="text"
              value={couponCode}
              onChange={(e) => {
                setCouponCode(e.target.value.toUpperCase())
                setAppliedCoupon('')
                setCouponError('')
                setCouponMessage('')
              }}
              placeholder="Enter coupon code"
              disabled={couponBusy || !!appliedCoupon || busy}
              className="field h-9 min-w-0 flex-1 px-3 text-xs"
            />

            {!appliedCoupon ? (
              <button
                type="button"
                onClick={() => applyCoupon()}
                disabled={couponBusy || !couponCode.trim() || busy}
                className="btn-primary px-3 py-2 text-[10px] disabled:opacity-50"
              >
                {couponBusy ? 'Applying...' : 'Apply'}
              </button>
            ) : (
              <button
                type="button"
                onClick={removeCoupon}
                disabled={busy}
                className="btn-primary px-3 py-2 text-[10px]"
              >
                Remove
              </button>
            )}
          </div>

          <div className="mt-1 min-h-[18px]">
            {couponError && (
              <p className="text-[10px] text-red-600">
                {couponError}
              </p>
            )}

            {couponMessage && (
              <p className="text-[10px] text-green-700">
                {couponMessage}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
