
import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import {
  Menu,
  X,
  ShoppingBag,
  Search,
  Leaf
} from 'lucide-react'

import { useCart } from '../../context/CartContext'
import CartDrawer from '../CartDrawer'

const links = [
  ['Home', '/'],
  ['Shop all', '/shop'],
  ['Recipes', '/recipes'],
  ['About', '/about'],
  ['Contact', '/contact'],
  ['Track order', '/order-status']
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)

  const { count } = useCart()

  return (
    <>
      <header className="sticky top-0 z-40 bg-cream/95 backdrop-blur border-b border-sand">

        {/* Announcement bar */}
        <div className="bg-cocoa text-cream text-center py-2 text-[10px] tracking-[.18em] uppercase">
          A little tradition in every sprinkle · Made for your kitchen
        </div>

        {/* Main navbar */}
        <div className="container-shell flex items-center justify-between h-[68px]">

          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2"
            onClick={() => {
              setOpen(false)
              setCartOpen(false)
            }}
          >
            <span className="w-9 h-9 rounded-full bg-caramel text-white grid place-items-center">
              <Leaf size={17} />
            </span>

            <span>
              <span className="block font-serif text-xl font-semibold text-cocoa leading-5">
                Nattu Masala
              </span>

              <span className="text-[9px] tracking-[.2em] uppercase text-caramel">
                Taste of tradition
              </span>
            </span>
          </Link>

          {/* Desktop navigation */}
          <nav className="hidden lg:flex items-center gap-7">
            {links.map(([label, to]) => (
              <NavLink
                key={label}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `text-xs hover:text-caramel transition ${
                    isActive
                      ? 'text-caramel font-semibold'
                      : 'text-espresso'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-4">

            {/* Search */}
            <Link
              to="/shop"
              aria-label="Search products"
              className="text-cocoa hover:text-caramel"
            >
              <Search size={17} />
            </Link>

            {/* Cart */}
            <button
              type="button"
              onClick={() => {
                setCartOpen(true)
                setOpen(false)
              }}
              className="relative text-cocoa hover:text-caramel transition"
              aria-label="Shopping cart"
              aria-expanded={cartOpen}
            >
              <ShoppingBag size={19} />

              <span className="absolute -top-2 -right-2 rounded-full bg-caramel text-white text-[9px] min-w-4 h-4 px-1 grid place-items-center">
                {count}
              </span>
            </button>

            {/* Mobile menu button */}
            <button
              type="button"
              className="lg:hidden text-cocoa"
              onClick={() => setOpen(!open)}
              aria-label="Toggle menu"
              aria-expanded={open}
            >
              {open ? <X /> : <Menu />}
            </button>

          </div>
        </div>

        {/* Mobile navigation */}
        {open && (
          <nav className="lg:hidden border-t border-sand bg-cream px-5 py-3 grid gap-3">
            {links.map(([label, to]) => (
              <NavLink
                onClick={() => setOpen(false)}
                key={label}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `text-xs py-1 transition ${
                    isActive
                      ? 'text-caramel font-semibold'
                      : 'text-cocoa'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
        )}

      </header>

      {/* Cart and checkout drawer */}
      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
      />
    </>
  )
}
