
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import {
  ArrowLeft,
  Clock,
  ChefHat,
  Users
} from 'lucide-react'

import { getRecipe } from '../services/api'
import ProductCard from '../components/common/ProductCard'

export default function RecipeDetail() {
  const { slug } = useParams()

  const [recipe, setRecipe] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    const fetchRecipe = async () => {
      try {
        setLoading(true)
        setError('')

        const data = await getRecipe(slug)

        if (active) {
          setRecipe(data)
        }
      } catch (err) {
        if (active) {
          setError('Unable to load recipe.')
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    fetchRecipe()

    return () => {
      active = false
    }
  }, [slug])

  // Loading

  if (loading) {
    return (
      <div className="text-center py-16 text-xs text-stone-600">
        Loading recipe...
      </div>
    )
  }

  // Error

  if (error || !recipe) {
    return (
      <div className="text-center py-16">

        <h2 className="text-xs font-semibold text-stone-800">
          Recipe not found
        </h2>

        <Link
          to="/recipes"
          className="text-xs text-amber-800 underline mt-3 inline-block"
        >
          Back to Recipes
        </Link>

      </div>
    )
  }

  // Related Products

  const relatedProducts = (recipe.related_products || []).map(product => ({
    ...product,

    // Support both API naming formats

    spice_level:
      product.spice_level ??
      product.spiceLevel ??
      '',

    is_bestseller:
      product.is_bestseller ??
      product.isBestseller ??
      false
  }))

  return (
    <main className="bg-[#fffdf8] min-h-screen py-7">

      <div className="max-w-6xl mx-auto px-4">

        {/* Back Button */}

        <Link
          to="/recipes"
          className="flex items-center gap-2 mb-6 text-xs text-stone-600 hover:text-amber-800 transition"
        >
          <ArrowLeft size={14} />
          Back to Recipes
        </Link>

        {/* Recipe Header */}

        <div className="grid md:grid-cols-2 gap-6 md:gap-8">

          {/* Recipe Image */}

          <div className="rounded-2xl overflow-hidden bg-stone-100 max-w-[450px] w-full mx-auto">

            {recipe.image_url ? (
              <img
                src={recipe.image_url}
                alt={recipe.title}
                className="w-full h-[260px] md:h-[320px] object-cover"
              />
            ) : (
              <div className="h-[260px] flex items-center justify-center">
                <ChefHat
                  size={40}
                  className="text-stone-400"
                />
              </div>
            )}

          </div>

          {/* Recipe Information */}

          <div>

            <p className="text-xs text-amber-800 uppercase tracking-widest">
              {recipe.category}
            </p>

            <h1 className="text-xs font-semibold text-stone-900 mt-2">
              {recipe.title}
            </h1>

            <p className="text-xs text-stone-600 mt-3 leading-5">
              {recipe.description}
            </p>

            {/* Recipe Information Cards */}

            <div className="grid grid-cols-3 gap-2 mt-6">

              <div className="bg-amber-50 p-3 rounded-xl">

                <Clock
                  size={15}
                  className="text-amber-800 mb-2"
                />

                <p className="text-[10px] text-stone-500">
                  Preparation
                </p>

                <p className="text-xs font-semibold text-stone-800 mt-1">
                  {recipe.prep_time} min
                </p>

              </div>

              <div className="bg-amber-50 p-3 rounded-xl">

                <Clock
                  size={15}
                  className="text-amber-800 mb-2"
                />

                <p className="text-[10px] text-stone-500">
                  Cooking
                </p>

                <p className="text-xs font-semibold text-stone-800 mt-1">
                  {recipe.cook_time} min
                </p>

              </div>

              <div className="bg-amber-50 p-3 rounded-xl">

                <Users
                  size={15}
                  className="text-amber-800 mb-2"
                />

                <p className="text-[10px] text-stone-500">
                  Servings
                </p>

                <p className="text-xs font-semibold text-stone-800 mt-1">
                  {recipe.servings}
                </p>

              </div>

            </div>

            {/* Difficulty */}

            <p className="text-xs text-stone-600 mt-4">
              Difficulty:{' '}
              <strong className="text-stone-800">
                {recipe.difficulty}
              </strong>
            </p>

          </div>

        </div>

        {/* Ingredients and Instructions */}

        <div className="grid md:grid-cols-2 gap-7 mt-10">

          {/* Ingredients */}

          <section>

            <h2 className="text-xs font-semibold mb-4 text-stone-900">
              Ingredients
            </h2>

            <ul className="space-y-2">

              {(recipe.ingredients || []).map((item, index) => (
                <li
                  key={index}
                  className="text-xs text-stone-700 flex gap-2 leading-5"
                >
                  <span className="text-amber-800">•</span>
                  <span>{item}</span>
                </li>
              ))}

            </ul>

          </section>

          {/* Cooking Instructions */}

          <section>

            <h2 className="text-xs font-semibold mb-4 text-stone-900">
              Cooking Instructions
            </h2>

            <ol className="space-y-3">

              {(recipe.instructions || []).map((item, index) => (
                <li
                  key={index}
                  className="flex gap-3"
                >

                  <span className="w-6 h-6 shrink-0 rounded-full bg-amber-800 text-white text-xs flex items-center justify-center">
                    {index + 1}
                  </span>

                  <p className="text-xs text-stone-700 leading-5">
                    {item}
                  </p>

                </li>
              ))}

            </ol>

          </section>

        </div>

        {/* Related Products */}

        {relatedProducts.length > 0 && (
          <section className="mt-12">

            <div className="text-center mb-7">

              <p className="text-[10px] uppercase tracking-[0.2em] text-amber-800 mb-2">
                Cook with our flavours
              </p>

              <h2 className="text-xs font-semibold text-stone-900">
                Related Nattu Masala Products
              </h2>

              <p className="text-xs text-stone-600 mt-2">
                Discover the products used in this recipe.
              </p>

            </div>

            {/* Product Cards */}

            <div className="
              grid
              grid-cols-2
              sm:grid-cols-2
              md:grid-cols-3
              lg:grid-cols-4
              gap-x-3
              sm:gap-x-4
              gap-y-6
              sm:gap-y-8
            ">

              {relatedProducts.map((product) => (
                <div
                  key={product.id}
                  className="
                    min-w-0
                    transform-gpu
                    transition-all
                    duration-300
                    ease-out
                    hover:-translate-y-1
                    active:scale-[0.98]
                  "
                >
                  <ProductCard product={product} />
                </div>
              ))}

            </div>

          </section>
        )}

      </div>

    </main>
  )
}
