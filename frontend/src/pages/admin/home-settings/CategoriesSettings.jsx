
import { useState } from 'react'

import {
  Loader2,
  Upload,
  Image as ImageIcon,
  X,
  AlertCircle
} from 'lucide-react'

import {
  SettingsInput,
  SettingsTextarea,
  SettingsVisibility
} from './SettingsInput'

const MAX_IMAGE_SIZE = 5 * 1024 * 1024

const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp'
]

export default function CategoriesSettings({
  form,
  categories = [],
  uploadingCategoryId,
  handleChange,
  handleCategorySelection,
  handleCategoryImageUpload
}) {
  const [errorMessage, setErrorMessage] = useState('')

  // ---------------- IMAGE VALIDATION ----------------

  const validateImage = (file) => {
    if (!file) return false

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setErrorMessage('Please select a JPG, PNG or WEBP image.')
      return false
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setErrorMessage('Image size must be less than 5 MB.')
      return false
    }

    return true
  }

  // ---------------- CHANGE EXISTING CATEGORY IMAGE ----------------

  const handleExistingImageChange = (e, categoryId) => {
    const file = e.target.files?.[0]

    if (!file) return

    setErrorMessage('')

    if (!validateImage(file)) {
      e.target.value = ''
      return
    }

    handleCategoryImageUpload(e, categoryId)
  }

  return (
    <section className="space-y-4 rounded-xl border border-stone-200 bg-white p-4 sm:p-5">

      {/* ERROR MESSAGE */}

      {errorMessage && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-3 text-xs text-red-600">
          <AlertCircle size={16} className="shrink-0" />

          <span>{errorMessage}</span>

          <button
            type="button"
            onClick={() => setErrorMessage('')}
            className="ml-auto"
            aria-label="Close error message"
          >
            <X size={14} />
          </button>
        </div>
      )}

      <h3 className="text-sm font-semibold text-stone-800">
        Categories Section
      </h3>

      {/* HOMEPAGE CATEGORY SECTION SETTINGS */}

      <SettingsInput
        label="Small Top Text"
        name="categories_eyebrow"
        value={form.categories_eyebrow}
        onChange={handleChange}
      />

      <SettingsInput
        label="Section Heading"
        name="categories_title"
        value={form.categories_title}
        onChange={handleChange}
      />

      <SettingsTextarea
        label="Description"
        name="categories_description"
        value={form.categories_description}
        onChange={handleChange}
      />

      {/* MANAGE EXISTING CATEGORIES */}

      <div className="border-t border-stone-200 pt-4">

        <h4 className="mb-3 text-xs font-semibold text-stone-700">
          Manage Home Page Categories
        </h4>

        <div className="grid gap-4 sm:grid-cols-2">

          {categories.map((category) => {
            const categoryId = String(category.id)

            const isSelected = (
              form.category_ids || []
            ).map(String).includes(categoryId)

            const isUploading = uploadingCategoryId === categoryId

            return (
              <div
                key={category.id}
                className="space-y-3 rounded-xl border border-stone-200 p-3"
              >

                <div className="flex items-center gap-3">

                  {/* CATEGORY IMAGE */}

                  <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-stone-100">

                    {category.image_url ? (
                      <img
                        src={category.image_url}
                        alt={category.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ImageIcon
                        size={25}
                        className="text-stone-400"
                      />
                    )}

                  </div>

                  {/* CATEGORY DETAILS */}

                  <div className="min-w-0 flex-1">

                    <p className="text-xs font-semibold text-stone-800">
                      {category.name}
                    </p>

                    <p
                      className={`mt-1 text-[11px] ${
                        isSelected
                          ? 'text-green-600'
                          : 'text-stone-400'
                      }`}
                    >
                      {isSelected
                        ? 'Visible on Home Page'
                        : 'Hidden from Home Page'}
                    </p>

                    {/* CHANGE IMAGE */}

                    <label className="mt-2 inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-[#765238] transition hover:text-[#5E402B]">

                      {isUploading ? (
                        <Loader2
                          size={13}
                          className="animate-spin"
                        />
                      ) : (
                        <Upload size={13} />
                      )}

                      {isUploading ? 'Uploading...' : 'Change Image'}

                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        disabled={Boolean(uploadingCategoryId)}
                        onChange={(e) =>
                          handleExistingImageChange(e, category.id)
                        }
                      />

                    </label>

                  </div>

                </div>

                {/* HOMEPAGE VISIBILITY */}

                <label className="flex cursor-pointer items-center gap-2 border-t border-stone-100 pt-3">

                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => handleCategorySelection(categoryId)}
                    className="h-3.5 w-3.5 accent-[#765238]"
                  />

                  <span className="text-xs text-stone-700">
                    Show on Home Page
                  </span>

                </label>

              </div>
            )
          })}

        </div>

        {categories.length === 0 && (
          <p className="rounded-lg border border-dashed border-stone-200 py-6 text-center text-xs text-stone-400">
            No categories found.
          </p>
        )}

        <p className="mt-3 text-[11px] text-stone-400">
          Uncheck a category to hide it from the Home Page. It will remain
          available in Shop.
        </p>

      </div>

      {/* SECTION VISIBILITY */}

      <div className="border-t border-stone-200 pt-4">

        <SettingsVisibility
          label="Show Categories Section"
          checked={form.categories_visible}
          onChange={(e) =>
            handleChange({
              target: {
                name: 'categories_visible',
                type: 'checkbox',
                checked: e.target.checked
              }
            })
          }
        />

      </div>

    </section>
  )
}
