
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import {
  ImagePlus,
  Loader2,
  Save,
  X,
  Search,
  ArrowLeft,
  CheckCircle2,
  AlertCircle
} from 'lucide-react'

import {
  getProducts,
  uploadAdminImage,
  createAdminRecipe,
  updateAdminRecipe
} from '../../services/api'

const RECIPE_CATEGORIES = [
  'Breakfast',
  'Lunch',
  'Dinner',
  'Snacks',
  'Side Dish',
  'Dessert'
]

export default function RecipeForm({
  recipe = null,
  onSaved,
  onCancel
}) {
  const navigate = useNavigate()

  const token = localStorage.getItem('nattu-admin-token')

  const [products, setProducts] = useState([])
  const [loadingProducts, setLoadingProducts] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [productSearch, setProductSearch] = useState('')

  const [form, setForm] = useState({
    title: '',
    slug: '',
    category: '',
    description: '',
    image_url: '',
    prep_time: 10,
    cook_time: 20,
    servings: 2,
    difficulty: 'Easy',
    ingredients: '',
    instructions: '',
    is_active: true,
    product_ids: []
  })

  const [imagePreview, setImagePreview] = useState('')

  // Load existing recipe details
  useEffect(() => {
    if (!recipe) return

    const existingIngredients = Array.isArray(recipe.ingredients)
      ? recipe.ingredients.map(item =>
          typeof item === 'string'
            ? item
            : item.name || ''
        ).join('\n')
      : ''

    const existingInstructions = Array.isArray(recipe.instructions)
      ? recipe.instructions.map(item =>
          typeof item === 'string'
            ? item
            : item.description || ''
        ).join('\n')
      : ''

    setForm({
      title: recipe.title || '',
      slug: recipe.slug || '',
      category: recipe.category || '',
      description: recipe.description || '',
      image_url: recipe.image_url || '',
      prep_time: recipe.prep_time ?? 10,
      cook_time: recipe.cook_time ?? 20,
      servings: recipe.servings ?? 2,
      difficulty: recipe.difficulty || 'Easy',
      ingredients: existingIngredients,
      instructions: existingInstructions,
      is_active: recipe.is_active ?? true,
      product_ids: (
        recipe.product_ids ||
        recipe.related_products?.map(product => product.id) ||
        []
      ).map(String)
    })

    setImagePreview(recipe.image_url || '')
  }, [recipe])

  // Load products
  useEffect(() => {
    const loadProducts = async () => {
      try {
        const data = await getProducts()
        setProducts(Array.isArray(data) ? data : [])
      } catch (err) {
        setError(err.message || 'Unable to load products.')
      } finally {
        setLoadingProducts(false)
      }
    }

    loadProducts()
  }, [])

  // Handle normal fields
  const handleChange = (event) => {
    const { name, value, type, checked } = event.target

    setForm(previous => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value
    }))

    setError('')
    setSuccess('')
  }

  // Automatically generate slug from title
  const handleTitleChange = (event) => {
    const title = event.target.value

    setForm(previous => ({
      ...previous,
      title,
      slug: title
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
    }))

    setError('')
    setSuccess('')
  }

  // Handle category checkbox selection
  const handleCategoryChange = (category) => {
    const selectedCategories = form.category
      .split(',')
      .map(item => item.trim())
      .filter(Boolean)

    const updatedCategories = selectedCategories.includes(category)
      ? selectedCategories.filter(item => item !== category)
      : [...selectedCategories, category]

    setForm(previous => ({
      ...previous,
      category: updatedCategories.join(', ')
    }))

    setError('')
    setSuccess('')
  }

  // Upload recipe image
  const handleImageChange = async (event) => {
    const file = event.target.files?.[0]

    if (!file) return

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ]

    if (!allowedTypes.includes(file.type)) {
      setError('Please select a JPG, PNG or WEBP image.')
      event.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must not exceed 5 MB.')
      event.target.value = ''
      return
    }

    if (!token) {
      setError('Admin login token not found. Please log in again.')
      event.target.value = ''
      return
    }

    setError('')
    setSuccess('')

    const localPreview = URL.createObjectURL(file)

    setImagePreview(localPreview)
    setUploading(true)

    try {
      const result = await uploadAdminImage(file, token)

      if (!result?.image_url) {
        throw new Error('Image uploaded, but image URL was not returned.')
      }

      setForm(previous => ({
        ...previous,
        image_url: result.image_url
      }))

      setImagePreview(result.image_url)
    } catch (err) {
      setError(err.message || 'Image upload failed.')
      setImagePreview(form.image_url || '')
    } finally {
      URL.revokeObjectURL(localPreview)
      setUploading(false)
      event.target.value = ''
    }
  }

  // Remove recipe image
  const handleRemoveImage = () => {
    setImagePreview('')

    setForm(previous => ({
      ...previous,
      image_url: ''
    }))

    setError('')
    setSuccess('')
  }

  // Select related products
  const handleProductSelect = (productId) => {
    const id = String(productId)

    setForm(previous => ({
      ...previous,
      product_ids: previous.product_ids.includes(id)
        ? previous.product_ids.filter(item => item !== id)
        : [...previous.product_ids, id]
    }))

    setError('')
    setSuccess('')
  }

  // Filter related products
  const filteredProducts = products.filter(product => {
    const search = productSearch.trim().toLowerCase()

    if (!search) return true

    return (
      (product.name || '').toLowerCase().includes(search) ||
      (product.category || '').toLowerCase().includes(search)
    )
  })

  // Save recipe
  const handleSubmit = async (event) => {
    event.preventDefault()

    setError('')
    setSuccess('')

    if (!token) {
      setError('Admin login token not found. Please log in again.')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    if (!form.title.trim()) {
      setError('Recipe title is required.')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    if (!form.slug.trim()) {
      setError('Please enter a valid recipe title.')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    if (!form.category.trim()) {
      setError('Please select at least one recipe category.')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    if (!form.description.trim()) {
      setError('Recipe description is required.')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    if (!form.image_url.trim()) {
      setError('Please upload a recipe image.')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    if (uploading) {
      setError('Please wait until image upload finishes.')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    if (
      form.prep_time === '' ||
      !Number.isFinite(Number(form.prep_time)) ||
      Number(form.prep_time) < 0
    ) {
      setError('Please enter a valid preparation time.')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    if (
      form.cook_time === '' ||
      !Number.isFinite(Number(form.cook_time)) ||
      Number(form.cook_time) < 0
    ) {
      setError('Please enter a valid cooking time.')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    if (
      form.servings === '' ||
      !Number.isInteger(Number(form.servings)) ||
      Number(form.servings) < 1
    ) {
      setError('Please enter a valid number of servings.')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    if (!form.difficulty.trim()) {
      setError('Please select recipe difficulty.')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    const ingredients = form.ingredients
      .split('\n')
      .map(item => item.trim())
      .filter(Boolean)

    if (ingredients.length === 0) {
      setError('Please enter at least one ingredient.')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    const instructions = form.instructions
      .split('\n')
      .map(item => item.trim())
      .filter(Boolean)

    if (instructions.length === 0) {
      setError('Please enter at least one cooking instruction.')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    if (form.product_ids.length === 0) {
      setError('Please select at least one related Nattu Masala product.')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    const payload = {
      title: form.title.trim(),
      slug: form.slug.trim(),
      category: form.category.trim(),
      description: form.description.trim(),
      image_url: form.image_url,
      prep_time: Number(form.prep_time),
      cook_time: Number(form.cook_time),
      servings: Number(form.servings),
      difficulty: form.difficulty,
      ingredients,
      instructions,
      product_ids: form.product_ids,
      is_active: form.is_active
    }

    try {
      setSaving(true)

      if (recipe?.id) {
        await updateAdminRecipe(recipe.id, payload, token)
      } else {
        await createAdminRecipe(payload, token)
      }

      setSuccess(
        recipe
          ? 'Recipe updated successfully!'
          : 'Recipe saved successfully!'
      )

      setError('')

      // Scroll to top to show success message
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      })

      // Notify parent after success message is visible
      if (onSaved) {
        setTimeout(() => {
          onSaved()
        }, 3500)
      }
    } catch (err) {
      setError(err.message || 'Unable to save recipe.')

      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      })
    } finally {
      setSaving(false)
    }
  }

  const inputClass =
    'w-full rounded-lg border border-[#E8DDCF] bg-white px-3 py-2 text-xs text-[#3E3025] outline-none transition focus:border-[#B88A56]'

  const labelClass =
    'mb-1.5 block text-xs font-semibold text-[#6B5846]'

  const selectedCategories = form.category
    .split(',')
    .map(item => item.trim())
    .filter(Boolean)

  return (
    <div className="mt-4 rounded-xl bg-white p-4 text-xs shadow-sm sm:p-5">

      {/* Header */}
      <div className="mb-5 flex items-center gap-3">

        <button
          type="button"
          onClick={() => navigate('/admin/dashboard/recipes')}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E8DDCF] text-[#6B5846] transition hover:bg-[#F8F3EC]"
          title="Back to Recipe List"
        >
          <ArrowLeft size={16} />
        </button>

        <div className="min-w-0 flex-1">
          <h2 className="text-xs font-bold text-[#3E3025]">
            {recipe ? 'Edit Recipe' : 'Add New Recipe'}
          </h2>

          <p className="mt-1 text-xs text-[#947D67]">
            Manage your Nattu Masala recipes.
          </p>
        </div>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-[#E8DDCF] p-2 text-[#6B5846] hover:bg-[#F8F3EC]"
            title="Close"
          >
            <X size={15} />
          </button>
        )}
      </div>

      {/* Success Message */}
      {success && (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-xs font-medium text-green-700">
          <CheckCircle2 size={16} className="shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-600">
          <AlertCircle size={16} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">

        {/* Basic Information */}
        <section className="space-y-3">
          <h3 className="border-b border-[#F0E8DF] pb-2 text-xs font-bold text-[#3E3025]">
            Basic Information
          </h3>

          <div>
            <label className={labelClass}>
              Recipe Title *
            </label>

            <input
              name="title"
              value={form.title}
              onChange={handleTitleChange}
              required
              placeholder="Example: Traditional Sambar"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>
              Category *
            </label>

            <div className="grid grid-cols-2 gap-2 rounded-lg border border-[#E8DDCF] bg-[#FAF7F2] p-3 sm:grid-cols-3">
              {RECIPE_CATEGORIES.map(category => (
                <label
                  key={category}
                  className="flex cursor-pointer items-center gap-2 rounded-md p-2 text-xs text-[#6B5846] transition hover:bg-white"
                >
                  <input
                    type="checkbox"
                    checked={selectedCategories.includes(category)}
                    onChange={() => handleCategoryChange(category)}
                    className="h-3.5 w-3.5 accent-[#A87945]"
                  />

                  {category}
                </label>
              ))}
            </div>

            {selectedCategories.length > 0 && (
              <p className="mt-2 text-[10px] text-[#765238]">
                Selected: {selectedCategories.join(', ')}
              </p>
            )}
          </div>

          <div>
            <label className={labelClass}>
              Description *
            </label>

            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={3}
              required
              placeholder="Write a short recipe description..."
              className={inputClass}
            />
          </div>
        </section>

        {/* Recipe Image */}
        <section>
          <h3 className="mb-3 border-b border-[#F0E8DF] pb-2 text-xs font-bold text-[#3E3025]">
            Recipe Image *
          </h3>

          <div className="max-w-sm rounded-xl border border-[#EDE3D7] bg-white p-3">

            <label className="flex min-h-32 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-lg border-2 border-dashed border-[#DCCBB9] bg-[#FAF7F2] p-3 text-center transition hover:border-[#98704D]">

              {imagePreview ? (
                <img
                  src={imagePreview}
                  alt="Recipe preview"
                  className="h-32 w-full rounded-lg object-contain"
                />
              ) : (
                <>
                  <ImagePlus
                    size={23}
                    className="mb-2 text-[#98704D]"
                  />

                  <span className="text-xs font-semibold text-[#574333]">
                    Click to upload recipe image *
                  </span>

                  <span className="mt-1 text-[10px] text-[#9B8A79]">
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
                disabled={uploading}
                className="hidden"
              />
            </label>

            {imagePreview && (
              <div className="mt-2 flex items-center justify-between gap-2">

                <p className="min-w-0 truncate text-[10px] text-[#8B7866]">
                  {uploading
                    ? 'Uploading image...'
                    : 'Recipe image selected'}
                </p>

                <div className="flex shrink-0 items-center gap-3">
                  <label className={`cursor-pointer text-[10px] font-semibold text-[#765238] hover:underline ${
                    uploading ? 'pointer-events-none opacity-50' : ''
                  }`}>
                    Change

                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImageChange}
                      disabled={uploading}
                      className="hidden"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    disabled={uploading}
                    className="text-[10px] font-semibold text-red-600 hover:underline disabled:opacity-50"
                  >
                    Remove
                  </button>
                </div>
              </div>
            )}

            {uploading && (
              <p className="mt-2 flex items-center gap-1 text-[10px] text-[#765238]">
                <Loader2 size={12} className="animate-spin" />
                Uploading image...
              </p>
            )}

          </div>
        </section>

        {/* Cooking Details */}
        <section className="space-y-3">
          <h3 className="border-b border-[#F0E8DF] pb-2 text-xs font-bold text-[#3E3025]">
            Cooking Details
          </h3>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className={labelClass}>
                Prep Time (minutes) *
              </label>

              <input
                type="number"
                name="prep_time"
                min="0"
                step="1"
                value={form.prep_time}
                onChange={handleChange}
                required
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>
                Cook Time (minutes) *
              </label>

              <input
                type="number"
                name="cook_time"
                min="0"
                step="1"
                value={form.cook_time}
                onChange={handleChange}
                required
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>
                Servings *
              </label>

              <input
                type="number"
                name="servings"
                min="1"
                step="1"
                value={form.servings}
                onChange={handleChange}
                required
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>
              Difficulty *
            </label>

            <select
              name="difficulty"
              value={form.difficulty}
              onChange={handleChange}
              required
              className={inputClass}
            >
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>
        </section>

        {/* Ingredients */}
        <section>
          <h3 className="mb-2 border-b border-[#F0E8DF] pb-2 text-xs font-bold text-[#3E3025]">
            Ingredients *
          </h3>

          <p className="mb-2 text-[10px] text-[#947D67]">
            Enter at least one ingredient, one per line.
          </p>

          <textarea
            name="ingredients"
            value={form.ingredients}
            onChange={handleChange}
            rows={5}
            required
            placeholder={'2 cups rice\n1 onion\n2 tomatoes\n1 tsp Nattu Masala'}
            className={inputClass}
          />
        </section>

        {/* Instructions */}
        <section>
          <h3 className="mb-2 border-b border-[#F0E8DF] pb-2 text-xs font-bold text-[#3E3025]">
            Cooking Instructions *
          </h3>

          <p className="mb-2 text-[10px] text-[#947D67]">
            Enter at least one cooking step on a separate line.
          </p>

          <textarea
            name="instructions"
            value={form.instructions}
            onChange={handleChange}
            rows={6}
            required
            placeholder={'Wash and prepare the ingredients.\nHeat oil in a pan.\nAdd spices and cook well.\nServe hot.'}
            className={inputClass}
          />
        </section>

        {/* Related Products */}
        <section>
          <h3 className="mb-2 border-b border-[#F0E8DF] pb-2 text-xs font-bold text-[#3E3025]">
            Related Nattu Masala Products *
          </h3>

          <p className="mb-3 text-[10px] text-[#947D67]">
            Select at least one product used in this recipe.
          </p>

          {/* Product Search */}
          {!loadingProducts && products.length > 0 && (
            <div className="relative mb-3">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9B8A79]"
              />

              <input
                type="text"
                value={productSearch}
                onChange={e => setProductSearch(e.target.value)}
                placeholder="Search products by name or category..."
                className="w-full rounded-lg border border-[#E8DDCF] bg-white py-2 pl-9 pr-9 text-xs text-[#3E3025] outline-none transition focus:border-[#B88A56]"
              />

              {productSearch && (
                <button
                  type="button"
                  onClick={() => setProductSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#947D67] hover:text-red-600"
                  title="Clear search"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          )}

          {/* {form.product_ids.length > 0 && (
            <p className="mb-2 text-[10px] font-semibold text-[#765238]">
              {form.product_ids.length} product(s) selected
            </p>
          )} */}

          {loadingProducts ? (
            <p className="flex items-center gap-2 text-xs text-[#947D67]">
              <Loader2 size={13} className="animate-spin" />
              Loading products...
            </p>
          ) : products.length === 0 ? (
            <p className="rounded-lg border border-[#E8DDCF] bg-[#FAF7F2] p-3 text-xs text-[#947D67]">
              No products available. Add products before creating a recipe.
            </p>
          ) : filteredProducts.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[#DCCBB9] bg-[#FAF7F2] p-5 text-center">
              <Search
                size={20}
                className="mx-auto mb-2 text-[#A78C73]"
              />

              <p className="text-xs font-semibold text-[#6B5846]">
                No products found
              </p>

              <p className="mt-1 text-[10px] text-[#947D67]">
                Try another product name or category.
              </p>
            </div>
          ) : (
            <div className="max-h-64 space-y-1 overflow-y-auto rounded-lg border border-[#E8DDCF] p-2">

              {filteredProducts.map(product => (
                <label
                  key={product.id}
                  className="flex cursor-pointer items-center gap-2 rounded-lg p-2 transition hover:bg-[#FAF7F2]"
                >
                  <input
                    type="checkbox"
                    checked={form.product_ids.includes(String(product.id))}
                    onChange={() => handleProductSelect(product.id)}
                    className="h-3.5 w-3.5 shrink-0 accent-[#A87945]"
                  />

                  {product.image_url && (
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="h-9 w-9 shrink-0 rounded-md object-contain"
                    />
                  )}

                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-medium text-[#3E3025]">
                      {product.name}
                    </span>

                    {product.category && (
                      <span className="block truncate text-[10px] text-[#947D67]">
                        {product.category}
                      </span>
                    )}
                  </span>

                  {form.product_ids.includes(String(product.id)) && (
                    <span className="shrink-0 text-[10px] font-semibold text-green-700">
                      Selected
                    </span>
                  )}
                </label>
              ))}

            </div>
          )}
        </section>

        {/* Visibility */}
        <section className="border-t border-[#F0E8DF] pt-4">
          <label className="flex cursor-pointer items-center gap-2 text-xs text-[#6B5846]">
            <input
              type="checkbox"
              name="is_active"
              checked={form.is_active}
              onChange={handleChange}
              className="h-3.5 w-3.5 accent-[#A87945]"
            />

            Show this recipe on customer website
          </label>

          <p className={`ml-5 mt-1 text-[10px] ${
            form.is_active ? 'text-green-700' : 'text-red-600'
          }`}>
            {form.is_active
              ? 'Active – visible to customers.'
              : 'Inactive – hidden from customers but saved in Admin.'}
          </p>
        </section>

        {/* Buttons */}
        <div className="flex flex-col-reverse gap-2 border-t border-[#E8DDCF] pt-4 sm:flex-row sm:justify-end">

          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="rounded-lg border border-[#E8DDCF] px-5 py-2 text-xs font-semibold text-[#6B5846] transition hover:bg-[#FAF7F2]"
            >
              Cancel
            </button>
          )}

          <button
            type="submit"
            disabled={saving || uploading || loadingProducts}
            className="flex items-center justify-center gap-2 rounded-lg bg-[#3E3025] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#594433] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? (
              <>
                <Loader2 size={13} className="animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save size={13} />
                {recipe ? 'Update Recipe' : 'Save Recipe'}
              </>
            )}
          </button>

        </div>

      </form>
    </div>
  )
}
