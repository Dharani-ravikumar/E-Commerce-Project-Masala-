
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import {
  ArrowLeft,
  Upload,
  ImagePlus,
  X,
  Loader2,
  CheckCircle,
  AlertCircle,
  FolderPlus
} from 'lucide-react'

import {
  createAdminCategory,
  uploadAdminImage
} from '../../services/api'

const MAX_IMAGE_SIZE = 5 * 1024 * 1024

const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp'
]

export default function AddCategory() {
  const navigate = useNavigate()
  const fileInputRef = useRef(null)

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [image, setImage] = useState(null)
  const [imagePreview, setImagePreview] = useState('')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const token = localStorage.getItem('nattu-admin-token')

  // ---------------- AUTHENTICATION ----------------

  useEffect(() => {
    if (!token) {
      navigate('/admin/login', { replace: true })
    }
  }, [token, navigate])

  // ---------------- IMAGE PREVIEW ----------------

  useEffect(() => {
    if (!image) {
      setImagePreview('')
      return
    }

    const preview = URL.createObjectURL(image)

    setImagePreview(preview)

    return () => URL.revokeObjectURL(preview)
  }, [image])

  // ---------------- IMAGE VALIDATION ----------------

  function handleImageChange(event) {
    const file = event.target.files?.[0]

    if (!file) return

    setError('')
    setSuccess('')

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setError('Please select a JPG, PNG or WEBP image.')
      event.target.value = ''
      return
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setError('Image size must not exceed 5 MB.')
      event.target.value = ''
      return
    }

    setImage(file)
  }

  function removeImage() {
    setImage(null)

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  // ---------------- CREATE CATEGORY ----------------

  async function handleSubmit(event) {
    event.preventDefault()

    setError('')
    setSuccess('')

    if (!token) {
      navigate('/admin/login')
      return
    }

    const categoryName = name.trim()

    if (!categoryName) {
      setError('Please enter a category name.')
      return
    }

    const slug = categoryName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')

    if (!slug) {
      setError('Please enter a valid category name.')
      return
    }

    setLoading(true)

    try {
      let imageUrl = null

      // Upload image first, if selected.

      if (image) {
        const uploadResponse = await uploadAdminImage(
          image,
          token
        )

        imageUrl =
          uploadResponse.image_url ||
          uploadResponse.url ||
          uploadResponse.file_url

        if (!imageUrl) {
          throw new Error(
            'Image uploaded, but the server did not return an image URL.'
          )
        }
      }

      // Create category using the existing API service.

      const categoryData = {
        name: categoryName,
        slug,
        description: description.trim() || null,
        image_url: imageUrl
      }

      await createAdminCategory(categoryData, token)

      setSuccess('Category created successfully!')

      setName('')
      setDescription('')
      setImage(null)

      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }

      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      })

    } catch (err) {
      setError(err.message || 'Unable to create category.')
    } finally {
      setLoading(false)
    }
  }

  // ---------------- RETURN ----------------

  return (
    <div className="mt-4 text-xs">

      {/* PAGE HEADING */}

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

        <div>
          <h2 className="text-xs font-bold text-[#3E3025]">
            Add New Category
          </h2>

          <p className="mt-1 text-xs text-[#8B7866]">
            Create a category for your Nattu Masala products.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/admin/dashboard/products')}
          className="flex items-center justify-center gap-2 rounded-lg border border-[#DCCBB9] bg-white px-3 py-2 text-xs font-semibold text-[#765238] transition hover:bg-[#FAF7F2]"
        >
          <ArrowLeft size={14} />
          Back to Products
        </button>

      </div>

      {/* ERROR MESSAGE */}

      {error && (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          <AlertCircle size={15} className="shrink-0" />
          {error}
        </div>
      )}

      {/* SUCCESS MESSAGE */}

      {success && (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-xs text-green-700">
          <CheckCircle size={15} className="shrink-0" />
          {success}
        </div>
      )}

      {/* CATEGORY FORM */}

      <form onSubmit={handleSubmit}>

        <div className="rounded-xl border border-[#EDE3D7] bg-white p-4 shadow-sm">

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

            {/* LEFT SIDE - CATEGORY DETAILS */}

            <div className="space-y-4">

              <div>
                <h3 className="text-xs font-bold text-[#3E3025]">
                  Category Information
                </h3>

                <p className="mt-1 text-xs text-[#9B8A79]">
                  Enter the basic category details.
                </p>
              </div>

              {/* CATEGORY NAME */}

              <div className="space-y-1.5">

                <label className="text-xs font-semibold text-[#574333]">
                  Category Name
                  <span className="ml-1 text-red-500">*</span>
                </label>

                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. Masala Powders"
                  required
                  disabled={loading}
                  className="w-full rounded-lg border border-[#DCCBB9] px-3 py-2.5 text-xs text-[#3E3025] outline-none transition focus:border-[#765238] disabled:bg-gray-50"
                />

              </div>

              {/* DESCRIPTION */}

              <div className="space-y-1.5">

                <label className="text-xs font-semibold text-[#574333]">
                  Description
                </label>

                <textarea
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Enter category description..."
                  rows={5}
                  disabled={loading}
                  className="w-full resize-none rounded-lg border border-[#DCCBB9] px-3 py-2.5 text-xs text-[#3E3025] outline-none transition focus:border-[#765238] disabled:bg-gray-50"
                />

              </div>

            </div>

            {/* RIGHT SIDE - CATEGORY IMAGE */}

            <div className="space-y-3">

              <div>
                <h3 className="text-xs font-bold text-[#3E3025]">
                  Category Image
                </h3>

                <p className="mt-1 text-xs text-[#9B8A79]">
                  Upload an image for this category.
                </p>
              </div>

              <div className="rounded-xl border border-dashed border-[#DCCBB9] bg-[#FAF7F2] p-4 transition hover:border-[#98704D]">

                {imagePreview ? (

                  <div className="space-y-3">

                    <img
                      src={imagePreview}
                      alt="Category preview"
                      className="h-40 w-full rounded-lg object-contain"
                    />

                    <button
                      type="button"
                      onClick={removeImage}
                      disabled={loading}
                      className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                    >
                      <X size={14} />
                      Remove Image
                    </button>

                  </div>

                ) : (

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={loading}
                    className="flex h-48 w-full flex-col items-center justify-center gap-3 rounded-lg text-[#765238] transition hover:bg-[#F5EDE3]"
                  >
                    <div className="rounded-full bg-[#F0E5D8] p-3">
                      <ImagePlus size={25} />
                    </div>

                    <span className="text-xs font-semibold">
                      Click to upload image
                    </span>

                    <span className="text-xs text-[#9B8A79]">
                      JPG, PNG or WEBP
                    </span>

                    <span className="text-xs text-[#9B8A79]">
                      Maximum size: 5 MB
                    </span>
                  </button>

                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                  disabled={loading}
                  className="hidden"
                />

              </div>

              <p className="text-xs text-[#9B8A79]">
                Category image is optional.
              </p>

            </div>

          </div>

          {/* ACTION BUTTONS */}

          <div className="mt-6 flex flex-wrap justify-end gap-2 border-t border-[#F0E8DF] pt-4">

            <button
              type="button"
              onClick={() => navigate('/admin/dashboard/products')}
              disabled={loading}
              className="rounded-lg border border-[#DCCBB9] px-4 py-2 text-xs font-semibold text-[#765238] transition hover:bg-[#FAF7F2] disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-lg bg-[#765238] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#5E402B] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <FolderPlus size={14} />
                  Add Category
                </>
              )}
            </button>

          </div>

        </div>

      </form>

    </div>
  )
}
