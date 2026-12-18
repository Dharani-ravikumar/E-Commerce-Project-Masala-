
const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

// ==============================
// COMMON API REQUEST
// ==============================

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({}))

    let message = 'Something went wrong'

    if (Array.isArray(error.detail)) {
      message = error.detail
        .map(item => item.msg || JSON.stringify(item))
        .join(', ')
    } else if (typeof error.detail === 'string') {
      message = error.detail
    } else if (error.detail) {
      message = JSON.stringify(error.detail)
    }

    throw new Error(message)
  }

  if (response.status === 204) {
    return null
  }

  return response.json()
}

// ==============================
// PRODUCTS
// ==============================


// Get ALL products for Admin (Active + Inactive)
export const getAdminProducts = (token) =>
  request('/admin/products', {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
export const getAdminProduct = (id, token) =>
  request(`/admin/products/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })

export const getProducts = () =>
  request('/products')

export const createAdminProduct = (data, token) =>
  request('/products', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(data)
  })

export const updateAdminProduct = (id, data, token) =>
  request(`/products/${id}`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(data)
  })

export const deleteAdminProduct = (id, token) =>
  request(`/products/${id}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`
    }
  })

// ==============================
// CATEGORIES
// ==============================

export const getCategories = () =>
  request('/categories')

// Create category (Admin)
export const createAdminCategory = (data, token) =>
  request('/categories', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(data)
  })

// ==============================
// CUSTOMER ORDERS
// ==============================

export const placeOrder = (data) =>
  request('/orders', {
    method: 'POST',
    body: JSON.stringify(data)
  })

export const getOrder = (id, phone) =>
  request(
    `/orders/${id}?phone=${encodeURIComponent(phone)}`
  )

export const cancelOrder = (id, phone) =>
  request(
    `/orders/${id}/cancel?phone=${encodeURIComponent(phone)}`,
    {
      method: 'PATCH'
    }
  )

// ==============================
// ADMIN
// ==============================

export const adminLogin = (data) =>
  request('/admin/login', {
    method: 'POST',
    body: JSON.stringify(data)
  })

export const getAdminOrders = (token) =>
  request('/admin/orders', {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })

export const updateOrderStatus = (id, status, token) =>
  request(`/admin/orders/${id}/status`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ status })
  })

// ==============================
// COUPONS
// ==============================

export const getAdminCoupons = (token) =>
  request('/admin/coupons', {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })

export const createAdminCoupon = (data, token) =>
  request('/admin/coupons', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(data)
  })

export const updateAdminCoupon = (id, data, token) =>
  request(`/admin/coupons/${id}`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(data)
  })

export const deleteAdminCoupon = (id, token) =>
  request(`/admin/coupons/${id}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`
    }
  })

// Existing coupon aliases

export const getCoupons = (token) =>
  request('/admin/coupons', {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })

export const createCoupon = (data, token) =>
  request('/admin/coupons', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(data)
  })

export const updateCoupon = (id, data, token) =>
  request(`/admin/coupons/${id}`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(data)
  })

export const deleteCoupon = (id, token) =>
  request(`/admin/coupons/${id}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`
    }
  })

// ==============================
// CUSTOMER COUPONS
// ==============================

export const getAvailableCoupons = () =>
  request('/coupons/available')
 export async function validateCoupon(couponCode, orderAmount, phone) {
  return request('/coupons/validate', {
    method: 'POST',
    body: JSON.stringify({
      coupon_code: couponCode,
      order_amount: orderAmount,
      phone
    })
  })
}

// ==============================
// INVENTORY MANAGEMENT
// ==============================

export const getAdminInventory = (token) =>
  request('/admin/inventory', {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })

export const addStockMovement = (productId, data, token) =>
  request(`/admin/inventory/${productId}/movements`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(data)
  })

export const updateMinimumStock = (
  productId,
  min_stock_level,
  token
) =>
  request(`/admin/inventory/${productId}/minimum-stock`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ min_stock_level })
  })

export const getStockMovements = (token, productId = '') =>
  request(
    `/admin/inventory/movements${
      productId ? `?product_id=${productId}` : ''
    }`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  )

// ==============================
// IMAGE UPLOAD - RUSTFS
// ==============================

export const uploadAdminImage = async (file, token) => {
  const formData = new FormData()
  formData.append('file', file)

  const response = await fetch(
    `${API_URL}/admin/images/upload`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`
      },
      body: formData
    }
  )

  if (!response.ok) {
    const error = await response.json().catch(() => ({}))

    let message = 'Image upload failed'

    if (typeof error.detail === 'string') {
      message = error.detail
    } else if (Array.isArray(error.detail)) {
      message = error.detail
        .map(item => item.msg || JSON.stringify(item))
        .join(', ')
    }

    throw new Error(message)
  }

  return response.json()
}

// ==============================
// RECIPES
// ==============================

// Get customer recipes

export const getRecipes = () =>
  request('/recipes')

// Get one recipe

export const getRecipe = (slug) =>
  request(`/recipes/${encodeURIComponent(slug)}`)

// Get admin recipes

export const getAdminRecipes = (token) =>
  request('/admin/recipes', {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })

// Create recipe

export const createAdminRecipe = (data, token) =>
  request('/admin/recipes', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(data)
  })

// Update recipe

export const updateAdminRecipe = (id, data, token) =>
  request(`/admin/recipes/${id}`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(data)
  })

// Delete recipe

export const deleteAdminRecipe = (id, token) =>
  request(`/admin/recipes/${id}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`
    }
  })

// ==============================
// HOMEPAGE SETTINGS
// ==============================

export const getHomepage = () =>
  request('/homepage')

export const getAdminHomepage = (token) =>
  request('/admin/homepage', {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })

export const updateAdminHomepage = (data, token) =>
  request('/admin/homepage', {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(data)
  })

// ==============================
// HERO BANNER
// ==============================

export const getHeroBanner = () =>
  request('/hero-banner')

export const getAdminHeroBanner = (token) =>
  request('/admin/hero-banner', {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })

export const updateHeroBanner = (data, token) =>
  request('/admin/hero-banner', {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(data)
  })

export const uploadHeroBannerImage = async (file, token) => {
  const formData = new FormData()
  formData.append('file', file)

  const response = await fetch(`${API_URL}/admin/hero-banner/image`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`
    },
    body: formData
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({}))
    throw new Error(error.detail || 'Hero banner image upload failed')
  }

  return response.json()
}

// ==============================
// CATEGORY IMAGE UPLOAD
// ==============================

export const uploadCategoryImage = async (categoryId, file, token) => {
  const formData = new FormData()
  formData.append('file', file)

  const response = await fetch(
    `${API_URL}/admin/categories/${categoryId}/image`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`
      },
      body: formData
    }
  )

  if (!response.ok) {
    const error = await response.json().catch(() => ({}))
    throw new Error(error.detail || 'Category image upload failed')
  }

  return response.json()
}

// ==============================
// ADMIN CUSTOMER MESSAGES
// ==============================

export const getAdminMessages = (token) =>
  request('/admin/messages', {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })

export const getOrderMessages = (orderId, token) =>
  request(`/admin/orders/${orderId}/messages`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })

// ==============================
// CUSTOMER REPLY INTEGRATION
// ==============================

export const sendCustomerReply = (data) =>
  request('/integrations/apps-script/customer-reply', {
    method: 'POST',
    body: JSON.stringify(data)
  })
  
// ==========================================
// SEND ADMIN REPLY TO CUSTOMER
// ==========================================

export const sendOrderMessage = (orderId, message, token) =>
  request(`/admin/orders/${orderId}/reply`, {
    method: 'POST',
    body: JSON.stringify({ message }),
    headers: {
      Authorization: `Bearer ${token}`
    }
  })

 