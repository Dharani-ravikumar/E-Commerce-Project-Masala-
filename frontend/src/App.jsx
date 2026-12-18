
import { useEffect } from 'react'
import {
  Routes,
  Route,
  useLocation,
  Navigate
} from 'react-router-dom'

import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'
import Home from './pages/Home'
import Shop from './pages/Shop'
// import Cart from './pages/Cart'
// import Checkout from './pages/Checkout'
import OrderStatus from './pages/OrderStatus'
import AdminDashboard from './pages/admin/AdminDashboard'

import AdminLogin from './pages/AdminLogin'
import About from './pages/about'
import Contact from './pages/contact'
import Recipes from './pages/Recipes'
import RecipeDetail from './pages/RecipeDetail'


export default function App() {
  const location = useLocation()

  // Scroll to top whenever the page changes
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname, location.search])

  // Hide customer layout on admin pages
  const isAdminPage = location.pathname.startsWith('/admin')

  return (
    <div className="min-h-screen flex flex-col">

      {!isAdminPage && <Navbar />}

      <main className="flex-1">
        <Routes>

          {/* CUSTOMER PAGES */}

          <Route path="/" element={<Home />} />

          <Route path="/shop" element={<Shop />} />
{/* 
          <Route path="/cart" element={<Cart />} /> */}

          {/* <Route path="/checkout" element={<Checkout />} /> */}

          <Route
            path="/order-status"
            element={<OrderStatus />}
          />

          <Route path="/about" element={<About />} />

          <Route path="/contact" element={<Contact />} />

          <Route path="/recipes" element={<Recipes />} />

          <Route
            path="/recipes/:slug"
            element={<RecipeDetail />}
          />

          {/* ADMIN LOGIN */}

          <Route
            path="/admin"
            element={<Navigate to="/admin/login" replace />}
          />

          <Route
            path="/admin/login"
            element={<AdminLogin />}
          />

        
          {/* ADMIN DASHBOARD */}

          <Route
            path="/admin/dashboard/*"
            element={<AdminDashboard />}
          />

          {/* FALLBACK */}

          <Route path="*" element={<Home />} />

        </Routes>
      </main>

      {!isAdminPage && <Footer />}

    

    </div>
  )
}
