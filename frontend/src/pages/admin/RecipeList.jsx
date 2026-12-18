
import { useCallback, useEffect, useState } from 'react'
import {
  Plus,
  Pencil,
  Trash2,
  ChefHat,
  Clock,
  RefreshCw,
  Loader2
} from 'lucide-react'

import {
  getAdminRecipes,
  deleteAdminRecipe
} from '../../services/api'

import RecipeForm from './RecipeForm'

export default function RecipeList() {
  const [recipes, setRecipes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [selectedRecipe, setSelectedRecipe] = useState(null)
  const [deletingId, setDeletingId] = useState(null)

  const token = localStorage.getItem('nattu-admin-token')

  const loadRecipes = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const data = await getAdminRecipes(token)
      setRecipes(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err.message || 'Unable to load recipes.')
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    loadRecipes()
  }, [loadRecipes])

  const handleAdd = () => {
    setSelectedRecipe(null)
    setShowForm(true)
  }

  const handleEdit = (recipe) => {
    setSelectedRecipe(recipe)
    setShowForm(true)
  }

  const handleDelete = async (recipe) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${recipe.title}"?`
    )

    if (!confirmed) return

    try {
      setDeletingId(recipe.id)
      await deleteAdminRecipe(recipe.id, token)

      setRecipes((current) =>
        current.filter((item) => item.id !== recipe.id)
      )
    } catch (err) {
      alert(err.message || 'Unable to delete recipe.')
    } finally {
      setDeletingId(null)
    }
  }

  const handleSaved = () => {
    setShowForm(false)
    setSelectedRecipe(null)
    loadRecipes()
  }

  if (showForm) {
    return (
      <RecipeForm
        recipe={selectedRecipe}
        onSaved={handleSaved}
        onCancel={() => {
          setShowForm(false)
          setSelectedRecipe(null)
        }}
      />
    )
  }

  return (
    <div className="space-y-4 text-xs">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xs font-semibold text-[#493326]">
            Recipes
          </h2>
          <p className="mt-1 text-xs text-[#927B68]">
            Create and manage your cooking recipes.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={loadRecipes}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl border border-[#E5D6C5] px-3 py-2 text-xs font-medium text-[#654B38] hover:bg-[#F8F1E8] disabled:opacity-50"
          >
            <RefreshCw size={14} />
            Refresh
          </button>

          <button
            type="button"
            onClick={handleAdd}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#70452F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#563522]"
          >
            <Plus size={15} />
            Add Recipe
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex min-h-[250px] items-center justify-center gap-3 text-xs text-[#806A57]">
          <Loader2 className="animate-spin" size={18} />
          Loading recipes...
        </div>
      ) : recipes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#DCCBB8] bg-[#FCF9F5] px-5 py-12 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F0E5D8] text-[#80563C]">
            <ChefHat size={26} />
          </div>

          <h3 className="mt-4 text-xs font-semibold text-[#493326]">
            No recipes yet
          </h3>

          <p className="mx-auto mt-2 max-w-md text-xs text-[#927B68]">
            Add your first recipe with an image, ingredients,
            cooking instructions and related products.
          </p>

          <button
            type="button"
            onClick={handleAdd}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#70452F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#563522]"
          >
            <Plus size={15} />
            Add Your First Recipe
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {recipes.map((recipe) => (
            <div
              key={recipe.id}
              className="overflow-hidden rounded-2xl border border-[#E9DED1] bg-white shadow-sm"
            >
              <div className="relative aspect-[16/10] bg-[#F5EEE6]">
                {recipe.image_url ? (
                  <img
                    src={recipe.image_url}
                    alt={recipe.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-[#A78C73]">
                    <ChefHat size={36} />
                  </div>
                )}

                <span
                  className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold ${
                    recipe.is_active
                      ? 'bg-green-100 text-green-700'
                      : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {recipe.is_active ? 'Published' : 'Hidden'}
                </span>
              </div>

              <div className="space-y-3 p-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#A17B5B]">
                    {recipe.category || 'General'}
                  </p>

                  <h3 className="mt-1 text-xs font-semibold text-[#493326]">
                    {recipe.title}
                  </h3>

                  <p className="mt-1 line-clamp-2 text-xs text-[#927B68]">
                    {recipe.description || 'No description added.'}
                  </p>
                </div>

                <div className="flex flex-wrap gap-3 text-xs text-[#806A57]">
                  <span className="flex items-center gap-1">
                    <Clock size={12} />
                    {(Number(recipe.prep_time) || 0) +
                      (Number(recipe.cook_time) || 0)}{' '}
                    min
                  </span>

                  <span>
                    {recipe.difficulty || 'Easy'}
                  </span>

                  <span>
                    {recipe.servings || 2} servings
                  </span>
                </div>

                <div className="flex items-center justify-between border-t border-[#F0E8DF] pt-3">
                  <span className="text-xs text-[#927B68]">
                    {recipe.ingredients?.length || 0} ingredients
                  </span>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleEdit(recipe)}
                      className="flex items-center gap-1 rounded-lg border border-[#E5D6C5] px-2.5 py-1.5 text-xs font-medium text-[#70452F] hover:bg-[#F8F1E8]"
                    >
                      <Pencil size={12} />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(recipe)}
                      disabled={deletingId === recipe.id}
                      className="flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                    >
                      {deletingId === recipe.id ? (
                        <Loader2 size={12} className="animate-spin" />
                      ) : (
                        <Trash2 size={12} />
                      )}
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
