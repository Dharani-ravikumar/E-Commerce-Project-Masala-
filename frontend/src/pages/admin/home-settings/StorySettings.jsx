import {
  Loader2,
  Upload,
  ImagePlus
} from 'lucide-react'

import {
  SettingsInput,
  SettingsTextarea,
  SettingsVisibility
} from './SettingsInput'

export default function StorySettings({
  form,
  storyPreview,
  uploading,
  handleChange,
  handleImageUpload
}) {
  return (
    <section className="bg-white border rounded-xl p-4 sm:p-5 space-y-4">
      <h3 className="text-sm font-semibold text-stone-800">
        Our Story Section
      </h3>

      <div>
        <label className="text-xs font-medium text-stone-600">
          Story Image
        </label>

        <div className="grid md:grid-cols-2 gap-5 items-center mt-2">
          <div className="border border-dashed rounded-xl min-h-[180px] flex items-center justify-center bg-stone-50 overflow-hidden">
            {storyPreview || form.story_image_url ? (
              <img
                src={storyPreview || form.story_image_url}
                alt="Our story preview"
                className="w-full max-h-[240px] object-cover"
              />
            ) : (
              <div className="text-center text-stone-400 p-5">
                <ImagePlus size={35} className="mx-auto mb-2" />

                <p className="text-xs">
                  No story image uploaded
                </p>
              </div>
            )}
          </div>

          <div className="space-y-3">
            <label className="flex items-center justify-center gap-2 bg-stone-800 text-white rounded-lg px-4 py-3 text-xs cursor-pointer hover:bg-stone-700">
              {uploading ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <Upload size={15} />
              )}

              {uploading ? 'Uploading...' : 'Upload Story Image'}

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageUpload}
                disabled={uploading}
                className="hidden"
              />
            </label>

            <SettingsInput
              label="Image URL"
              name="story_image_url"
              value={form.story_image_url}
              onChange={handleChange}
              placeholder="Story image URL"
            />
          </div>
        </div>
      </div>

      <SettingsInput
        label="Small Top Text"
        name="story_eyebrow"
        value={form.story_eyebrow}
        onChange={handleChange}
      />

      <SettingsInput
        label="Story Heading"
        name="story_title"
        value={form.story_title}
        onChange={handleChange}
      />

      <SettingsTextarea
        label="Story Description"
        name="story_description"
        value={form.story_description}
        onChange={handleChange}
        rows={4}
      />

      <div className="grid sm:grid-cols-2 gap-4">
        <SettingsInput
          label="Button Text"
          name="story_button_text"
          value={form.story_button_text}
          onChange={handleChange}
        />

        <SettingsInput
          label="Button Link"
          name="story_button_link"
          value={form.story_button_link}
          onChange={handleChange}
        />
      </div>

      <div className="border-t pt-4">
        <SettingsVisibility
          label="Show Our Story Section"
          checked={form.story_visible}
          onChange={(e) =>
            handleChange({
              target: {
                name: 'story_visible',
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