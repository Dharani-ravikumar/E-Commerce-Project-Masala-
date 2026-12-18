export default function StatCard({
  title,
  value,
  icon: Icon,
  description,
  iconBg = 'bg-[#F5E8D8]',
  iconColor = 'text-[#9A6B3F]'
}) {
  return (
    <div className="rounded-xl border border-[#EDE3D7] bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-md">

      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-[#8B7866]">
            {title}
          </p>

          <h2 className="mt-2 text-xs font-bold text-[#3E3025]">
            {value}
          </h2>
        </div>

        <div className={`rounded-lg p-2 ${iconBg} ${iconColor}`}>
          {Icon && <Icon size={16} />}
        </div>
      </div>

      {description && (
        <p className="mt-3 text-xs text-[#A08E7D]">
          {description}
        </p>
      )}

    </div>
  )
}