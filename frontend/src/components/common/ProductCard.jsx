
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ShoppingBag,
  Check,
  Info,
  X,
  Leaf,
  FileText,
  Flame
} from 'lucide-react'
import { useCart } from '../../context/CartContext'

export default function ProductCard({
  product,
  showPurchaseControls = true
}) {
  const { addToCart, items } = useCart()

  const stock = Number(product.stock_quantity ?? 0)

  const cartItem = items.find(
    item => String(item.id) === String(product.id)
  )

  const cartQuantity = cartItem ? cartItem.quantity : 0
  const remainingStock = Math.max(0, stock - cartQuantity)

  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)
  const [notice, setNotice] = useState(null)
  const [showInfo, setShowInfo] = useState(false)

  const timerRef = useRef(null)

  // ---------------- SPICE LEVEL ----------------

  const spiceLevel = String(product.spice_level || '')
    .toLowerCase()
    .trim()

  const spiceConfig = {
    mild: {
      label: 'Mild',
      className: 'bg-green-50 text-green-700 border-green-200'
    },
    medium: {
      label: 'Medium',
      className: 'bg-orange-50 text-orange-700 border-orange-200'
    },
    spicy: {
      label: 'Spicy',
      className: 'bg-red-50 text-red-700 border-red-200'
    },
    hot: {
      label: 'Spicy',
      className: 'bg-red-50 text-red-700 border-red-200'
    }
  }

  const spice = spiceConfig[spiceLevel]

  // ---------------- QUANTITY ----------------

  useEffect(() => {
    if (!showPurchaseControls) return

    setQuantity(previous =>
      remainingStock <= 0
        ? 0
        : Math.min(Math.max(previous, 1), remainingStock)
    )
  }, [remainingStock, showPurchaseControls])

  useEffect(() => {
    return () => clearTimeout(timerRef.current)
  }, [])

  // ---------------- ADD TO CART ----------------

  const handleAddToCart = () => {
    if (quantity < 1) {
      setNotice({
        type: 'error',
        message: 'This product is out of stock.'
      })
      return
    }

    const result = addToCart(product, quantity)

    if (result?.success) {
      setAdded(true)
      setNotice(null)

      clearTimeout(timerRef.current)

      timerRef.current = setTimeout(() => {
        setAdded(false)
      }, 3000)
    } else {
      setAdded(false)
      setNotice({
        type: 'error',
        message: result?.message || 'Unable to add this product to cart.'
      })
    }
  }

  // ---------------- PRODUCT INFORMATION ----------------

  const ingredients = product.ingredients

  const hasIngredients = Array.isArray(ingredients)
    ? ingredients.length > 0
    : Boolean(ingredients)

  const hasDescription = Boolean(product.description)

  return (
    <article className="group min-w-0">

      {/* Product Image */}

      <div className="
        relative
        w-full
        max-w-[190px]
        sm:max-w-[210px]
        lg:max-w-[225px]
        mx-auto
      ">

        <Link
          to={`/shop?product=${product.id}`}
          className="
            relative block
            w-full
            overflow-hidden
            rounded-[14px]
            bg-[#F1E7D9]
            aspect-square
            shadow-sm
            transition-shadow duration-300
            group-hover:shadow-md
            group-active:shadow-md
          "
        >
          <div className="
            absolute inset-0
            flex items-center justify-center
            overflow-hidden
            rounded-[14px]
            p-3 sm:p-4
          ">
            <img
              src={product.image_url || '/placeholders/product.svg'}
              alt={product.name}
              loading="lazy"
              onError={(e) => {
                e.currentTarget.onerror = null
                e.currentTarget.src = '/placeholders/product.svg'
              }}
              className="
                block
                w-full h-full
                rounded-[14px]
                object-contain
                transform-gpu
                transition-transform
                duration-500
                ease-in-out
                group-hover:scale-105
                group-active:scale-105
                motion-reduce:transition-none
              "
            />
          </div>

          {/* Spice Level Badge */}

          {spice && (
            <span
              className={`
                absolute top-2 left-2 sm:top-3 sm:left-3
                z-10
                inline-flex items-center gap-1
                rounded-full
                border
                px-2 py-1
                text-[8px] sm:text-[9px]
                font-semibold
                shadow-sm
                ${spice.className}
              `}
              title={`Spice level: ${spice.label}`}
            >
              <Flame size={11} strokeWidth={2.5} />
              {spice.label}
            </span>
          )}

          {/* Bestseller Badge */}

          {product.is_bestseller && (
            <span className="
              absolute top-2 right-2 sm:top-3 sm:right-3
              z-10
              bg-cream text-cocoa
              rounded-full
              px-2.5 py-1
              text-[8px] sm:text-[9px]
              tracking-wider uppercase
              shadow-sm
            ">
              Bestseller
            </span>
          )}

        </Link>

        {/* Information Icon */}

        <button
          type="button"
          onClick={() => setShowInfo(true)}
          aria-label={`View description and ingredients for ${product.name}`}
          title="View product information"
          className="
            absolute
            bottom-2
            right-2
            z-20
            flex
            items-center
            justify-center
            w-8 h-8
            rounded-full
            bg-[#FFFCF8]/95
            text-[#654832]
            shadow-md
            border border-[#E9DED0]
            hover:bg-[#654832]
            hover:text-white
            active:scale-90
            transition-all
            duration-200
          "
        >
          <Info size={16} strokeWidth={2} />
        </button>

      </div>

      {/* Product Details */}

      <div className="pt-3 max-w-[225px] mx-auto">

        <p className="text-[9px] uppercase tracking-[.16em] text-caramel mb-1">
          {product.weight || 'Fresh blend'}
        </p>

        <Link
          to={`/shop?product=${product.id}`}
          className="
            font-serif
            text-sm sm:text-[15px]
            text-espresso
            hover:text-caramel
            transition-colors duration-300
            line-clamp-2
          "
        >
          {product.name}
        </Link>

        {/* Price */}

        <div className="flex gap-2 items-center mt-2">
          <span className="text-xs font-semibold text-cocoa">
            ₹{product.price}
          </span>

          {product.mrp && (
            <span className="text-[10px] text-stone-400 line-through">
              ₹{product.mrp}
            </span>
          )}
        </div>

        {/* Purchase Controls - Shop Page Only */}

        {showPurchaseControls && (
          <>
            {/* Available Stock */}

            <p className={`text-[11px] mt-2 font-medium ${
              remainingStock > 0
                ? 'text-green-700'
                : 'text-red-600'
            }`}>
              {remainingStock > 0
                ? `${remainingStock} items available`
                : 'Out of stock'}
            </p>

            {/* Quantity Selector */}

            <div className="flex items-center gap-2 mt-3">

              <div className="
                flex items-center
                border border-sand
                rounded-full
                overflow-hidden
                shrink-0
              ">
                <button
                  type="button"
                  disabled={quantity <= 1}
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  className="px-2.5 py-2 text-cocoa disabled:opacity-30"
                >
                  −
                </button>

                <span className="text-xs min-w-5 text-center">
                  {quantity}
                </span>

                <button
                  type="button"
                  disabled={quantity >= remainingStock}
                  onClick={() =>
                    setQuantity(q => Math.min(remainingStock, q + 1))
                  }
                  className="px-2.5 py-2 text-cocoa disabled:opacity-30"
                >
                  +
                </button>
              </div>

              {/* Add to Cart */}

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={remainingStock <= 0 || quantity < 1}
                className={`flex-1 min-w-0 flex items-center justify-center gap-1.5 rounded-full text-white py-2 px-2 text-[10px] sm:text-[11px] transition disabled:opacity-40 disabled:cursor-not-allowed ${
                  added
                    ? 'bg-green-700'
                    : 'bg-cocoa hover:bg-caramel'
                }`}
              >
                {added ? (
                  <>
                    <Check size={13} />
                    Added
                  </>
                ) : (
                  <>
                    <ShoppingBag size={13} />
                    Add to Cart
                  </>
                )}
              </button>

            </div>

            {/* Error Message */}

            {notice && (
              <p
                role="alert"
                className="text-[11px] mt-3 text-red-600"
              >
                {notice.message}
              </p>
            )}
          </>
        )}

      </div>

      {/* Product Information Popup */}

      {showInfo && (
        <div
          className="
            fixed inset-0 z-[100]
            flex items-center justify-center
            bg-black/40
            p-4
          "
          onClick={() => setShowInfo(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${product.name} product information`}
            onClick={(e) => e.stopPropagation()}
            className="
              relative
              w-full
              max-w-[380px]
              max-h-[80vh]
              overflow-y-auto
              rounded-2xl
              bg-[#FFFCF8]
              p-5 sm:p-6
              shadow-2xl
            "
          >

            {/* Popup Header */}

            <div className="
              flex
              items-center
              justify-between
              gap-3
              border-b
              border-[#E9DED0]
              pb-3
            ">
              <div>
                <p className="
                  text-[7px]
                  uppercase
                  tracking-[.16em]
                  text-[#A47745]
                  font-semibold
                ">
                  Product Details
                </p>

                <h3 className="
                  font-serif
                  text-xs
                  text-[#493426]
                  mt-1
                ">
                  {product.name}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setShowInfo(false)}
                aria-label="Close product information"
                className="
                  flex items-center justify-center
                  w-8 h-8
                  rounded-full
                  bg-[#F1E7D9]
                  text-[#654832]
                  hover:bg-[#E8D7C2]
                  transition
                  shrink-0
                "
              >
                <X size={16} />
              </button>
            </div>

            {/* Spice Level */}

            {spice && (
              <div className="mt-4">
                <span className={`
                  inline-flex items-center gap-1.5
                  rounded-full border
                  px-3 py-1.5
                  text-[10px] font-semibold
                  ${spice.className}
                `}>
                  <Flame size={13} />
                  Spice Level: {spice.label}
                </span>
              </div>
            )}

            {/* Description */}

            <div className="mt-5">
              <h4 className="
                flex items-center gap-2
                text-xs font-semibold
                text-[#654832]
                mb-2
              ">
                <FileText size={15} className="text-[#A47745]" />
                Description
              </h4>

              {hasDescription ? (
                <p className="
                  text-xs leading-6
                  text-stone-600
                  whitespace-pre-line
                ">
                  {product.description}
                </p>
              ) : (
                <p className="text-xs text-stone-400 italic">
                  Description is not available yet.
                </p>
              )}
            </div>

            {/* Ingredients */}

            <div className="
              mt-5 pt-4
              border-t border-[#E9DED0]
            ">
              <h4 className="
                flex items-center gap-2
                text-xs font-semibold
                text-[#654832]
                mb-2
              ">
                <Leaf size={15} className="text-[#A47745]" />
                Ingredients
              </h4>

              {hasIngredients ? (
                Array.isArray(ingredients) ? (
                  <ul className="
                    list-disc pl-5
                    space-y-1.5
                    text-xs leading-5
                    text-stone-600
                  ">
                    {ingredients.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="
                    text-xs leading-6
                    text-stone-600
                    whitespace-pre-line
                  ">
                    {ingredients}
                  </p>
                )
              ) : (
                <p className="text-xs text-stone-400 italic">
                  Ingredients are not available yet.
                </p>
              )}
            </div>

            {/* Close Button */}

            {/* <button
              type="button"
              onClick={() => setShowInfo(false)}
              className="
                w-full mt-6
                rounded-full
                bg-[#654832]
                hover:bg-[#A47745]
                text-white
                py-2.5
                text-xs font-medium
                transition
              "
            >
              Close
            </button> */}

          </div>
        </div>
      )}

    </article>
  )
}
