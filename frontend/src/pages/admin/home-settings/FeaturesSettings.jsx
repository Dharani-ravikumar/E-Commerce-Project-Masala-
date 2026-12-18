import {
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown
} from 'lucide-react'

import { SettingsVisibility } from './SettingsInput'

export default function FeaturesSettings({
  form,
  handleFeatureChange,
  addFeature,
  removeFeature,
  moveFeature,
  handleVisibilityChange
}) {
  return (
    <section className="bg-white border rounded-xl p-4 sm:p-5 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold text-stone-800">
          Features Section
        </h3>

        <button
          type="button"
          onClick={addFeature}
          className="flex items-center gap-1 text-xs bg-stone-800 text-white px-3 py-2 rounded-lg hover:bg-stone-700"
        >
          <Plus size={14} />
          Add Feature
        </button>
      </div>

      {form.features.map((feature, index) => (
        <div
          key={index}
          className="border rounded-lg p-4 space-y-3"
        >
          <div className="flex justify-between items-center">
            <p className="text-xs font-semibold text-stone-700">
              Feature {index + 1}
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => moveFeature(index, -1)}
                disabled={index === 0}
                className="p-1 border rounded disabled:opacity-30"
              >
                <ChevronUp size={15} />
              </button>

              <button
                type="button"
                onClick={() => moveFeature(index, 1)}
                disabled={index === form.features.length - 1}
                className="p-1 border rounded disabled:opacity-30"
              >
                <ChevronDown size={15} />
              </button>

              <button
                type="button"
                onClick={() => removeFeature(index)}
                className="p-1 text-red-500 hover:bg-red-50 rounded"
              >
                <Trash2 size={15} />
              </button>
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-stone-600">
              Feature Title
            </label>

            <input
              value={feature.title}
              onChange={(e) =>
                handleFeatureChange(index, 'title', e.target.value)
              }
              className="w-full border rounded-lg p-2.5 text-xs mt-1"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-stone-600">
              Description
            </label>

            <textarea
              value={feature.description}
              onChange={(e) =>
                handleFeatureChange(index, 'description', e.target.value)
              }
              rows={2}
              className="w-full border rounded-lg p-2.5 text-xs mt-1"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-stone-600">
              Icon Name
            </label>

            <select
              value={feature.icon}
              onChange={(e) =>
                handleFeatureChange(index, 'icon', e.target.value)
              }
              className="w-full border rounded-lg p-2.5 text-xs mt-1"
            >
              <option value="Sprout">Sprout</option>
              <option value="Leaf">Leaf</option>
              <option value="PackageCheck">Package Check</option>
              <option value="Heart">Heart</option>
              <option value="ShieldCheck">Shield Check</option>
            </select>
          </div>
        </div>
      ))}

      {form.features.length === 0 && (
        <p className="text-xs text-stone-400">
          No features added. Click Add Feature to create one.
        </p>
      )}

      <div className="border-t pt-4">
        <SettingsVisibility
          label="Show Features Section"
          checked={form.features_visible}
          onChange={(e) =>
            handleVisibilityChange('features_visible', e.target.checked)
          }
        />
      </div>
    </section>
  )
}