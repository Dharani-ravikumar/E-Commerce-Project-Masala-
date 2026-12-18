
import { useState } from 'react'
import { ChevronDown, ChevronUp, Check, Image as ImageIcon } from 'lucide-react'

import {
  SettingsInput,
  SettingsTextarea,
  SettingsVisibility
} from './SettingsInput'

export default function BestsellersSettings({
  form,
  products,
  handleChange,
  handleProductSelection
}) {
  const [dropdownOpen, setDropdownOpen] = useState(false)

  const selectedProducts = products.filter((product) =>
    form.bestseller_product_ids.includes(String(product.id))
  )

  return (
    <section className="bg-white border rounded-xl p-4 sm:p-5 space-y-4">
      <h3 className="text-sm font-semibold text-stone-800">
        Bestsellers Section
      </h3>

      <SettingsInput
        label="Small Top Text"
        name="bestsellers_eyebrow"
        value={form.bestsellers_eyebrow}
        onChange={handleChange}
      />

      <SettingsInput
        label="Section Heading"
        name="bestsellers_title"
        value={form.bestsellers_title}
        onChange={handleChange}
      />

      <SettingsTextarea
        label="Description"
        name="bestsellers_description"
        value={form.bestsellers_description}
        onChange={handleChange}
      />

      <div>
        <h4 className="text-xs font-medium text-stone-600 mb-2">
          Select Bestseller Products
        </h4>

        {products.length === 0 ? (
          <p className="text-xs text-stone-400">
            No products found.
          </p>
        ) : (
          <>
            <button
              type="button"
              onClick={() => setDropdownOpen((prev) => !prev)}
              className="w-full flex items-center justify-between gap-3 border rounded-lg px-3 py-3 text-xs text-stone-700 bg-white hover:bg-stone-50"
            >
              <span>
                {selectedProducts.length > 0
                  ? `${selectedProducts.length} product(s) selected`
                  : 'Choose bestseller products'}
              </span>

              {dropdownOpen ? (
                <ChevronUp size={16} />
              ) : (
                <ChevronDown size={16} />
              )}
            </button>

            {dropdownOpen && (
              <div className="border rounded-lg mt-2 p-2 space-y-1 max-h-64 overflow-y-auto">
                {products.map((product) => {
                  const productId = String(product.id)
                  const isSelected =
                    form.bestseller_product_ids.includes(productId)

                  return (
                    <label
                      key={product.id}
                      className="flex items-center gap-3 p-2 rounded-lg cursor-pointer hover:bg-stone-50"
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleProductSelection(productId)}
                        className="accent-stone-800 shrink-0"
                      />

                      <div className="w-12 h-12 rounded-lg bg-stone-100 border overflow-hidden shrink-0 flex items-center justify-center">
                        {product.image_url ? (
                          <img
                            src={product.image_url}
                            alt={product.name}
                            className="w-full h-full object-contain"
                          />
                        ) : (
                          <ImageIcon size={18} className="text-stone-400" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-stone-800 truncate">
                          {product.name}
                        </p>

                        <p className="text-[11px] text-stone-500 mt-1">
                          ₹{product.price}
                        </p>
                      </div>

                      {isSelected && (
                        <Check
                          size={15}
                          className="text-green-600 shrink-0"
                        />
                      )}
                    </label>
                  )
                })}
              </div>
            )}

            {selectedProducts.length > 0 && (
              <div className="mt-3 border rounded-lg p-3">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-semibold text-stone-700">
                    Selected Products
                  </p>

                  <span className="text-[10px] text-stone-400">
                    {selectedProducts.length} selected
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {selectedProducts.map((product) => (
                    <div
                      key={product.id}
                      className="flex items-center gap-2 border bg-stone-50 rounded-lg p-1.5 pr-2"
                    >
                      <div className="w-9 h-9 rounded-md bg-white border overflow-hidden shrink-0">
                        {product.image_url ? (
                          <img
                            src={product.image_url}
                            alt={product.name}
                            className="w-full h-full object-contain"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <ImageIcon size={14} className="text-stone-400" />
                          </div>
                        )}
                      </div>

                      <span className="text-[11px] text-stone-700 max-w-28 truncate">
                        {product.name}
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          handleProductSelection(String(product.id))
                        }
                        className="text-stone-400 hover:text-red-600 text-sm"
                        aria-label={`Remove ${product.name}`}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        <p className="text-[11px] text-stone-400 mt-2">
          Leave all unchecked to use products marked as bestsellers.
        </p>
      </div>

      <div className="border-t pt-4">
        <SettingsVisibility
          label="Show Bestsellers Section"
          checked={form.bestsellers_visible}
          onChange={(e) =>
            handleChange({
              target: {
                name: 'bestsellers_visible',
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
