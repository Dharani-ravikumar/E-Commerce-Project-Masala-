import { CalendarDays, UserCircle } from 'lucide-react'

export default function AdminHeader({
  title = 'Dashboard',
  subtitle = 'Welcome to your admin panel'
}) {
  const today = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })

  return (
    <header className="mb-4 flex flex-col gap-3 border-b border-[#E9DFD2] pb-4 sm:flex-row sm:items-center sm:justify-between">

      <div className="pl-12 lg:pl-0">
        <h1 className="text-xs font-bold text-[#3E3025]">
          {title}
        </h1>

        <p className="mt-1 text-xs text-[#8B7866]">
          {subtitle}
        </p>
      </div>

      <div className="flex items-center gap-2 pl-12 lg:pl-0">

        <div className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 shadow-sm">
          <CalendarDays
            size={14}
            className="text-[#A47745]"
          />

          <span className="text-xs font-medium text-[#5B4635]">
            {today}
          </span>
        </div>

        <div className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 shadow-sm">
          <UserCircle
            size={16}
            className="text-[#A47745]"
          />

          <span className="text-xs font-semibold text-[#5B4635]">
            Admin
          </span>
        </div>

      </div>
    </header>
  )
}