
const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(options.headers || {}),
    },
  })

  const result = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(
      result?.detail || 'Something went wrong. Please try again.'
    )
  }

  return result
}

export function getHomePageSettings(token) {
  return request('/admin/homepage', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}

export async function updateHomePageSettings(data, token) {
  const result = await request('/admin/homepage', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  })

  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('homepageSettingsUpdated', {
        detail: result,
      })
    )

    try {
      localStorage.setItem(
        'homepage-settings-updated',
        String(Date.now())
      )
    } catch (error) {
      console.error('Homepage update notification error:', error)
    }
  }

  return result
}

export function getPublicHomePageSettings() {
  return request('/homepage')
}
