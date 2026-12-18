export function SettingsInput({
  label,
  name,
  value,
  onChange,
  type = 'text',
  placeholder = ''
}) {
  return (
    <div>
      <label className="text-xs font-medium text-stone-600">
        {label}
      </label>

      <input
        type={type}
        name={name}
        value={value ?? ''}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full border rounded-lg p-2.5 text-xs mt-1 outline-none focus:border-stone-500"
      />
    </div>
  )
}

export function SettingsTextarea({
  label,
  name,
  value,
  onChange,
  rows = 3,
  placeholder = ''
}) {
  return (
    <div>
      <label className="text-xs font-medium text-stone-600">
        {label}
      </label>

      <textarea
        name={name}
        value={value ?? ''}
        onChange={onChange}
        rows={rows}
        placeholder={placeholder}
        className="w-full border rounded-lg p-2.5 text-xs mt-1 outline-none focus:border-stone-500"
      />
    </div>
  )
}

export function SettingsVisibility({
  label,
  checked,
  onChange
}) {
  return (
    <label className="flex items-center justify-between gap-3 cursor-pointer">
      <div>
        <p className="text-xs font-semibold text-stone-800">
          {label}
        </p>

        <p className="text-[11px] text-stone-500 mt-1">
          Show or hide this section on the customer homepage.
        </p>
      </div>

      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={Boolean(checked)}
          onChange={onChange}
          className="w-4 h-4 accent-stone-800"
        />

        {checked ? (
          <span className="text-green-600 text-xs">Visible</span>
        ) : (
          <span className="text-stone-400 text-xs">Hidden</span>
        )}
      </div>
    </label>
  )
}