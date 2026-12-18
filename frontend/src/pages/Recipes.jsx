
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Clock, ChefHat, ArrowRight } from 'lucide-react'
import { getRecipes } from '../services/api'

export default function Recipes() {
  const [recipes, setRecipes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadRecipes = async () => {
      try {
        const data = await getRecipes()
        setRecipes(Array.isArray(data) ? data : data?.items || [])
      } catch (err) {
        console.error('Recipes loading error:', err)
        setError('Unable to load recipes. Please try again later.')
      } finally {
        setLoading(false)
      }
    }

    loadRecipes()
  }, [])

  return (
    <main className="min-h-screen bg-[#faf8f3] px-4 py-8 sm:px-6 lg:px-8">

      <div className="mx-auto max-w-7xl">

        {/* Page Heading */}

        <div className="mb-8 text-center">

          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-amber-800">
            From our kitchen
          </p>

          <h1 className="text-xs font-semibold text-[#493321]">
            Recipes made with love
          </h1>

          <p className="mx-auto mt-2 max-w-xl text-xs leading-5 text-stone-600">
            Discover delicious ways to bring traditional flavours into your kitchen.
          </p>

        </div>

        {/* Loading */}

        {loading ? (

          <p className="py-16 text-center text-xs text-stone-500">
            Loading recipes...
          </p>

        ) : error ? (

          <p className="py-16 text-center text-xs text-red-600">
            {error}
          </p>

        ) : recipes.length === 0 ? (

          /* Empty State */

          <div className="py-16 text-center">

            <ChefHat className="mx-auto mb-3 h-8 w-8 text-amber-800" />

            <h2 className="text-xs font-semibold text-[#493321]">
              No recipes available yet
            </h2>

            <p className="mt-2 text-xs text-stone-500">
              Please check back soon for delicious recipes.
            </p>

          </div>

        ) : (

          /* Recipe Cards */

          <div className="
            grid
            grid-cols-2
            sm:grid-cols-2
            lg:grid-cols-3
            gap-3
            sm:gap-5
            lg:gap-6
            items-stretch
          ">

            {recipes.map((recipe) => (

              <Link
                key={recipe.id}
                to={`/recipes/${recipe.slug}`}
                className="
                  group
                  min-w-0
                  flex
                  flex-col
                  overflow-hidden
                  rounded-xl
                  border border-[#eee5d8]
                  bg-white
                  shadow-sm
                  transition-all
                  duration-300
                  hover:-translate-y-1
                  hover:shadow-lg
                  active:scale-[0.98]
                "
              >

                {/* Aligned Recipe Image */}

                <div className="
                  relative
                  w-full
                  h-[115px]
                  sm:h-[160px]
                  lg:h-[190px]
                  shrink-0
                  overflow-hidden
                  bg-[#f1eadf]
                ">

                  {recipe.image_url ? (

                    <img
                      src={recipe.image_url}
                      alt={recipe.title}
                      loading="lazy"
                      className="
                        absolute
                        inset-0
                        block
                        w-full
                        h-full
                        object-cover
                        object-center
                        transition-transform
                        duration-500
                        ease-in-out
                        group-hover:scale-105
                      "
                    />

                  ) : (

                    <div className="absolute inset-0 flex items-center justify-center">

                      <ChefHat className="h-8 w-8 text-amber-800/40" />

                    </div>

                  )}

                </div>

                {/* Recipe Information */}

                <div className="flex flex-1 flex-col p-3 sm:p-4">

                  {recipe.category && (

                    <p className="mb-1.5 text-[9px] font-semibold uppercase tracking-wider text-amber-800">
                      {recipe.category}
                    </p>

                  )}

                  <h2 className="text-xs font-semibold text-[#493321] transition group-hover:text-amber-800 line-clamp-2">
                    {recipe.title}
                  </h2>

                  {recipe.description && (

                    <p className="mt-2 line-clamp-2 text-xs leading-5 text-stone-600">
                      {recipe.description}
                    </p>

                  )}

                  {/* Preparation Time and View Recipe */}

                  <div className="mt-auto pt-3">

                    <div className="flex items-center justify-between gap-2 border-t border-stone-100 pt-3">

                      <span className="flex items-center gap-1 text-[10px] text-stone-500 shrink-0">

                        <Clock className="h-3 w-3 shrink-0" />

                        {(Number(recipe.prep_time) || 0) +
                          (Number(recipe.cook_time) || 0)} min

                      </span>

                      <span className="flex items-center gap-1 text-[10px] font-semibold text-amber-800">

                        View recipe

                        <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />

                      </span>

                    </div>

                  </div>

                </div>

              </Link>

            ))}

          </div>

        )}

      </div>

    </main>
  )
}
