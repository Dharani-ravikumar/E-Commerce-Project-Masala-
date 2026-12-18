
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import {
  Leaf,
 
  Mail,
  Phone,
  Clock
} from 'lucide-react'

import { getPublicHomePageSettings } from '../../services/homeapi'

const defaultFooterSettings = {
  footer_visible: true,
  footer_customer_care_email: 'nattumasala@gmail.com',
  footer_customer_care_phone: '987876781',
  footer_working_days: 'Monday – Saturday',
  footer_working_hours: '9:00 AM – 6:00 PM'
}

export default function Footer() {
  const [footerSettings, setFooterSettings] = useState(
    defaultFooterSettings
  )

  const [loading, setLoading] = useState(true)

  // ---------------- LOAD FOOTER SETTINGS ----------------

  const loadFooterSettings = useCallback(async () => {
    try {
      const data = await getPublicHomePageSettings()

      if (data) {
        setFooterSettings({
          ...defaultFooterSettings,
          ...data
        })
      }
    } catch (error) {
      console.error('Footer settings loading error:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  // ---------------- LISTEN FOR ADMIN UPDATES ----------------

  useEffect(() => {
    loadFooterSettings()

    // Same browser tab update
    const handleSettingsUpdate = (event) => {
      if (event.detail) {
        setFooterSettings({
          ...defaultFooterSettings,
          ...event.detail
        })
        setLoading(false)
      } else {
        loadFooterSettings()
      }
    }

    // Different browser tab update
    const handleStorageChange = (event) => {
      if (event.key === 'homepage-settings-updated') {
        loadFooterSettings()
      }
    }

    window.addEventListener(
      'homepageSettingsUpdated',
      handleSettingsUpdate
    )

    window.addEventListener(
      'storage',
      handleStorageChange
    )

    return () => {
      window.removeEventListener(
        'homepageSettingsUpdated',
        handleSettingsUpdate
      )

      window.removeEventListener(
        'storage',
        handleStorageChange
      )
    }
  }, [loadFooterSettings])

  // ---------------- VISIBILITY ----------------

  if (loading) return null

  if (footerSettings.footer_visible === false) {
    return null
  }

  // ---------------- FOOTER DATA ----------------

  const customerEmail =
    footerSettings.footer_customer_care_email ||
    defaultFooterSettings.footer_customer_care_email

  const customerPhone =
    footerSettings.footer_customer_care_phone ||
    defaultFooterSettings.footer_customer_care_phone

  const workingDays =
    footerSettings.footer_working_days ||
    defaultFooterSettings.footer_working_days

  const workingHours =
    footerSettings.footer_working_hours ||
    defaultFooterSettings.footer_working_hours

  // ---------------- FOOTER UI ----------------

  return (
    <footer className="bg-espresso text-cream mt-20">

      <div className="container-shell py-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-9">

        {/* BRAND */}

        <div>
          <div className="flex items-center gap-2 mb-3">
            <Leaf className="text-caramel" />

            <span className="font-serif text-xl">
              Nattu Masala
            </span>
          </div>

          <p className="text-[11px] text-cream/65 leading-6 max-w-xs">
            Bringing the warmth of traditional kitchens to your
            everyday cooking, one delicious blend at a time.
          </p>
        </div>

        {/* QUICK LINKS */}

        <div>
          <h3 className="footer-title">
            Quick links
          </h3>

          <div className="grid gap-2 text-[11px] text-cream/70">

            <Link
              to="/shop"
              className="hover:text-caramel transition"
            >
              Shop all
            </Link>

            <Link
              to="/cart"
              className="hover:text-caramel transition"
            >
              Your cart
            </Link>

            <Link
              to="/order-status"
              className="hover:text-caramel transition"
            >
              Track your order
            </Link>

            {/* <Link
              to="/admin"
              className="hover:text-caramel transition"
            >
              Admin
            </Link> */}

          </div>
        </div>

        {/* CUSTOMER CARE */}

        <div>
          <h3 className="footer-title">
            Customer care
          </h3>

          <div className="grid gap-3 text-[11px] text-cream/70">

            {customerEmail && (
              <a
                href={`mailto:${customerEmail}`}
                className="flex items-center gap-2 hover:text-caramel transition break-all"
              >
                <Mail
                  size={14}
                  className="text-caramel shrink-0"
                />

                <span>{customerEmail}</span>
              </a>
            )}

            {customerPhone && (
              <a
                href={`tel:${customerPhone}`}
                className="flex items-center gap-2 hover:text-caramel transition"
              >
                <Phone
                  size={14}
                  className="text-caramel shrink-0"
                />

                <span>{customerPhone}</span>
              </a>
            )}

            <div className="flex items-start gap-2">

              <Clock
                size={14}
                className="text-caramel shrink-0 mt-0.5"
              />

              <div className="grid gap-1">
                <span>{workingDays}</span>
                <span>{workingHours}</span>
              </div>

            </div>

          </div>
        </div>

        {/* SOCIAL MEDIA */}

        <div>
          <h3 className="footer-title">
            Stay connected
          </h3>

          <p className="text-[11px] text-cream/65 leading-5 mb-4">
            Follow along for recipes, kitchen stories and new launches.
          </p>

         
        </div>

      </div>

      {/* COPYRIGHT */}

      <div className="border-t border-white/10 py-4 text-center text-[10px] text-cream/50">
        © {new Date().getFullYear()} Nattu Masala. All rights reserved.
      </div>

    </footer>
  )
}
