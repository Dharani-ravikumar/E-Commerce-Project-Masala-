import { AlertTriangle, X, Trash2 } from 'lucide-react'

export default function DeleteProductModal({
  isOpen,
  product,
  onClose,
  onConfirm,
  loading = false
}) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3">
      <div className="w-full max-w-sm rounded-xl bg-white p-4 shadow-2xl">

        {/* Header */}
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="rounded-full bg-red-100 p-2 text-red-600">
              <AlertTriangle size={16} />
            </div>

            <h2 className="text-xs font-bold text-[#3E3025]">
              Delete Product
            </h2>
          </div>

          <button
            onClick={onClose}
            disabled={loading}
            className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100"
            aria-label="Close"
          >
            <X size={15} />
          </button>
        </div>

        {/* Message */}
        <p className="text-xs leading-5 text-gray-600">
          Are you sure you want to delete{' '}
          <strong className="text-xs text-[#3E3025]">
            {product?.name}
          </strong>
          ?
          This action cannot be undone.
        </p>

        {/* Buttons */}
        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            onClick={onClose}
            disabled={loading}
            className="rounded-lg border border-gray-300 px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            onClick={onConfirm}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
          >
            <Trash2 size={14} />
            {loading ? 'Deleting...' : 'Yes, Delete'}
          </button>
        </div>

      </div>
    </div>
  )
}