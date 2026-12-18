
import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

import {
  ArrowLeft,
  Upload,
  Save,
  LoaderCircle,
  Info,
  Check,
  AlertTriangle,
  X
} from 'lucide-react'

import {
  getCategories,
  getAdminProduct,
  updateAdminProduct,
  uploadAdminImage
} from '../../services/api'

export default function EditProduct() {
  const { id } = useParams()
  const navigate = useNavigate()

  const successTimer = useRef(null)

  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const [image, setImage] = useState(null)
  const [preview, setPreview] = useState('')
  const [existingImageUrl, setExistingImageUrl] = useState('')

  const [touched, setTouched] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [imageTouched, setImageTouched] = useState(false)

  const [showConfirm, setShowConfirm] = useState(false)

  const [form, setForm] = useState({
    name: '',
    category_id: '',
    description: '',
    ingredients: '',
    price: '',
    mrp: '',
    weight: '',
    weight_unit: 'g',
    spice_level: '',
    stock_quantity: '',
    is_bestseller: false,
    is_active: true
  })

  // PARSE EXISTING WEIGHT

  function parseWeight(value) {
    const match = String(value || '')
      .trim()
      .match(/^(\d+(?:\.\d+)?)\s*(kg|g)?$/i)

    if (!match) {
      return {
        weight: '',
        weight_unit: 'g'
      }
    }

    return {
      weight: match[1],
      weight_unit: (match[2] || 'g').toLowerCase()
    }
  }

  // LOAD PRODUCT AND CATEGORIES

  useEffect(() => {
    let isMounted = true

    async function loadData() {
      try {
        const token = localStorage.getItem('nattu-admin-token')

        if (!token) {
          navigate('/admin')
          return
        }

        // Fetch the individual product through the admin API.
        // This API returns both active and inactive products.

        const [productData, categoryData] = await Promise.all([
          getAdminProduct(id, token),
          getCategories()
        ])

        if (!isMounted) return

        setCategories(categoryData)

        const product = productData

        if (!product || !product.id) {
          throw new Error(
            'Product not found. Please check the admin product API.'
          )
        }

        const parsedWeight = parseWeight(product.weight)
        const isActive = product.is_active ?? true

        setForm({
          name: product.name || '',
          category_id: product.category_id || '',
          description: product.description || '',
          ingredients: product.ingredients || '',
          price: product.price ?? '',
          mrp: product.mrp ?? '',
          weight: parsedWeight.weight,
          weight_unit: parsedWeight.weight_unit,
          spice_level:
            product.spice_level === 'hot'
              ? 'spicy'
              : product.spice_level || '',
          stock_quantity: product.stock_quantity ?? '',
          is_bestseller: isActive
            ? product.is_bestseller ?? false
            : false,
          is_active: isActive
        })

        const productImage = product.image_url || ''

        setExistingImageUrl(productImage)
        setPreview(productImage)

      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Unable to load product.')
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    loadData()

    return () => {
      isMounted = false

      if (successTimer.current) {
        clearTimeout(successTimer.current)
      }
    }
  }, [id, navigate])

  // IMAGE PREVIEW

  useEffect(() => {
    if (!image) {
      setPreview(existingImageUrl)
      return
    }

    const imageUrl = URL.createObjectURL(image)
    setPreview(imageUrl)

    return () => URL.revokeObjectURL(imageUrl)
  }, [image, existingImageUrl])

  // VALIDATION

  function validateForm() {
    const errors = {}

    if (!form.name.trim()) {
      errors.name = 'Please enter the product name.'
    }

    if (!form.category_id) {
      errors.category_id = 'Please select a product category.'
    }

    if (!form.description.trim()) {
      errors.description = 'Please enter the product description.'
    }

    if (!form.ingredients.trim()) {
      errors.ingredients = 'Please enter the product ingredients.'
    }

    if (
      form.price === '' ||
      !Number.isFinite(Number(form.price)) ||
      Number(form.price) <= 0
    ) {
      errors.price = 'Please enter a valid selling price.'
    }

    if (
      form.mrp === '' ||
      !Number.isFinite(Number(form.mrp)) ||
      Number(form.mrp) <= 0
    ) {
      errors.mrp = 'Please enter a valid MRP.'
    } else if (
      form.price !== '' &&
      Number(form.mrp) < Number(form.price)
    ) {
      errors.mrp =
        'MRP must be greater than or equal to the selling price.'
    }

    if (
      form.weight === '' ||
      !Number.isFinite(Number(form.weight)) ||
      Number(form.weight) <= 0
    ) {
      errors.weight = 'Please enter a valid weight.'
    }

    if (!['g', 'kg'].includes(form.weight_unit)) {
      errors.weight_unit = 'Please select g or kg.'
    }

    if (
      form.stock_quantity === '' ||
      !Number.isInteger(Number(form.stock_quantity)) ||
      Number(form.stock_quantity) < 0
    ) {
      errors.stock_quantity =
        'Please enter a valid stock quantity. Zero is allowed.'
    }

    if (!form.spice_level) {
      errors.spice_level = 'Please select a spice level.'
    }

    if (!image && !existingImageUrl) {
      errors.image = 'Please upload a product image.'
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

  // INPUT STYLES

  const inputClass = field => `
    w-full rounded-lg border bg-white px-3 py-2
    text-xs text-[#3E3025] outline-none transition
    ${
      isInvalid(field)
        ? 'border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/10'
        : 'border-[#E8DED2] focus:border-[#98704D] focus:ring-2 focus:ring-[#98704D]/10'
    }
  `

  const labelClass =
    'mb-1.5 block text-xs font-semibold text-[#574333]'

  const errorTextClass =
    'mt-1 text-[10px] text-red-600'

  // INPUT CHANGE

  function handleChange(e) {
    const { name, value, type, checked } = e.target

    setForm(prev => {
      const updatedValue = type === 'checkbox' ? checked : value

      if (name === 'is_active' && !checked) {
        return {
          ...prev,
          is_active: false,
          is_bestseller: false
        }
      }

      return {
        ...prev,
        [name]: updatedValue
      }
    })

    setError('')
  }

  function handleBlur(e) {
    const { name } = e.target

    setTouched(prev => ({
      ...prev,
      [name]: true
    }))
  }

  // IMAGE UPLOAD

  function handleImageChange(e) {
    const file = e.target.files?.[0]

    setImageTouched(true)

    if (!file) return

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ]

    if (!allowedTypes.includes(file.type)) {
      setError('Please select a JPG, PNG or WEBP image.')
      e.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must not exceed 5 MB.')
      e.target.value = ''
      return
    }

    setError('')
    setImage(file)
  }

  function handleRemoveImage() {
    setImage(null)
    setImageTouched(true)
  }

  // CREATE SLUG

  function createSlug(value) {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
  }

  // SUBMIT FORM

  function handleSubmit(e) {
    e.preventDefault()

    setSubmitted(true)

    setTouched({
      name: true,
      category_id: true,
      description: true,
      ingredients: true,
      price: true,
      mrp: true,
      weight: true,
      weight_unit: true,
      spice_level: true,
      stock_quantity: true
    })

    setImageTouched(true)
    setError('')

    const errors = validateForm()

    if (Object.keys(errors).length > 0) {
      setError('Please fill in all mandatory fields correctly.')
      return
    }

    setShowConfirm(true)
  }

  // CONFIRM AND UPDATE PRODUCT

  async function confirmUpdateProduct() {
    setShowConfirm(false)

    const token = localStorage.getItem('nattu-admin-token')

    if (!token) {
      navigate('/admin')
      return
    }

    setSaving(true)
    setError('')
    setSuccess(false)

    try {
      let imageUrl = existingImageUrl || null

      if (image) {
        const uploadResult = await uploadAdminImage(image, token)

        imageUrl = uploadResult?.image_url

        if (!imageUrl) {
          throw new Error(
            'Image upload completed, but the image URL was not returned.'
          )
        }
      }

      const payload = {
        name: form.name.trim(),
        slug: createSlug(form.name),
        category_id: form.category_id,
        description: form.description.trim(),
        ingredients: form.ingredients.trim(),
        price: Number(form.price),
        mrp: Number(form.mrp),
        weight: `${form.weight.trim()} ${form.weight_unit}`,
        spice_level: form.spice_level,
        stock_quantity: Number(form.stock_quantity),
        image_url: imageUrl,

        is_bestseller: form.is_active
          ? form.is_bestseller
          : false,

        is_active: form.is_active
      }

      await updateAdminProduct(id, payload, token)

      setExistingImageUrl(imageUrl)
      setImage(null)

      const updateTime = Date.now().toString()

      localStorage.setItem('nattu-products-updated', updateTime)

      window.dispatchEvent(
        new Event('nattu-products-updated')
      )

      setSuccess(true)

      successTimer.current = setTimeout(() => {
        navigate('/admin/dashboard/products')
      }, 5000)

    } catch (err) {
      setError(err.message || 'Unable to update product.')
    } finally {
      setSaving(false)
    }
  }

  // INFO TOOLTIP

  const InfoTip = ({ text }) => (
    <span className="group relative ml-1 inline-flex align-middle">
      <Info
        size={14}
        className="cursor-help text-[#A47745]"
      />

      <span className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-2 w-56 -translate-x-1/2 rounded-lg bg-[#3E3025] px-3 py-2 text-[11px] font-normal leading-5 text-white opacity-0 shadow-lg transition group-hover:opacity-100 group-focus-within:opacity-100">
        {text}
      </span>
    </span>
  )

  // LOADING

  if (loading) {
    return (
      <div className="mt-4 text-center text-xs text-[#8B7866]">
        Loading product details...
      </div>
    )
  }

  return (
    <div className="mt-4 text-xs">

      {/* PAGE HEADER */}

      <div className="mb-4 flex items-center gap-3">

        <button
          type="button"
          onClick={() => navigate('/admin/dashboard/products')}
          className="rounded-lg border border-[#DCCBB9] p-2 text-[#6B4B32] transition hover:bg-[#FAF7F2]"
          title="Back to Product List"
        >
          <ArrowLeft size={15} />
        </button>

        <div>
          <h2 className="text-xs font-bold text-[#3E3025]">
            Edit Product
          </h2>

          <p className="mt-1 text-xs text-[#8B7866]">
            Update your product information. All fields are mandatory.
          </p>
        </div>

      </div>

      {/* GENERAL ERROR */}

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">

          {/* PRODUCT INFORMATION */}

          <div className="space-y-4 rounded-xl border border-[#EDE3D7] bg-white p-4 shadow-sm xl:col-span-2">

            <h3 className="border-b border-[#F0E8DF] pb-2 text-xs font-bold text-[#3E3025]">
              Product Information
            </h3>

            {/* PRODUCT NAME */}

            <div>
              <label className={labelClass}>
                Product Name *
              </label>

              <input
                className={inputClass('name')}
                name="name"
                value={form.name}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="Example: Sambar masala powder"
                aria-invalid={isInvalid('name')}
              />

              {isInvalid('name') && (
                <p className={errorTextClass}>
                  {validationErrors.name}
                </p>
              )}
            </div>

            {/* CATEGORY */}

            <div>
              <label className={labelClass}>
                Category *
              </label>

              <select
                className={inputClass('category_id')}
                name="category_id"
                value={form.category_id}
                onChange={handleChange}
                onBlur={handleBlur}
                aria-invalid={isInvalid('category_id')}
              >
                <option value="">Select category</option>

                {categories.map(category => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>

              {isInvalid('category_id') && (
                <p className={errorTextClass}>
                  {validationErrors.category_id}
                </p>
              )}
            </div>

            {/* DESCRIPTION */}

            <div>
              <label className={labelClass}>
                Description *
                <InfoTip text="Write a short explanation of your product, its taste, aroma, benefits and how customers can use it." />
              </label>

              <textarea
                className={inputClass('description')}
                name="description"
                value={form.description}
                onChange={handleChange}
                onBlur={handleBlur}
                rows="3"
                placeholder="Describe your product..."
                aria-invalid={isInvalid('description')}
              />

              {isInvalid('description') && (
                <p className={errorTextClass}>
                  {validationErrors.description}
                </p>
              )}
            </div>

            {/* INGREDIENTS */}

            <div>
              <label className={labelClass}>
                Ingredients *
                <InfoTip text="List the ingredients used to prepare this product. For example: Red chilli, coriander seeds, cumin and turmeric." />
              </label>

              <textarea
                className={inputClass('ingredients')}
                name="ingredients"
                value={form.ingredients}
                onChange={handleChange}
                onBlur={handleBlur}
                rows="2"
                placeholder="Example: Chilli, coriander, cumin..."
                aria-invalid={isInvalid('ingredients')}
              />

              {isInvalid('ingredients') && (
                <p className={errorTextClass}>
                  {validationErrors.ingredients}
                </p>
              )}
            </div>

            {/* PRICE, WEIGHT AND STOCK */}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

              {/* SELLING PRICE */}

              <div className="min-w-0">
                <label className={labelClass}>
                  Selling Price (₹) *
                </label>

                <input
                  className={`${inputClass('price')} h-[38px]`}
                  type="number"
                  name="price"
                  value={form.price}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  min="0.01"
                  step="0.01"
                  placeholder="150"
                  aria-invalid={isInvalid('price')}
                />

                {isInvalid('price') && (
                  <p className={errorTextClass}>
                    {validationErrors.price}
                  </p>
                )}
              </div>

              {/* MRP */}

              <div className="min-w-0">
                <label className={labelClass}>
                  MRP (₹) *
                </label>

                <input
                  className={`${inputClass('mrp')} h-[38px]`}
                  type="number"
                  name="mrp"
                  value={form.mrp}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  min="0.01"
                  step="0.01"
                  placeholder="180"
                  aria-invalid={isInvalid('mrp')}
                />

                {isInvalid('mrp') && (
                  <p className={errorTextClass}>
                    {validationErrors.mrp}
                  </p>
                )}
              </div>

              {/* WEIGHT */}

              <div className="min-w-0">
                <label className={labelClass}>
                  Weight *
                </label>

                <div className="grid h-[38px] grid-cols-[minmax(0,1fr)_76px] gap-2">

                  <input
                    className={`${inputClass('weight')} h-[38px] min-w-0`}
                    type="number"
                    name="weight"
                    value={form.weight}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    min="0.01"
                    step="0.01"
                    placeholder="100"
                    aria-invalid={isInvalid('weight')}
                  />

                  <select
                    className={`${inputClass('weight_unit')} h-[38px] min-w-0 px-2`}
                    name="weight_unit"
                    value={form.weight_unit}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    aria-invalid={isInvalid('weight_unit')}
                    aria-label="Weight unit"
                  >
                    <option value="g">g</option>
                    <option value="kg">kg</option>
                  </select>

                </div>

                {isInvalid('weight') && (
                  <p className={errorTextClass}>
                    {validationErrors.weight}
                  </p>
                )}

                {isInvalid('weight_unit') && (
                  <p className={errorTextClass}>
                    {validationErrors.weight_unit}
                  </p>
                )}
              </div>

              {/* STOCK QUANTITY */}

              <div className="min-w-0">
                <label className={labelClass}>
                  Stock Quantity *
                </label>

                <input
                  className={`${inputClass('stock_quantity')} h-[38px]`}
                  type="number"
                  name="stock_quantity"
                  value={form.stock_quantity}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  min="0"
                  step="1"
                  placeholder="Enter stock quantity"
                  aria-invalid={isInvalid('stock_quantity')}
                />

                {isInvalid('stock_quantity') && (
                  <p className={errorTextClass}>
                    {validationErrors.stock_quantity}
                  </p>
                )}

                <p className="mt-1 text-[10px] text-[#9B8A79]">
                  Enter available quantity. Zero is allowed.
                </p>
              </div>

            </div>

            {/* SPICE LEVEL */}

            <div>
              <label className={labelClass}>
                Spice Level *
              </label>

              <select
                className={inputClass('spice_level')}
                name="spice_level"
                value={form.spice_level}
                onChange={handleChange}
                onBlur={handleBlur}
                aria-invalid={isInvalid('spice_level')}
              >
                <option value="">Select spice level</option>
                <option value="mild">Mild</option>
                <option value="medium">Medium</option>
                <option value="spicy">Spicy</option>
              </select>

              {isInvalid('spice_level') && (
                <p className={errorTextClass}>
                  {validationErrors.spice_level}
                </p>
              )}
            </div>

            {/* ACTION BUTTONS */}

            <div className="flex flex-col-reverse gap-2 border-t border-[#F0E8DF] pt-4 sm:flex-row sm:justify-end">

              <button
                type="button"
                onClick={() => navigate('/admin/dashboard/products')}
                className="rounded-lg border border-[#DCCBB9] px-5 py-2 text-xs font-semibold text-[#574333] hover:bg-[#F5EFE8]"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving || success}
                className={`flex items-center justify-center gap-2 rounded-lg px-5 py-2 text-xs font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-80 ${
                  success
                    ? 'bg-green-600'
                    : 'bg-[#765238] hover:bg-[#5E402B]'
                }`}
              >
                {saving ? (
                  <>
                    <LoaderCircle size={14} className="animate-spin" />
                    Updating...
                  </>
                ) : success ? (
                  <>
                    <Check size={13} />
                    <span className="text-[10px]">
                      Updated successfully
                    </span>
                  </>
                ) : (
                  <>
                    <Save size={14} />
                    Update Product
                  </>
                )}
              </button>

            </div>

          </div>

          {/* IMAGE AND SETTINGS */}

          <div className="space-y-4">

            {/* PRODUCT IMAGE */}

            <div className="rounded-xl border border-[#EDE3D7] bg-white p-4 shadow-sm">

              <h3 className="mb-3 text-xs font-bold text-[#3E3025]">
                Product Image *
              </h3>

              <label
                className={`flex min-h-40 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-lg border-2 border-dashed p-3 text-center transition ${
                  (submitted || imageTouched) && !image && !existingImageUrl
                    ? 'border-red-500 bg-red-50'
                    : 'border-[#DCCBB9] bg-[#FAF7F2] hover:border-[#98704D]'
                }`}
              >

                {preview ? (
                  <img
                    src={preview}
                    alt="Product preview"
                    className="h-36 w-full rounded-lg object-contain"
                  />
                ) : (
                  <>
                    <Upload
                      size={24}
                      className="mb-2 text-[#98704D]"
                    />

                    <span className="text-xs font-semibold text-[#574333]">
                      Click to upload image *
                    </span>

                    <span className="mt-1 text-xs text-[#9B8A79]">
                      JPG, PNG or WEBP
                    </span>

                    <span className="mt-1 text-[10px] text-[#9B8A79]">
                      Maximum size: 5 MB
                    </span>
                  </>
                )}

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                  className="hidden"
                />

              </label>

              {(submitted || imageTouched) && !image && !existingImageUrl && (
                <p className={errorTextClass}>
                  Please upload a product image.
                </p>
              )}

              {(image ? preview : existingImageUrl) && (
                <p className="mt-2 break-all text-[10px] leading-4 text-[#766451]">
                  {image ? image.name : existingImageUrl}
                </p>
              )}

              {preview && (
                <p className="mt-2 text-[10px] text-[#8B7866]">
                  {image
                    ? 'New image selected.'
                    : 'Current product image. Upload another image to replace it.'}
                </p>
              )}

              {image && (
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="mt-2 text-xs font-medium text-red-600"
                >
                  Remove new image
                </button>
              )}

            </div>

            {/* PRODUCT SETTINGS */}

            <div className="rounded-xl border border-[#EDE3D7] bg-white p-4 shadow-sm">

              <h3 className="mb-3 text-xs font-bold text-[#3E3025]">
                Product Settings
              </h3>

              {/* ACTIVE PRODUCT */}

              <label className="flex items-center gap-2 text-xs text-[#574333]">

                <input
                  type="checkbox"
                  name="is_active"
                  checked={form.is_active}
                  onChange={handleChange}
                  className="h-4 w-4 accent-[#98704D]"
                />

                Active Product

              </label>

              <p className="mt-1 ml-6 text-[10px] leading-4 text-[#9B8A79]">
                {form.is_active
                  ? 'Active — this product is visible to customers.'
                  : 'Inactive — hidden from customers but kept in your Admin Product List.'}
              </p>

              {/* BESTSELLER - ONLY WHEN ACTIVE */}

              {form.is_active && (
                <div className="mt-4 border-t border-[#F0E8DF] pt-3">

                  <label className="flex items-center gap-2 text-xs text-[#574333]">

                    <input
                      type="checkbox"
                      name="is_bestseller"
                      checked={form.is_bestseller}
                      onChange={handleChange}
                      className="h-4 w-4 accent-[#98704D]"
                    />

                    Mark as Bestseller

                  </label>

                  <p className="mt-1 ml-6 text-[10px] leading-4 text-[#9B8A79]">
                    Show this active product in the customer's Best Sellers section.
                  </p>

                </div>
              )}

            </div>

          </div>

        </div>

      </form>

      {/* PRODUCT SETTINGS CONFIRMATION */}

      {showConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4">

          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="product-confirm-title"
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
                  id="product-confirm-title"
                  className="text-sm font-bold text-[#3E3025]"
                >
                  Check Product Settings
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setShowConfirm(false)}
                className="rounded-md p-1 text-[#8B7866] hover:bg-[#F5EFE8]"
                aria-label="Close confirmation"
              >
                <X size={17} />
              </button>

            </div>

            <p className="text-xs leading-5 text-[#766451]">
              {form.is_active
                ? 'This product will remain visible to customers.'
                : 'This product will be hidden from customers but will remain in your Admin Product List.'}

              {' '}

              {form.is_active && form.is_bestseller
                ? 'It will also appear in the Best Sellers section.'
                : 'It will not appear in the Best Sellers section.'}

              {' '}Do you want to continue?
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
                onClick={confirmUpdateProduct}
                disabled={saving}
                className="rounded-lg bg-[#765238] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#5E402B] disabled:opacity-60"
              >
                OK, Continue
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  )
}
