
import { NavLink, useNavigate } from 'react-router-dom'
import { useState } from 'react'

import {
  LayoutDashboard,
  Package,
  Boxes,
  ShoppingBag,
  TicketPercent,
  LogOut,
  Menu,
  X,
  Leaf,
  Image as ImageIcon,
  PanelsTopLeft,
  ChefHat,
  History,
  MessageCircle,
  Mail
} from 'lucide-react'

// ---------------- MENU ITEMS ----------------

const menuItems = [
  {
    label: 'Dashboard',
    path: '/admin/dashboard',
    icon: LayoutDashboard,
    end: true
  },
  {
    label: 'Products',
    path: '/admin/dashboard/products',
    icon: Package
  },
  {
    label: 'Stock Inventory',
    path: '/admin/dashboard/inventory',
    icon: Boxes
  },
  {
    label: 'Stock Movement History',
    path: '/admin/dashboard/stock-movements',
    icon: History
  },
  {
    label: 'Orders',
    path: '/admin/dashboard/orders',
    icon: ShoppingBag
  },
  {
    label: 'Messages',
    path: '/admin/dashboard/messages',
    icon: MessageCircle
  },
  {
  label: 'Feedback',
  path: '/admin/dashboard/contact-messages',
  icon: Mail
},
  {
    label: 'Coupons',
    path: '/admin/dashboard/coupons',
    icon: TicketPercent
  },
  {
    label: 'Recipes',
    path: '/admin/dashboard/recipes',
    icon: ChefHat
  },
  {
    label: 'Hero Banner',
    path: '/admin/dashboard/hero-banner',
    icon: ImageIcon
  },
  {
    label: 'Home Page',
    path: '/admin/dashboard/home-page',
    icon: PanelsTopLeft
  }
]

// ---------------- ADMIN SIDEBAR ----------------

export default function AdminSidebar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const navigate = useNavigate()

  // ---------------- LOGOUT ----------------

  const logout = () => {
    localStorage.removeItem('nattu-admin-token')
    navigate('/admin')
  }

  // ---------------- SIDEBAR CONTENT ----------------

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#3E3025] text-white">

      {/* Logo */}

      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-4">
        <div className="rounded-lg bg-[#D8AD70] p-2 text-[#3E3025]">
          <Leaf size={18} />
        </div>

        <div>
          <h2 className="text-xs font-bold">
            Nattu Masala
          </h2>

          <p className="text-xs text-white/60">
            Admin Panel
          </p>
        </div>
      </div>

      {/* Navigation */}

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">

        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-widest text-white/40">
          Menu
        </p>

        {menuItems.map((item) => {
          const Icon = item.icon

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={Boolean(item.end)}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition ${
                  isActive
                    ? 'bg-[#D8AD70] text-[#3E3025]'
                    : 'text-white/75 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon size={15} />
              {item.label}
            </NavLink>
          )
        })}

      </nav>

      {/* Logout */}

      <div className="border-t border-white/10 p-3">
        <button
          onClick={logout}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-white/75 transition hover:bg-red-500/20 hover:text-white"
        >
          <LogOut size={15} />
          Logout
        </button>
      </div>

    </div>
  )

  // ---------------- RENDER ----------------

  return (
    <>
      {/* Mobile Menu Button */}

      <button
        onClick={() => setMobileOpen(true)}
        className="fixed left-4 top-4 z-50 rounded-lg bg-[#3E3025] p-2 text-white shadow-lg lg:hidden"
        aria-label="Open menu"
      >
        <Menu size={18} />
      </button>

      {/* Desktop Sidebar */}

      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar */}

      {mobileOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">

          <button
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-black/50"
            aria-label="Close menu overlay"
          />

          <aside className="absolute inset-y-0 left-0 w-72 shadow-2xl">

            <button
              onClick={() => setMobileOpen(false)}
              className="absolute right-4 top-4 z-10 rounded-lg bg-white/10 p-2 text-white"
              aria-label="Close menu"
            >
              <X size={16} />
            </button>

            {sidebarContent}

          </aside>
        </div>
      )}
    </>
  )
}
