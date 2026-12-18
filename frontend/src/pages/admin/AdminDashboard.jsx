
import {
  Routes,
  Route,
  useLocation
} from 'react-router-dom'

import AdminSidebar from '../../components/admin/AdminSidebar'
import AdminHeader from '../../components/admin/AdminHeader'

import HeroBanner from './HeroBanner'
import HomePageSettings from './HomePageSettings'

import DashboardHome from './DashboardHome'
import AddProduct from './AddProduct'
import AddCategory from './AddCategory'
import ProductList from './ProductList'
import EditProduct from './EditProduct'
import OrderList from './OrderList'
// import CustomerList from './CustomerList'
import CouponList from './CouponList'
import AddCoupon from './AddCoupon'
import Inventory from './Inventory'
import StockMovementHistory from './StockMovementHistory'
import RecipeList from './RecipeList'
import CustomerMessages from './CustomerMessages'
import ContactMessages from './ContactMessages'

// ---------------- PAGE DETAILS ----------------

const pageDetails = {
  '/admin/dashboard': {
    title: 'Dashboard',
    subtitle: 'Welcome to your Nattu Masala admin panel'
  },

  '/admin/dashboard/add-product': {
    title: 'Add Product',
    subtitle: 'Add a new product to your store'
  },

  '/admin/dashboard/add-category': {
    title: 'Add Category',
    subtitle: 'Create a new product category for your store'
  },

  '/admin/dashboard/products': {
    title: 'Products',
    subtitle: 'Manage your store products'
  },

  '/admin/dashboard/edit-product': {
    title: 'Edit Product',
    subtitle: 'Update your product details'
  },

  '/admin/dashboard/orders': {
    title: 'Orders',
    subtitle: 'View and manage customer orders'
  },

  '/admin/dashboard/customers': {
    title: 'Customers',
    subtitle: 'View and manage customer orders'
  },

  '/admin/dashboard/messages': {
    title: 'Messages',
    subtitle: 'View and reply to customer messages'
  },

  '/admin/dashboard/contact-messages': {
    title: 'Contact Messages',
    subtitle: 'View messages submitted through your Contact page'
  },

  '/admin/dashboard/coupons': {
    title: 'Coupons',
    subtitle: 'Manage your store discount coupons'
  },

  '/admin/dashboard/add-coupon': {
    title: 'Add Coupon',
    subtitle: 'Create a new discount coupon'
  },

  '/admin/dashboard/inventory': {
    title: 'Stock Inventory',
    subtitle: 'Manage product quantities and stock levels'
  },

  '/admin/dashboard/stock-movements': {
    title: 'Stock Movement History',
    subtitle: 'View and track all stock changes'
  },

  '/admin/dashboard/recipes': {
    title: 'Recipes',
    subtitle: 'Create and manage your Nattu Masala recipes'
  },

  '/admin/dashboard/hero-banner': {
    title: 'Hero Banner',
    subtitle: 'Manage your customer homepage banner'
  },

  '/admin/dashboard/home-page': {
    title: 'Home Page',
    subtitle: 'Manage your customer homepage sections'
  }
}

// ---------------- ADMIN DASHBOARD ----------------

export default function AdminDashboard() {
  const location = useLocation()

  const currentPath = location.pathname

  const currentPage =
    pageDetails[currentPath] ||
    (
      currentPath.startsWith('/admin/dashboard/edit-product/')
        ? pageDetails['/admin/dashboard/edit-product']
        : pageDetails['/admin/dashboard']
    )

  return (
    <div className="min-h-screen bg-[#FAF7F2]">

      <AdminSidebar />

      <main className="min-h-screen p-3 pt-16 sm:p-4 lg:ml-64 lg:p-6">

        <AdminHeader
          title={currentPage.title}
          subtitle={currentPage.subtitle}
        />

        <Routes>

          {/* DASHBOARD */}

          <Route
            index
            element={<DashboardHome />}
          />

          {/* PRODUCTS */}

          <Route
            path="add-product"
            element={<AddProduct />}
          />

          <Route
            path="add-category"
            element={<AddCategory />}
          />

          <Route
            path="edit-product/:id"
            element={<EditProduct />}
          />

          <Route
            path="products"
            element={<ProductList />}
          />

          {/* CUSTOMERS */}

          {/* <Route
            path="customers"
            element={<CustomerList />}
          /> */}

          {/* ORDER MESSAGES */}

          <Route
            path="messages"
            element={<CustomerMessages />}
          />

          {/* CONTACT MESSAGES */}

          <Route
            path="contact-messages"
            element={<ContactMessages />}
          />

          {/* ORDERS */}

          <Route
            path="orders"
            element={<OrderList />}
          />

          {/* COUPONS */}

          <Route
            path="coupons"
            element={<CouponList />}
          />

          <Route
            path="add-coupon"
            element={<AddCoupon />}
          />

          {/* STOCK INVENTORY */}

          <Route
            path="inventory"
            element={<Inventory />}
          />

          {/* STOCK MOVEMENT HISTORY */}

          <Route
            path="stock-movements"
            element={<StockMovementHistory />}
          />

          {/* RECIPES */}

          <Route
            path="recipes"
            element={<RecipeList />}
          />

          {/* HERO BANNER */}

          <Route
            path="hero-banner"
            element={<HeroBanner />}
          />

          {/* HOMEPAGE SETTINGS */}

          <Route
            path="home-page"
            element={<HomePageSettings />}
          />

          {/* DEFAULT */}

          <Route
            path="*"
            element={<DashboardHome />}
          />

        </Routes>

      </main>
    </div>
  )
}
