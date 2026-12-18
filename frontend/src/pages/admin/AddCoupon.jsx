
import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'

import {
  ArrowLeft,
  Save,
  TicketPercent,
  Check,
  LoaderCircle,
  AlertTriangle,
  X
} from 'lucide-react'

import {
  getAdminCoupons,
  createAdminCoupon,
  updateAdminCoupon
} from '../../services/api'

export default function AddCoupon() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const successTimer = useRef(null)

  const editId = searchParams.get('edit')
  const isEditing = Boolean(editId)

  const token = localStorage.getItem('nattu-admin-token')

  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const [error, setError] = useState('')
  const [touched, setTouched] = useState({})
  const [submitted, setSubmitted] = useState(false)

  const [showConfirm, setShowConfirm] = useState(false)

  const [form, setForm] = useState({
    code: '',
    discount_type: '',
    discount_value: '',
    min_order_amount: '',
    max_discount_amount: '',
    // usage_limit: '',
    expires_at: '',
    is_active: true
  })

  // ---------------- FETCH COUPON ----------------

  useEffect(() => {
    if (isEditing) {
      fetchCoupon()
    }

    return () => {
      if (successTimer.current) {
        clearTimeout(successTimer.current)
      }
    }
  }, [editId])

  const fetchCoupon = async () => {
    try {
      setLoading(true)
      setError('')

      if (!token) {
        throw new Error('Please login again.')
      }

      const coupons = await getAdminCoupons(token)

      const coupon = coupons.find(
        item => String(item.id) === String(editId)
      )

      if (!coupon) {
        setError('Coupon not found.')
        return
      }

      setForm({
        code: coupon.code || '',
        discount_type: coupon.discount_type || '',
        discount_value: coupon.discount_value ?? '',
        min_order_amount: coupon.min_order_amount ?? '',
        max_discount_amount: coupon.max_discount_amount ?? '',
        // usage_limit: coupon.usage_limit ?? '',
        expires_at: coupon.expires_at
          ? new Date(
              new Date(coupon.expires_at).getTime() -
              new Date(coupon.expires_at).getTimezoneOffset() * 60000
            ).toISOString().slice(0, 16)
          : '',
        is_active: coupon.is_active ?? true
      })

    } catch (err) {
      setError(err.message || 'Failed to load coupon.')
    } finally {
      setLoading(false)
    }
  }

  // ---------------- VALIDATION ----------------

  function validateForm() {
    const errors = {}

    if (!form.code.trim()) {
      errors.code = 'Please enter the coupon code.'
    } else if (!/^[A-Za-z0-9_-]+$/.test(form.code.trim())) {
      errors.code = 'Use only letters, numbers, hyphens or underscores.'
    }

    if (
      !form.discount_type ||
      !['percentage', 'fixed'].includes(form.discount_type)
    ) {
      errors.discount_type = 'Please select a valid discount type.'
    }

    const discountValue = Number(form.discount_value)

    if (
      form.discount_value === '' ||
      !Number.isFinite(discountValue) ||
      discountValue <= 0
    ) {
      errors.discount_value =
        'Please enter a valid discount value greater than zero.'
    } else if (
      form.discount_type === 'percentage' &&
      discountValue > 100
    ) {
      errors.discount_value =
        'Percentage discount cannot exceed 100%.'
    }

    const minOrder = Number(form.min_order_amount)

    if (
      form.min_order_amount === '' ||
      !Number.isFinite(minOrder) ||
      minOrder < 0
    ) {
      errors.min_order_amount =
        'Please enter a valid minimum order amount.'
    }

    const maxDiscount = Number(form.max_discount_amount)

    // if (
    //   form.max_discount_amount === '' ||
    //   !Number.isFinite(maxDiscount) ||
    //   maxDiscount <= 0
    // ) {
    //   errors.max_discount_amount =
    //     'Please enter a valid maximum discount greater than zero.'
    // }

    // const usageLimit = Number(form.usage_limit)

    // if (
    //   form.usage_limit === '' ||
    //   !Number.isInteger(usageLimit) ||
    //   usageLimit <= 0
    // ) {
    //   errors.usage_limit =
    //     'Please enter a valid usage limit greater than zero.'
    // }

    if (!form.expires_at) {
      errors.expires_at = 'Please select an expiry date.'
    } else if (
      new Date(form.expires_at).getTime() <= Date.now()
    ) {
      errors.expires_at = 'Expiry date must be in the future.'
    }

    return errors
  }

  const validationErrors = validateForm()

  function isInvalid(field) {
    return (
      (submitted || touched[field]) &&
      Boolean(validationErrors[field])
    )
  }

  // ---------------- INPUT STYLES ----------------

  const inputClass = field => `
    w-full rounded-lg border bg-white px-3 py-2
    text-xs text-[#3E3025] outline-none transition
    ${
      isInvalid(field)
        ? 'border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/10'
        : 'border-[#E8DED2] focus:border-[#98704D] focus:ring-2 focus:ring-[#98704D]/10'
    }
    disabled:cursor-not-allowed disabled:bg-gray-50
  `

  const labelClass =
    'mb-1.5 block text-xs font-semibold text-[#574333]'

  const errorTextClass =
    'mt-1 text-[10px] text-red-600'

  // ---------------- INPUT CHANGE ----------------

  const handleChange = e => {
    const { name, value, type, checked } = e.target

    setForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))

    setError('')
  }

  const handleBlur = e => {
    const { name } = e.target

    setTouched(prev => ({
      ...prev,
      [name]: true
    }))
  }

  // ---------------- SUBMIT FORM ----------------
  // Validate first, then ask for confirmation.

  const handleSubmit = e => {
    e.preventDefault()

    setSubmitted(true)

    setTouched({
      code: true,
      discount_type: true,
      discount_value: true,
      min_order_amount: true,
      max_discount_amount: true,
      // usage_limit: true,
      expires_at: true
    })

    setError('')

    const errors = validateForm()

    if (Object.keys(errors).length > 0) {
      return
    }

    if (!token) {
      setError('Please login again.')
      return
    }

    setShowConfirm(true)
  }

  // ---------------- CONFIRM AND SAVE COUPON ----------------

  const confirmSaveCoupon = async () => {
    if (!token) {
      setShowConfirm(false)
      setError('Please login again.')
      return
    }

    if (successTimer.current) {
      clearTimeout(successTimer.current)
    }

    setShowConfirm(false)
    setSaving(true)
    setSaved(false)
    setError('')

    try {
      const payload = {
        code: form.code.trim().toUpperCase(),
        discount_type: form.discount_type,
        discount_value: Number(form.discount_value),
        min_order_amount: Number(form.min_order_amount),
        max_discount_amount: Number(form.max_discount_amount),
        // usage_limit: Number(form.usage_limit),
        expires_at: new Date(form.expires_at).toISOString(),
        is_active: form.is_active
      }

      if (isEditing) {
        await updateAdminCoupon(editId, payload, token)
      } else {
        await createAdminCoupon(payload, token)
      }

      setSaved(true)

      // Show success inside button for 5 seconds.

      successTimer.current = setTimeout(() => {
        navigate('/admin/dashboard/coupons')
      }, 5000)

    } catch (err) {
      setError(err.message || 'Failed to save coupon.')
    } finally {
      setSaving(false)
    }
  }

  // ---------------- LOADING ----------------

  if (loading) {
    return (
      <div className="p-6 text-xs text-gray-500">
        Loading coupon details...
      </div>
    )
  }

  // ---------------- UI ----------------

  return (
    <div className="mt-4 text-xs">

      {/* PAGE HEADER */}

      <div className="mb-4 flex items-center gap-3">

        <button
          type="button"
          onClick={() => navigate('/admin/dashboard/coupons')}
          className="rounded-lg border border-[#DCCBB9] p-2 text-[#6B4B32] transition hover:bg-[#FAF7F2]"
        >
          <ArrowLeft size={15} />
        </button>

        <div>
          <h2 className="text-xs font-bold text-[#3E3025]">
            {isEditing ? 'Edit Coupon' : 'Add Coupon'}
          </h2>

          <p className="mt-1 text-xs text-[#8B7866]">
            {isEditing
              ? 'Update your discount coupon'
              : 'Create a new discount coupon. All fields are mandatory.'}
          </p>
        </div>

      </div>

      {/* GENERAL ERROR MESSAGE */}

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700"
        >
          <div className="flex items-start gap-2">
            <span className="font-bold">!</span>
            <span>{error}</span>
          </div>
        </div>
      )}

      {/* COUPON FORM */}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-4 rounded-xl border border-[#EDE3D7] bg-white p-4 shadow-sm"
      >

        {/* SECTION HEADING */}

        <div className="flex items-center gap-2 border-b border-[#F0E8DF] pb-2 text-[#6B4B32]">
          <TicketPercent size={17} />

          <h3 className="text-xs font-bold">
            Coupon Information
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

          {/* COUPON CODE */}

          <div>
            <label className={labelClass}>
              Coupon Code *
            </label>

            <input
              name="code"
              value={form.code}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="WELCOME10"
              disabled={saving || saved}
              aria-invalid={isInvalid('code')}
              className={`${inputClass('code')} uppercase`}
            />

            {isInvalid('code') && (
              <p className={errorTextClass}>
                {validationErrors.code}
              </p>
            )}
          </div>

          {/* DISCOUNT TYPE */}

          <div>
            <label className={labelClass}>
              Discount Type *
            </label>

            <select
              name="discount_type"
              value={form.discount_type}
              onChange={handleChange}
              onBlur={handleBlur}
              disabled={saving || saved}
              aria-invalid={isInvalid('discount_type')}
              className={inputClass('discount_type')}
            >
              <option value="">
                Select discount type
              </option>

              <option value="percentage">
                Percentage (%)
              </option>

              <option value="fixed">
                Fixed Amount (₹)
              </option>
            </select>

            {isInvalid('discount_type') && (
              <p className={errorTextClass}>
                {validationErrors.discount_type}
              </p>
            )}
          </div>

          {/* DISCOUNT VALUE */}

          <div>
            <label className={labelClass}>
              Discount Value *
            </label>

            <input
              type="number"
              name="discount_value"
              value={form.discount_value}
              onChange={handleChange}
              onBlur={handleBlur}
              min="0.01"
              max={form.discount_type === 'percentage' ? '100' : undefined}
              step="0.01"
              disabled={saving || saved}
              placeholder="Enter discount value"
              aria-invalid={isInvalid('discount_value')}
              className={inputClass('discount_value')}
            />

            {isInvalid('discount_value') && (
              <p className={errorTextClass}>
                {validationErrors.discount_value}
              </p>
            )}
          </div>

          {/* MINIMUM ORDER */}

          <div>
            <label className={labelClass}>
              Minimum Order Amount (₹) *
            </label>

            <input
              type="number"
              name="min_order_amount"
              value={form.min_order_amount}
              onChange={handleChange}
              onBlur={handleBlur}
              min="0"
              step="0.01"
              disabled={saving || saved}
              placeholder="Enter minimum order amount"
              aria-invalid={isInvalid('min_order_amount')}
              className={inputClass('min_order_amount')}
            />

            {isInvalid('min_order_amount') && (
              <p className={errorTextClass}>
                {validationErrors.min_order_amount}
              </p>
            )}
          </div>

          {/* MAXIMUM DISCOUNT */}

          <div>
            <label className={labelClass}>
              Maximum Discount (₹) 
            </label>

            <input
              type="number"
              name="max_discount_amount"
              value={form.max_discount_amount}
              onChange={handleChange}
              onBlur={handleBlur}
              min="0.01"
              step="0.01"
              disabled={saving || saved}
              placeholder="Enter maximum discount"
              aria-invalid={isInvalid('max_discount_amount')}
              className={inputClass('max_discount_amount')}
            />

            {isInvalid('max_discount_amount') && (
              <p className={errorTextClass}>
                {validationErrors.max_discount_amount}
              </p>
            )}
          </div>

          {/* USAGE LIMIT */}

          {/* <div>
            <label className={labelClass}>
              Usage Limit *
            </label>

            <input
              type="number"
              name="usage_limit"
              value={form.usage_limit}
              onChange={handleChange}
              onBlur={handleBlur}
              min="1"
              step="1"
              disabled={saving || saved}
              placeholder="Enter usage limit"
              aria-invalid={isInvalid('usage_limit')}
              className={inputClass('usage_limit')}
            />

            {isInvalid('usage_limit') && (
              <p className={errorTextClass}>
                {validationErrors.usage_limit}
              </p>
            )}
          </div> */}

          {/* EXPIRY DATE */}

          <div>
            <label className={labelClass}>
              Expiry Date *
            </label>

            <input
              type="datetime-local"
              name="expires_at"
              value={form.expires_at}
              onChange={handleChange}
              onBlur={handleBlur}
              disabled={saving || saved}
              min={new Date(
                Date.now() - new Date().getTimezoneOffset() * 60000
              ).toISOString().slice(0, 16)}
              aria-invalid={isInvalid('expires_at')}
              className={inputClass('expires_at')}
            />

            {isInvalid('expires_at') && (
              <p className={errorTextClass}>
                {validationErrors.expires_at}
              </p>
            )}
          </div>

          {/* ACTIVE COUPON */}

          <div className="flex items-center gap-2 pt-5">

            <input
              type="checkbox"
              name="is_active"
              checked={form.is_active}
              onChange={handleChange}
              id="is_active"
              disabled={saving || saved}
              className="h-4 w-4 cursor-pointer accent-[#6B4B32]"
            />

            <label
              htmlFor="is_active"
              className="cursor-pointer text-xs font-medium text-[#574333]"
            >
              Active Coupon
            </label>

          </div>

        </div>

        {/* BUTTONS */}

        <div className="flex flex-col-reverse gap-2 border-t border-[#F0E8DF] pt-4 sm:flex-row sm:justify-end">

          <button
            type="button"
            onClick={() => navigate('/admin/dashboard/coupons')}
            disabled={saving || saved}
            className="rounded-lg border border-[#DCCBB9] px-5 py-2 text-xs font-semibold text-[#574333] transition hover:bg-[#F5EFE8] disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={saving || saved}
            className={`flex min-w-[145px] items-center justify-center gap-2 rounded-lg px-5 py-2 text-xs font-semibold text-white transition disabled:cursor-not-allowed ${
              saved
                ? 'bg-green-600'
                : 'bg-[#765238] hover:bg-[#5E402B] disabled:opacity-60'
            }`}
          >
            {saving ? (
              <>
                <LoaderCircle size={15} className="animate-spin" />
                Saving...
              </>
            ) : saved ? (
              <>
                <Check size={15} />
                {isEditing ? 'Coupon Updated!' : 'Coupon Saved!'}
              </>
            ) : (
              <>
                <Save size={15} />
                {isEditing ? 'Update Coupon' : 'Save Coupon'}
              </>
            )}
          </button>

        </div>

      </form>

      {/* CONFIRMATION POPUP */}

      {showConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4">

          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="coupon-confirm-title"
            className="w-full max-w-sm rounded-xl border border-[#EDE3D7] bg-white p-5 shadow-2xl"
          >

            <div className="mb-3 flex items-center gap-3">

              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F5EFE8]">
                <AlertTriangle
                  size={20}
                  className="text-[#98704D]"
                />
              </div>

              <div className="min-w-0 flex-1">
                <h3
                  id="coupon-confirm-title"
                  className="text-sm font-bold text-[#3E3025]"
                >
                  Confirm Coupon {isEditing ? 'Update' : 'Creation'}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setShowConfirm(false)}
                className="rounded-md p-1 text-[#8B7866] transition hover:bg-[#F5EFE8]"
                aria-label="Close confirmation"
              >
                <X size={17} />
              </button>

            </div>

           <p className="text-xs text-stone-600 leading-6">
  Are you sure you want to update this coupon?
</p>

<p className="text-xs text-stone-700 mt-2">
  Coupon code:{' '}
  <span className="font-bold text-amber-900">
    {form.code.toUpperCase()}
  </span>
</p>

<p className="text-xs text-stone-600 mt-2">
  It will be saved as an{' '}
  {form.is_active ? (
    <span className="inline-flex items-center rounded-full bg-green-100 px-2 py-0.5 font-bold text-green-700">
      Active
    </span>
  ) : (
    <span className="inline-flex items-center rounded-full bg-red-100 px-2 py-0.5 font-bold text-red-700">
      Inactive
    </span>
  )}{' '}
  coupon.
</p>

<p className="text-xs text-stone-600 mt-2">
  Do you want to continue?
</p>

            <div className="mt-5 flex justify-end gap-2">

              <button
                type="button"
                onClick={() => setShowConfirm(false)}
                className="rounded-lg border border-[#DCCBB9] px-4 py-2 text-xs font-semibold text-[#574333] transition hover:bg-[#F5EFE8]"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmSaveCoupon}
                disabled={saving}
                className="flex items-center gap-2 rounded-lg bg-[#765238] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#5E402B] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? (
                  <>
                    <LoaderCircle size={13} className="animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Check size={13} />
                    OK, Continue
                  </>
                )}
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  )
}
