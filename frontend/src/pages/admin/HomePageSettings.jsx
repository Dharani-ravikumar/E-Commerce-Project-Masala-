
import { useEffect, useState } from 'react'
import {
  Save,
  Loader2,
  RefreshCw

} from 'lucide-react'

import {
  getHomePageSettings,
  updateHomePageSettings
} from '../../services/homeapi'

import {
  getCategories,
  getProducts,
  uploadAdminImage
} from '../../services/api'

import CategoriesSettings from './home-settings/CategoriesSettings'
import BestsellersSettings from './home-settings/BestsellersSettings'
import StorySettings from './home-settings/StorySettings'
import FeaturesSettings from './home-settings/FeaturesSettings'
import FooterSettings from './home-settings/FooterSettings'

const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

const initialForm = {
  categories_eyebrow: 'Find your favourite',
  categories_title: 'Shop by category',
  categories_description:
    'From everyday essentials to regional favourites, discover a blend for every meal.',
  categories_visible: true,
  category_ids: [],

  bestsellers_eyebrow: 'Loved in home kitchens',
  bestsellers_title: 'Our bestsellers',
  bestsellers_description:
    'A few much-loved blends that make everyday cooking feel special.',
  bestsellers_visible: true,
  bestseller_product_ids: [],

  story_eyebrow: 'The Nattu Masala way',
  story_title:
    'Good food begins with ingredients that feel like home.',
  story_description:
    'Inspired by the familiar aromas of a traditional kitchen, Nattu Masala celebrates honest flavours, comforting recipes and the joy of sharing a meal.',
  story_image_url: '',
  story_button_text: 'Discover our collection',
  story_button_link: '/shop',
  story_visible: true,

  features_visible: true,

  features: [
    {
      title: 'Carefully selected',
      description: 'Ingredients chosen with care',
      icon: 'Sprout'
    },
    {
      title: 'Flavour-first blends',
      description: 'Made for everyday cooking',
      icon: 'Leaf'
    },
    {
      title: 'Packed with care',
      description: 'A little goodness in every pack',
      icon: 'PackageCheck'
    }
  ],

  // Footer settings
  footer_visible: true,
  footer_customer_care_email: 'nattumasala@gmail.com',
  footer_customer_care_phone: '987876781',
  footer_working_days: 'Monday – Saturday',
  footer_working_hours: '9:00 AM – 6:00 PM',

  section_order: [
    'categories',
    'bestsellers',
    'story',
    'features'
  ]
}

// ---------------- MAIN HOMEPAGE SETTINGS ----------------

export default function HomePageSettings() {
  const [form, setForm] = useState(initialForm)

  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const [uploading, setUploading] = useState(false)
  const [uploadingCategoryId, setUploadingCategoryId] = useState(null)

  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [storyPreview, setStoryPreview] = useState('')

  const token = localStorage.getItem('nattu-admin-token')

  // ---------------- SAVE SUCCESS TIMER ----------------

  useEffect(() => {
    if (!saved) return

    const timer = setTimeout(() => {
      setSaved(false)
    }, 5000)

    return () => clearTimeout(timer)
  }, [saved])

  // ---------------- LOAD SETTINGS ----------------

  const loadSettings = async () => {
    setLoading(true)
    setError('')
    setMessage('')
    setSaved(false)

    try {
      if (!token) {
        throw new Error('Admin login required. Please log in again.')
      }

      const [settings, categoryData, productData] =
        await Promise.all([
          getHomePageSettings(token),
          getCategories(),
          getProducts()
        ])

      const loadedCategories = Array.isArray(categoryData)
        ? categoryData
        : categoryData?.items || categoryData?.categories || []

      const loadedProducts = Array.isArray(productData)
        ? productData
        : productData?.items || productData?.products || []

      setCategories(loadedCategories)
      setProducts(loadedProducts)

      setForm({
        ...initialForm,
        ...settings,

        // Footer is always enabled.
        footer_visible: true,

        category_ids: Array.isArray(settings.category_ids)
          ? settings.category_ids.map(String)
          : loadedCategories.map((category) => String(category.id)),

        bestseller_product_ids: Array.isArray(
          settings.bestseller_product_ids
        )
          ? settings.bestseller_product_ids.map(String)
          : [],

        features: Array.isArray(settings.features)
          ? settings.features
          : initialForm.features,

        section_order: [
          'categories',
          'bestsellers',
          'story',
          'features'
        ]
      })
    } catch (err) {
      setError(err.message || 'Unable to load homepage settings.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadSettings()
  }, [])

  // ---------------- INPUT CHANGE ----------------

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target

    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))

    setMessage('')
    setSaved(false)
  }

  // ---------------- VISIBILITY CHANGE ----------------

  const handleVisibilityChange = (name, value) => {
    setForm((prev) => ({
      ...prev,
      [name]: value
    }))

    setMessage('')
    setSaved(false)
  }

  // ---------------- CATEGORY SELECTION ----------------

  const handleCategorySelection = (id) => {
    const categoryId = String(id)

    setForm((prev) => {
      const selectedIds = prev.category_ids || []

      return {
        ...prev,
        category_ids: selectedIds.includes(categoryId)
          ? selectedIds.filter((item) => item !== categoryId)
          : [...selectedIds, categoryId]
      }
    })

    setError('')
    setMessage('')
    setSaved(false)
  }

  // ---------------- CATEGORY IMAGE UPLOAD ----------------

  const handleCategoryImageUpload = async (e, categoryId) => {
    const file = e.target.files?.[0]

    if (!file) return

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Please select a JPG, PNG or WEBP image.')
      e.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must be less than 5 MB.')
      e.target.value = ''
      return
    }

    setUploadingCategoryId(String(categoryId))
    setError('')
    setMessage('')
    setSaved(false)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch(
        `${API_URL}/admin/categories/${categoryId}/image`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`
          },
          body: formData
        }
      )

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(
          data?.detail || 'Category image upload failed.'
        )
      }

      setCategories((prev) =>
        prev.map((category) =>
          String(category.id) === String(categoryId)
            ? { ...category, image_url: data.image_url }
            : category
        )
      )

      setMessage('Category image uploaded successfully.')
    } catch (err) {
      setError(err.message || 'Category image upload failed.')
    } finally {
      setUploadingCategoryId(null)
      e.target.value = ''
    }
  }

  // ---------------- PRODUCT SELECTION ----------------

  const handleProductSelection = (id) => {
    const productId = String(id)

    setForm((prev) => {
      const selectedIds = prev.bestseller_product_ids || []

      return {
        ...prev,
        bestseller_product_ids: selectedIds.includes(productId)
          ? selectedIds.filter((item) => item !== productId)
          : [...selectedIds, productId]
      }
    })

    setMessage('')
    setSaved(false)
  }

  // ---------------- STORY IMAGE UPLOAD ----------------

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0]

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
      setError('Image size must be less than 5 MB.')
      e.target.value = ''
      return
    }

    setUploading(true)
    setError('')
    setMessage('')
    setSaved(false)

    try {
      const data = await uploadAdminImage(file, token)

      const imageUrl =
        data?.image_url ||
        data?.url ||
        data?.data?.image_url

      if (!imageUrl) {
        throw new Error('Image uploaded, but image URL was not returned.')
      }

      setForm((prev) => ({
        ...prev,
        story_image_url: imageUrl
      }))

      setStoryPreview(URL.createObjectURL(file))
      setMessage('Story image uploaded. Save changes to publish it.')
    } catch (err) {
      setError(err.message || 'Image upload failed.')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  // ---------------- FEATURE MANAGEMENT ----------------

  const handleFeatureChange = (index, field, value) => {
    setForm((prev) => ({
      ...prev,
      features: prev.features.map((feature, i) =>
        i === index
          ? { ...feature, [field]: value }
          : feature
      )
    }))

    setMessage('')
    setSaved(false)
  }

  const addFeature = () => {
    setForm((prev) => ({
      ...prev,
      features: [
        ...prev.features,
        {
          title: '',
          description: '',
          icon: 'Leaf'
        }
      ]
    }))

    setSaved(false)
    setMessage('')
  }

  const removeFeature = (index) => {
    setForm((prev) => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index)
    }))

    setSaved(false)
    setMessage('')
  }

  const moveFeature = (index, direction) => {
    setForm((prev) => {
      const updated = [...prev.features]
      const target = index + direction

      if (target < 0 || target >= updated.length) {
        return prev
      }

      ;[updated[index], updated[target]] = [
        updated[target],
        updated[index]
      ]

      return {
        ...prev,
        features: updated
      }
    })

    setSaved(false)
    setMessage('')
  }

  // ---------------- SAVE SETTINGS ----------------

  const handleSave = async (e) => {
    e.preventDefault()

    if (!token) {
      setError('Admin login required. Please log in again.')
      return
    }

    if (uploadingCategoryId || uploading) {
      setError('Please wait until all operations finish.')
      return
    }

    if (
      form.features.some(
        (feature) => !feature.title.trim()
      )
    ) {
      setError('Please enter a title for every feature.')
      return
    }

    setSaving(true)
    setSaved(false)
    setError('')
    setMessage('')

    try {
      const payload = {
        ...form,

        category_ids: (form.category_ids || []).map(String),

        bestseller_product_ids:
          (form.bestseller_product_ids || []).map(String),

        features: form.features.map((feature) => ({
          title: feature.title.trim(),
          description: feature.description,
          icon: feature.icon || 'Leaf'
        })),

        // Footer is always enabled.
        footer_visible: true,

        footer_customer_care_email:
          form.footer_customer_care_email.trim(),

        footer_customer_care_phone:
          form.footer_customer_care_phone.trim(),

        footer_working_days:
          form.footer_working_days.trim(),

        footer_working_hours:
          form.footer_working_hours.trim(),

        section_order: [
          'categories',
          'bestsellers',
          'story',
          'features'
        ]
      }

      await updateHomePageSettings(payload, token)

      setSaved(true)
      setMessage('Homepage and footer settings saved successfully.')
    } catch (err) {
      setError(err.message || 'Unable to save homepage settings.')
    } finally {
      setSaving(false)
    }
  }

  // ---------------- LOADING ----------------

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[300px]">
        <Loader2
          className="animate-spin text-stone-500"
          size={28}
        />
      </div>
    )
  }

  // ---------------- UI ----------------

  return (
    <div className="space-y-5 max-w-5xl">

      {/* PAGE HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-stone-800">
            Home Page Settings
          </h2>

          <p className="text-xs text-stone-500 mt-1">
            Manage the sections displayed on your customer homepage.
          </p>
        </div>

        <button
          type="button"
          onClick={loadSettings}
          className="flex items-center gap-2 text-xs border rounded-lg px-3 py-2 hover:bg-stone-50"
        >
          <RefreshCw size={14} />
          Refresh
        </button>
      </div>

      {/* SUCCESS MESSAGE */}

      {message && (
        <div className="bg-green-50 text-green-700 border border-green-200 rounded-lg p-3 text-xs">
          {message}
        </div>
      )}

      {/* ERROR MESSAGE */}

      {error && (
        <div className="bg-red-50 text-red-700 border border-red-200 rounded-lg p-3 text-xs">
          {error}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-5">

        <CategoriesSettings
          form={form}
          categories={categories}
          uploadingCategoryId={uploadingCategoryId}
          handleChange={handleChange}
          handleCategorySelection={handleCategorySelection}
          handleCategoryImageUpload={handleCategoryImageUpload}
        />

        <BestsellersSettings
          form={form}
          products={products}
          handleChange={handleChange}
          handleProductSelection={handleProductSelection}
        />

        <StorySettings
          form={form}
          storyPreview={storyPreview}
          uploading={uploading}
          handleChange={handleChange}
          handleImageUpload={handleImageUpload}
        />

        <FeaturesSettings
          form={form}
          handleFeatureChange={handleFeatureChange}
          addFeature={addFeature}
          removeFeature={removeFeature}
          moveFeature={moveFeature}
          handleVisibilityChange={handleVisibilityChange}
        />

        {/* FOOTER SETTINGS - NO VISIBILITY TOGGLE */}

        <FooterSettings
          form={form}
          handleChange={handleChange}
        />

        {/* SAVE BUTTON */}

        <div className="flex justify-end pb-5">
          <button
            type="submit"
            disabled={
              saving ||
              uploading ||
              Boolean(uploadingCategoryId)
            }
            className={`flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-xs font-medium text-white disabled:opacity-50 transition-colors ${
              saved
                ? 'bg-green-700'
                : 'bg-[#765238] hover:bg-[#5E402B]'
            }`}
          >
            {saving ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <Save size={15} />
            )}

            {saving
              ? 'Saving...'
              : saved
                ? 'Saved Successfully!'
                : 'Save Homepage Settings'}
          </button>
        </div>

      </form>
    </div>
  )
}
