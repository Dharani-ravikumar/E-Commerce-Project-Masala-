
import { useEffect, useState } from 'react'

import {
  ImagePlus,
  Save,
  Loader2,
  Eye,
  EyeOff,
  Upload,
  RefreshCw
} from 'lucide-react'

const API_URL =
  import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api'

const initialForm = {
  eyebrow: 'Rooted in tradition · Made with care',
  heading: 'Bring home the real taste of tradition.',
  subtitle:
    'A thoughtful collection of aromatic masalas and much-loved kitchen essentials, inspired by the flavours we grew up with.',
  image_url: '',
  button_text: 'Explore our blends',
  button_link: '/shop',
  secondary_button_text: 'Our story',
  secondary_button_link: '#our-story',
  badge_title: 'A pinch of home.',
  badge_subtitle: 'A whole lot of flavour.',
  is_active: true
}

export default function HeroBanner() {
  const [form, setForm] = useState(initialForm)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [preview, setPreview] = useState('')

  const token = localStorage.getItem('nattu-admin-token')

  const authHeaders = {
    Authorization: `Bearer ${token}`
  }

  // ---------------- LOAD BANNER ----------------

  const loadBanner = async () => {
    setLoading(true)
    setError('')
    setMessage('')

    try {
      const response = await fetch(
        `${API_URL}/admin/hero-banner`,
        { headers: authHeaders }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to load hero banner')
      }

      if (data) {
        setForm({
          ...initialForm,
          ...data,
          id: data.id
        })
      } else {
        setForm(initialForm)
      }

      setPreview('')
    } catch (err) {
      setError(err.message || 'Unable to load banner')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadBanner()
  }, [])

  // ---------------- INPUT CHANGE ----------------

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target

    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))

    setMessage('')
    setError('')
  }

  // ---------------- IMAGE UPLOAD ----------------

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
      setMessage('')
      e.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must be less than 5 MB.')
      setMessage('')
      e.target.value = ''
      return
    }

    setUploading(true)
    setError('')
    setMessage('')

    try {
      const imageData = new FormData()
      imageData.append('file', file)

      const response = await fetch(
        `${API_URL}/admin/hero-banner/image`,
        {
          method: 'POST',
          headers: authHeaders,
          body: imageData
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Image upload failed')
      }

      setForm((prev) => ({
        ...prev,
        image_url: data.image_url
      }))

      setPreview(URL.createObjectURL(file))

      setMessage(
        'Image uploaded. Click Save Changes to publish it.'
      )
    } catch (err) {
      setError(err.message || 'Image upload failed')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  // ---------------- SAVE BANNER ----------------

  const handleSave = async (e) => {
    e.preventDefault()

    if (!form.heading.trim()) {
      setError('Please enter a banner heading.')
      setMessage('')

      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      })

      return
    }

    setSaving(true)
    setError('')
    setMessage('')

    try {
      const response = await fetch(
        `${API_URL}/admin/hero-banner`,
        {
          method: 'PUT',
          headers: {
            ...authHeaders,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            eyebrow: form.eyebrow,
            heading: form.heading,
            subtitle: form.subtitle,
            image_url: form.image_url || null,
            button_text: form.button_text,
            button_link: form.button_link,
            secondary_button_text: form.secondary_button_text,
            secondary_button_link: form.secondary_button_link,
            badge_title: form.badge_title,
            badge_subtitle: form.badge_subtitle,
            is_active: form.is_active
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to save banner')
      }

      if (data.banner) {
        setForm({
          ...initialForm,
          ...data.banner
        })
      }

      setPreview('')

      // Notify other open tabs and the homepage.
      const updatedAt = Date.now().toString()

      localStorage.setItem('hero-banner-updated', updatedAt)

      window.dispatchEvent(
        new Event('heroBannerUpdated')
      )

      // Scroll page to top after successful submission.
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: 'smooth'
      })

      setMessage('Hero banner saved successfully!')
    } catch (err) {
      setError(err.message || 'Unable to save banner')
      setMessage('')

      // Scroll to top if submission fails too.
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: 'smooth'
      })
    } finally {
      setSaving(false)
    }
  }

  // ---------------- AUTO CLEAR MESSAGES ----------------

  useEffect(() => {
    if (!message && !error) return

    const timer = setTimeout(() => {
      setMessage('')
      setError('')
    }, 3000)

    return () => clearTimeout(timer)
  }, [message, error])

  // ---------------- LOADING ----------------

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[300px]">
        <Loader2
          className="animate-spin text-[#783f20]"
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
            Hero Banner
          </h2>

          <p className="text-xs text-stone-500 mt-1">
            Manage the banner displayed on your customer homepage.
          </p>
        </div>

        <button
          type="button"
          onClick={loadBanner}
          className="flex items-center gap-2 text-xs border rounded-lg px-3 py-2 hover:bg-stone-50 text-stone-700"
        >
          <RefreshCw size={14} />
          Refresh
        </button>
      </div>

      {/* SUCCESS / ERROR */}

      {message && (
        <div className="bg-green-50 text-green-700 border border-green-200 rounded-lg p-3 text-xs">
          {message}
        </div>
      )}

      {error && (
        <div className="bg-red-50 text-red-700 border border-red-200 rounded-lg p-3 text-xs">
          {error}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-5">

        {/* BANNER IMAGE */}

        <section className="bg-white border rounded-xl p-4 sm:p-5 space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-stone-800">
              Banner Image
            </h3>

            <p className="text-xs text-stone-500 mt-1">
              Upload a JPG, PNG or WEBP image. Maximum size: 5 MB.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-5 items-center">

            <div className="border border-dashed rounded-xl min-h-[190px] flex items-center justify-center bg-stone-50 overflow-hidden">
              {preview || form.image_url ? (
                <img
                  src={preview || form.image_url}
                  alt="Hero banner preview"
                  className="w-full h-full max-h-[260px] object-cover"
                />
              ) : (
                <div className="text-center text-stone-400 p-5">
                  <ImagePlus size={35} className="mx-auto mb-2" />
                  <p className="text-xs">
                    No banner image uploaded
                  </p>
                </div>
              )}
            </div>

            <div className="space-y-3">
              <label className="flex items-center justify-center gap-2 bg-[#783f20] text-white rounded-lg px-4 py-3 text-xs cursor-pointer hover:bg-[#633319] transition-colors">
                {uploading ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <Upload size={15} />
                )}

                {uploading ? 'Uploading...' : 'Upload New Image'}

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageUpload}
                  disabled={uploading}
                  className="hidden"
                />
              </label>

              <div>
                <label className="text-xs font-medium text-stone-600">
                  Image URL
                </label>

                <input
                  type="text"
                  name="image_url"
                  value={form.image_url || ''}
                  onChange={handleChange}
                  placeholder="Image URL"
                  className="w-full border rounded-lg p-2.5 text-xs mt-1 outline-none focus:border-[#783f20]"
                />
              </div>
            </div>
          </div>
        </section>

        {/* BANNER TEXT */}

        <section className="bg-white border rounded-xl p-4 sm:p-5 space-y-4">
          <h3 className="text-sm font-semibold text-stone-800">
            Banner Content
          </h3>

          <div>
            <label className="text-xs font-medium text-stone-600">
              Small Top Text
            </label>

            <input
              name="eyebrow"
              value={form.eyebrow}
              onChange={handleChange}
              className="w-full border rounded-lg p-2.5 text-xs mt-1 focus:outline-none focus:border-[#783f20]"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-stone-600">
              Main Heading
            </label>

            <textarea
              name="heading"
              value={form.heading}
              onChange={handleChange}
              rows={2}
              required
              className="w-full border rounded-lg p-2.5 text-xs mt-1 focus:outline-none focus:border-[#783f20]"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-stone-600">
              Subtitle / Description
            </label>

            <textarea
              name="subtitle"
              value={form.subtitle}
              onChange={handleChange}
              rows={3}
              className="w-full border rounded-lg p-2.5 text-xs mt-1 focus:outline-none focus:border-[#783f20]"
            />
          </div>
        </section>

        {/* PRIMARY BUTTON */}

        <section className="bg-white border rounded-xl p-4 sm:p-5 space-y-4">
          <h3 className="text-sm font-semibold text-stone-800">
            Main Button
          </h3>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-stone-600">
                Button Text
              </label>

              <input
                name="button_text"
                value={form.button_text}
                onChange={handleChange}
                className="w-full border rounded-lg p-2.5 text-xs mt-1 focus:outline-none focus:border-[#783f20]"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-stone-600">
                Button Link
              </label>

              <input
                name="button_link"
                value={form.button_link}
                onChange={handleChange}
                className="w-full border rounded-lg p-2.5 text-xs mt-1 focus:outline-none focus:border-[#783f20]"
              />
            </div>
          </div>
        </section>

        {/* SECONDARY BUTTON */}

        <section className="bg-white border rounded-xl p-4 sm:p-5 space-y-4">
          <h3 className="text-sm font-semibold text-stone-800">
            Secondary Button
          </h3>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-stone-600">
                Button Text
              </label>

              <input
                name="secondary_button_text"
                value={form.secondary_button_text}
                onChange={handleChange}
                className="w-full border rounded-lg p-2.5 text-xs mt-1 focus:outline-none focus:border-[#783f20]"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-stone-600">
                Button Link
              </label>

              <input
                name="secondary_button_link"
                value={form.secondary_button_link}
                onChange={handleChange}
                className="w-full border rounded-lg p-2.5 text-xs mt-1 focus:outline-none focus:border-[#783f20]"
              />
            </div>
          </div>
        </section>

        {/* BADGE CONTENT */}

        <section className="bg-white border rounded-xl p-4 sm:p-5 space-y-4">
          <h3 className="text-sm font-semibold text-stone-800">
            Small Image Badge
          </h3>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-stone-600">
                Badge Heading
              </label>

              <input
                name="badge_title"
                value={form.badge_title}
                onChange={handleChange}
                className="w-full border rounded-lg p-2.5 text-xs mt-1 focus:outline-none focus:border-[#783f20]"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-stone-600">
                Badge Subtitle
              </label>

              <input
                name="badge_subtitle"
                value={form.badge_subtitle}
                onChange={handleChange}
                className="w-full border rounded-lg p-2.5 text-xs mt-1 focus:outline-none focus:border-[#783f20]"
              />
            </div>
          </div>
        </section>

        {/* ACTIVE STATUS */}

        <section className="bg-white border rounded-xl p-4 sm:p-5">
          <label className="flex items-center justify-between gap-3 cursor-pointer">
            <div>
              <p className="text-xs font-semibold text-stone-800">
                Show Hero Banner
              </p>

              <p className="text-[11px] text-stone-500 mt-1">
                Enable or hide this banner on the customer homepage.
              </p>
            </div>

            <input
              type="checkbox"
              name="is_active"
              checked={form.is_active}
              onChange={handleChange}
              className="w-4 h-4 accent-[#783f20]"
            />

            {form.is_active ? (
              <Eye size={17} className="text-green-600" />
            ) : (
              <EyeOff size={17} className="text-stone-400" />
            )}
          </label>
        </section>

        {/* SAVE */}

        <div className="flex justify-end pb-5">
          <button
            type="submit"
            disabled={saving || uploading}
            className="flex items-center justify-center gap-2 bg-[#783f20] text-white px-6 py-3 rounded-lg text-xs font-medium hover:bg-[#633319] active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <Save size={15} />
            )}

            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>

      </form>
    </div>
  )
}
