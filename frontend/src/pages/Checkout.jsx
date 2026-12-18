
// import { useEffect, useState } from 'react'
// import { useNavigate } from 'react-router-dom'
// import { useCart } from '../context/CartContext'

// import {
//   placeOrder,
//   validateCoupon,
//   getAvailableCoupons
// } from '../services/api'

// export default function Checkout() {
//   const { items, total, clearCart } = useCart()
//   const navigate = useNavigate()

//   const [form, setForm] = useState({
//     customer_name: '',
//     phone: '',
//     email: '',
//     address: '',
//     city: '',
//     pincode: ''
//   })

//   const [fieldErrors, setFieldErrors] = useState({})
//   const [formMessage, setFormMessage] = useState('')

//   const [coupons, setCoupons] = useState([])
//   const [couponsLoading, setCouponsLoading] = useState(true)
//   const [couponsError, setCouponsError] = useState('')

//   const [couponCode, setCouponCode] = useState('')
//   const [appliedCoupon, setAppliedCoupon] = useState('')
//   const [discountAmount, setDiscountAmount] = useState(0)

//   const [couponError, setCouponError] = useState('')
//   const [couponMessage, setCouponMessage] = useState('')
//   const [couponBusy, setCouponBusy] = useState(false)

//   const [busy, setBusy] = useState(false)

//   const finalTotal = Math.max(
//     Number(total) - discountAmount,
//     0
//   )

//   // LOAD AVAILABLE COUPONS
//   useEffect(() => {
//     async function loadCoupons() {
//       try {
//         const result = await getAvailableCoupons()
//         setCoupons(Array.isArray(result) ? result : [])
//       } catch (err) {
//         setCouponsError(err.message || 'Unable to load offers.')
//       } finally {
//         setCouponsLoading(false)
//       }
//     }

//     loadCoupons()
//   }, [])

//   // FORM INPUT CHANGE
//   const change = (e) => {
//     const { name, value } = e.target

//     setForm((prev) => ({
//       ...prev,
//       [name]: value
//     }))

//     setFieldErrors((prev) => ({
//       ...prev,
//       [name]: ''
//     }))

//     setFormMessage('')
//   }

//   // VALIDATE FORM
//   function validateForm() {
//     const errors = {}

//     if (!form.customer_name.trim()) {
//       errors.customer_name = 'Full name is required.'
//     } else if (form.customer_name.trim().length < 2) {
//       errors.customer_name = 'Enter a valid full name.'
//     }

//     const phone = form.phone.replace(/[\s-]/g, '')

//     if (!phone.trim()) {
//       errors.phone = 'Phone number is required.'
//     } else if (!/^(?:\+91)?[6-9]\d{9}$/.test(phone)) {
//       errors.phone = 'Enter a valid 10-digit phone number.'
//     }

//     if (!form.email.trim()) {
//       errors.email = 'Email address is required.'
//     } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
//       errors.email = 'Enter a valid email address.'
//     }

//     if (!form.address.trim()) {
//       errors.address = 'Full delivery address is required.'
//     } else if (form.address.trim().length < 5) {
//       errors.address = 'Enter a complete delivery address.'
//     }

//     if (!form.city.trim()) {
//       errors.city = 'City is required.'
//     }

//     // PIN CODE VALIDATION
//     const pincode = form.pincode.trim()

//     if (!pincode) {
//       errors.pincode = 'PIN code is required.'
//     } else if (!/^[1-9][0-9]{5}$/.test(pincode)) {
//       errors.pincode = 'Enter a valid 6-digit PIN code.'
//     }

//     return errors
//   }

//   // APPLY COUPON
//   async function applyCoupon(code = couponCode) {
//     const selectedCode = code.trim().toUpperCase()

//     if (!selectedCode) {
//       setCouponError('Please enter a coupon code.')
//       return
//     }

//     if (!form.phone.trim()) {
//       setCouponError('Please enter your phone number before applying a coupon.')
//       return
//     }

//     if (Number(total) <= 0) {
//       setCouponError('Your cart is empty.')
//       return
//     }

//     setCouponBusy(true)
//     setCouponError('')
//     setCouponMessage('')

//     try {
//       const result = await validateCoupon(
//         selectedCode,
//         Number(total),
//         form.phone
//       )

//       setCouponCode(result.coupon_code)
//       setAppliedCoupon(result.coupon_code)
//       setDiscountAmount(Number(result.discount_amount))
//       setCouponMessage(result.message || 'Coupon applied successfully!')
//     } catch (err) {
//       setAppliedCoupon('')
//       setDiscountAmount(0)
//       setCouponError(err.message || 'Unable to apply coupon.')
//     } finally {
//       setCouponBusy(false)
//     }
//   }

//   // SELECT OFFER
//   function selectOffer(code) {
//     if (!form.phone.trim()) {
//       setCouponError('Please enter your phone number before applying a coupon.')
//       return
//     }

//     setCouponCode(code)
//     setCouponError('')
//     setCouponMessage('')
//     applyCoupon(code)
//   }

//   // REMOVE COUPON
//   function removeCoupon() {
//     setCouponCode('')
//     setAppliedCoupon('')
//     setDiscountAmount(0)
//     setCouponError('')
//     setCouponMessage('')
//   }

//   // FORMAT OFFER DETAILS
//   function getDiscountLabel(coupon) {
//     const type = String(coupon.discount_type).toUpperCase()

//     if (type === 'PERCENTAGE') {
//       return `${coupon.discount_value}% OFF`
//     }

//     return `₹${coupon.discount_value} OFF`
//   }

//   // PLACE ORDER
//   async function submit(e) {
//     e.preventDefault()

//     setFormMessage('')

//     if (!items.length) {
//       setFormMessage('Your cart is empty.')
//       return
//     }

//     const errors = validateForm()
//     setFieldErrors(errors)

//     if (Object.keys(errors).length > 0) {
//       setFormMessage('Please correct the highlighted fields.')
//       return
//     }

//     setBusy(true)

//     const payload = {
//       ...form,
//       customer_name: form.customer_name.trim(),
//       phone: form.phone.trim(),
//       email: form.email.trim(),
//       address: form.address.trim(),
//       city: form.city.trim(),
//       pincode: form.pincode.trim(),

//       items: items.map((item) => ({
//         product_id: item.id,
//         name: item.name,
//         quantity: item.quantity,
//         unit_price: Number(item.price),
//         weight: item.weight
//       })),

//       total_amount: Number(finalTotal.toFixed(2)),
//       coupon_code: appliedCoupon || null
//     }

//     try {
//       const order = await placeOrder(payload)

//       clearCart()

//       navigate(
//         `/order-status?order=${order.id}&phone=${encodeURIComponent(form.phone)}`
//       )
//     } catch (err) {
//       setFormMessage(err.message || 'Unable to place your order.')
//     } finally {
//       setBusy(false)
//     }
//   }

//   // INPUT STYLE
//   const inputClass = (name) =>
//     `field mt-1 h-9 w-full px-3 text-xs ${
//       fieldErrors[name]
//         ? '!border-red-500 !ring-1 !ring-red-200 focus:!border-red-500'
//         : ''
//     }`

//   // ERROR TEXT
//   const FieldError = ({ message }) => (
//     <p className="min-h-[15px] pt-1 text-[10px] leading-tight text-red-600">
//       {message || ''}
//     </p>
//   )

//   return (
//     <section className="container-shell max-w-xl py-6 sm:py-8">
//       <p className="eyebrow text-[10px]">Almost there</p>

//       <h1 className="mt-1 mb-4 font-serif text-lg text-cocoa">
//         Delivery details
//       </h1>

//       <form
//         onSubmit={submit}
//         noValidate
//         className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-1 rounded-xl bg-cream p-3 sm:p-4"
//       >
//         {/* FULL NAME */}
//         <label className="form-label text-xs">
//           Full name <span className="text-red-600">*</span>

//           <input
//             className={inputClass('customer_name')}
//             name="customer_name"
//             value={form.customer_name}
//             onChange={change}
//             placeholder="Enter your full name"
//             aria-invalid={!!fieldErrors.customer_name}
//           />

//           <FieldError message={fieldErrors.customer_name} />
//         </label>

//         {/* PHONE */}
//         <label className="form-label text-xs">
//           Phone number <span className="text-red-600">*</span>

//           <input
//             className={inputClass('phone')}
//             name="phone"
//             type="tel"
//             value={form.phone}
//             onChange={change}
//             placeholder="Enter 10-digit phone number"
//             aria-invalid={!!fieldErrors.phone}
//           />

//           <FieldError message={fieldErrors.phone} />
//         </label>

//         {/* EMAIL */}
//         <label className="form-label text-xs sm:col-span-2">
//           Email address <span className="text-red-600">*</span>

//           <input
//             className={inputClass('email')}
//             name="email"
//             type="email"
//             value={form.email}
//             onChange={change}
//             placeholder="Enter your email address"
//             aria-invalid={!!fieldErrors.email}
//           />

//           <FieldError message={fieldErrors.email} />
//         </label>

//         {/* CITY */}
//         <label className="form-label text-xs">
//           City <span className="text-red-600">*</span>

//           <input
//             className={inputClass('city')}
//             name="city"
//             value={form.city}
//             onChange={change}
//             placeholder="Enter your city"
//             aria-invalid={!!fieldErrors.city}
//           />

//           <FieldError message={fieldErrors.city} />
//         </label>

//         {/* PINCODE - MANDATORY */}
//         <label className="form-label text-xs">
//           PIN code <span className="text-red-600">*</span>

//           <input
//             className={inputClass('pincode')}
//             name="pincode"
//             type="text"
//             inputMode="numeric"
//             maxLength={6}
//             value={form.pincode}
//             onChange={(e) => {
//               const value = e.target.value.replace(/\D/g, '').slice(0, 6)

//               setForm((prev) => ({
//                 ...prev,
//                 pincode: value
//               }))

//               setFieldErrors((prev) => ({
//                 ...prev,
//                 pincode: ''
//               }))

//               setFormMessage('')
//             }}
//             placeholder="Enter 6-digit PIN code"
//             aria-invalid={!!fieldErrors.pincode}
//           />

//           <FieldError message={fieldErrors.pincode} />
//         </label>

//         {/* DELIVERY ADDRESS */}
//         <label className="form-label text-xs sm:col-span-2">
//           Full delivery address <span className="text-red-600">*</span>

//           <textarea
//             className={`field mt-1 min-h-[65px] w-full resize-y px-3 py-2 text-xs ${
//               fieldErrors.address
//                 ? '!border-red-500 !ring-1 !ring-red-200 focus:!border-red-500'
//                 : ''
//             }`}
//             name="address"
//             value={form.address}
//             onChange={change}
//             placeholder="House number, street, area and landmark"
//             aria-invalid={!!fieldErrors.address}
//           />

//           <FieldError message={fieldErrors.address} />
//         </label>

//         {/* AVAILABLE COUPONS */}
//         <div className="sm:col-span-2 mt-1 border-t border-sand pt-3 space-y-2">
//           <h3 className="text-xs font-semibold text-cocoa">
//             Available Offers
//           </h3>

//           {couponsLoading && (
//             <p className="text-[10px] text-stone-500">
//               Loading available offers...
//             </p>
//           )}

//           {couponsError && (
//             <p className="text-[10px] text-red-600">
//               {couponsError}
//             </p>
//           )}

//           {!couponsLoading && !couponsError && coupons.length === 0 && (
//             <p className="text-[10px] text-stone-500">
//               No offers available right now.
//             </p>
//           )}

//           <div className="grid gap-2">
//             {coupons.map((coupon) => (
//               <div
//                 key={coupon.code}
//                 className="rounded-lg border border-sand bg-white p-2.5"
//               >
//                 <div className="flex items-center justify-between gap-2">
//                   <div>
//                     <p className="text-[10px] font-bold text-cocoa">
//                       {coupon.code}
//                     </p>

//                     <p className="mt-0.5 text-sm font-bold text-green-700">
//                       {getDiscountLabel(coupon)}
//                     </p>

//                     <p className="text-[9px] text-stone-500">
//                       Minimum order: ₹
//                       {Number(coupon.min_order_amount).toFixed(2)}
//                     </p>

//                     {coupon.max_discount != null && (
//                       <p className="text-[9px] text-stone-500">
//                         Maximum discount: ₹
//                         {Number(coupon.max_discount).toFixed(2)}
//                       </p>
//                     )}

//                     {coupon.expires_at && (
//                       <p className="mt-0.5 text-[9px] text-stone-500">
//                         Valid until:{' '}
//                         {new Date(coupon.expires_at).toLocaleDateString('en-IN')}
//                       </p>
//                     )}
//                   </div>

//                   <button
//                     type="button"
//                     onClick={() => selectOffer(coupon.code)}
//                     disabled={couponBusy || !!appliedCoupon}
//                     className="btn-primary px-3 py-2 text-[10px] justify-center disabled:opacity-50"
//                   >
//                     {appliedCoupon === coupon.code ? 'Applied' : 'Use Offer'}
//                   </button>
//                 </div>
//               </div>
//             ))}
//           </div>

//           {/* MANUAL COUPON */}
//           <div className="pt-2 space-y-2">
//             <h3 className="text-[10px] font-semibold text-cocoa">
//               Have another coupon code?
//             </h3>

//             <div className="flex gap-2">
//               <input
//                 type="text"
//                 value={couponCode}
//                 onChange={(e) => {
//                   setCouponCode(e.target.value.toUpperCase())
//                   setAppliedCoupon('')
//                   setDiscountAmount(0)
//                   setCouponError('')
//                   setCouponMessage('')
//                 }}
//                 placeholder="Enter coupon code"
//                 disabled={couponBusy || !!appliedCoupon}
//                 className="field h-9 flex-1 px-3 text-xs"
//               />

//               {!appliedCoupon ? (
//                 <button
//                   type="button"
//                   onClick={() => applyCoupon()}
//                   disabled={couponBusy || !couponCode.trim()}
//                   className="btn-primary px-3 py-2 text-[10px] justify-center disabled:opacity-50"
//                 >
//                   {couponBusy ? 'Applying...' : 'Apply'}
//                 </button>
//               ) : (
//                 <button
//                   type="button"
//                   onClick={removeCoupon}
//                   className="btn-primary px-3 py-2 text-[10px] justify-center"
//                 >
//                   Remove
//                 </button>
//               )}
//             </div>

//             <div className="min-h-[18px]">
//               {couponError && (
//                 <p className="text-[10px] text-red-600">
//                   {couponError}
//                 </p>
//               )}

//               {couponMessage && (
//                 <p className="text-[10px] text-green-700">
//                   {couponMessage}
//                 </p>
//               )}
//             </div>
//           </div>
//         </div>

//         {/* PRICE SUMMARY */}
//         <div className="sm:col-span-2 mt-1 space-y-2 border-t border-sand pt-3">
//           <div className="flex justify-between text-[11px]">
//             <span>Subtotal</span>
//             <strong>₹{Number(total).toFixed(2)}</strong>
//           </div>

//           <div className="flex justify-between text-[11px]">
//             <span>Coupon discount</span>
//             <strong className="text-green-700">
//               - ₹{discountAmount.toFixed(2)}
//             </strong>
//           </div>

//           <div className="flex justify-between border-t border-sand pt-2 text-xs font-bold text-cocoa">
//             <span>Final total</span>
//             <strong>₹{finalTotal.toFixed(2)}</strong>
//           </div>

//           <p className="text-[9px] text-stone-500">
//             No online payment is collected. Our team will contact you to confirm your order.
//           </p>
//         </div>

//         {/* FORM MESSAGE */}
//         <div className="sm:col-span-2 min-h-[24px]">
//           {formMessage && (
//             <p className="text-[10px] text-red-600">
//               {formMessage}
//             </p>
//           )}
//         </div>

//         {/* PLACE ORDER */}
//         <button
//           type="submit"
//           disabled={busy || !items.length}
//           className="btn-primary sm:col-span-2 w-full justify-center py-2.5 text-xs disabled:opacity-50"
//         >
//           {busy ? 'Placing order...' : 'Place order'}
//         </button>
//       </form>
//     </section>
//   )
// }
