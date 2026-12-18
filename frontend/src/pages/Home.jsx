
import { Link } from 'react-router-dom'

import {
  ArrowRight,
  Leaf,
  Heart,
  Sprout,
  PackageCheck,
  ShieldCheck
} from 'lucide-react'

import { useEffect, useState } from 'react'

import {
  getCategories,
  getProducts
} from '../services/api'

import {
  categories as fallbackCategories,
  fallbackProducts
} from '../data/fallback'

import ProductCard from '../components/common/ProductCard'
import SectionHeading from '../components/common/SectionHeading'

const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

const defaultHero = {
  eyebrow: 'Rooted in tradition · Made with care',
  heading: 'Bring home the real taste of tradition.',
  subtitle:
    'A thoughtful collection of aromatic masalas and much-loved kitchen essentials, inspired by the flavours we grew up with.',
  image_url: null,
  button_text: 'Explore our blends',
  button_link: '/shop',
  secondary_button_text: 'Our story',
  secondary_button_link: '/about',
  badge_title: 'A pinch of home.',
  badge_subtitle: 'A whole lot of flavour.'
}

const defaultSettings = {
  categories_eyebrow: 'Find your favourite',
  categories_title: 'Shop by category',
  categories_description:
    'From everyday essentials to regional favourites, discover a blend for every meal.',
  categories_visible: true,
  category_ids: [],

  bestsellers_eyebrow: 'Loved in home kitchens',
  bestsellers_title: 'Our bestsellers',
  bestsellers_description:
    'A few much-loved blends that make everyday cooking feel special.',
  bestsellers_visible: true,
  bestseller_product_ids: [],

  story_eyebrow: 'The Nattu Masala way',
  story_title:
    'Good food begins with ingredients that feel like home.',
  story_description:
    'Inspired by the familiar aromas of a traditional kitchen, Nattu Masala celebrates honest flavours, comforting recipes and the joy of sharing a meal.',
  story_image_url: '',
  story_button_text: 'Discover our collection',
  story_button_link: '/shop',
  story_visible: true,

  features_visible: true,
  features: [
    {
      title: 'Carefully selected',
      description: 'Ingredients chosen with care',
      icon: 'Sprout'
    },
    {
      title: 'Flavour-first blends',
      description: 'Made for everyday cooking',
      icon: 'Leaf'
    },
    {
      title: 'Packed with care',
      description: 'A little goodness in every pack',
      icon: 'PackageCheck'
    }
  ],

  section_order: [
    'categories',
    'bestsellers',
    'story',
    'features'
  ]
}

const featureIconMap = {
  Sprout,
  Leaf,
  PackageCheck,
  Heart,
  ShieldCheck
}

export default function Home() {
  const [products, setProducts] = useState(fallbackProducts)
  const [cats, setCats] = useState(fallbackCategories)
  const [hero, setHero] = useState(defaultHero)
  const [homeSettings, setHomeSettings] = useState(defaultSettings)

  // ---------------- NORMALIZE HOMEPAGE SETTINGS ----------------

  const normalizeSettings = (data) => ({
    ...defaultSettings,
    ...data,

    category_ids: Array.isArray(data?.category_ids)
      ? data.category_ids.map(String)
      : [],

    bestseller_product_ids: Array.isArray(
      data?.bestseller_product_ids
    )
      ? data.bestseller_product_ids.map(String)
      : [],

    features: Array.isArray(data?.features)
      ? data.features
      : defaultSettings.features,

    section_order: Array.isArray(data?.section_order)
      ? data.section_order
      : defaultSettings.section_order
  })

  // ---------------- LOAD HOMEPAGE DATA ----------------

  useEffect(() => {
    let isMounted = true

    const loadHomePage = async () => {
      // Load products
      try {
        const productData = await getProducts()

        if (isMounted && Array.isArray(productData)) {
          setProducts(productData)
        }
      } catch (error) {
        console.error('Products loading error:', error)
      }

      // Load categories
      try {
        const categoryData = await getCategories()

        if (isMounted && Array.isArray(categoryData)) {
          setCats(categoryData)
        }
      } catch (error) {
        console.error('Categories loading error:', error)
      }

      // Load homepage settings
      try {
        const response = await fetch(`${API_URL}/homepage`)

        if (!response.ok) {
          throw new Error('Failed to fetch homepage settings')
        }

        const data = await response.json()

        if (isMounted && data) {
          setHomeSettings(normalizeSettings(data))
        }
      } catch (error) {
        console.error('Homepage settings loading error:', error)
      }

      // Load active Hero Banner
      try {
        const response = await fetch(`${API_URL}/hero-banner`)

        if (!response.ok) {
          throw new Error('Failed to fetch hero banner')
        }

        const data = await response.json()

        if (isMounted && data && data.is_active) {
          setHero({
            ...defaultHero,
            ...data
          })
        } else if (isMounted) {
          setHero(defaultHero)
        }
      } catch (error) {
        console.error('Hero banner loading error:', error)
      }
    }

    loadHomePage()

    return () => {
      isMounted = false
    }
  }, [])

  // ---------------- REFRESH HERO BANNER ----------------

  useEffect(() => {
    let isMounted = true

    const refreshHeroBanner = async () => {
      try {
        const response = await fetch(`${API_URL}/hero-banner`)

        if (!response.ok) {
          throw new Error('Failed to refresh hero banner')
        }

        const data = await response.json()

        if (!isMounted) return

        if (data && data.is_active) {
          setHero({
            ...defaultHero,
            ...data
          })
        } else {
          setHero(defaultHero)
        }
      } catch (error) {
        console.error('Hero banner refresh error:', error)
      }
    }

    const handleHeroBannerUpdate = () => {
      refreshHeroBanner()
    }

    const handleStorageChange = (event) => {
      if (event.key === 'hero-banner-updated') {
        refreshHeroBanner()
      }
    }

    const handleWindowFocus = () => {
      refreshHeroBanner()
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        refreshHeroBanner()
      }
    }

    window.addEventListener(
      'heroBannerUpdated',
      handleHeroBannerUpdate
    )

    window.addEventListener('storage', handleStorageChange)
    window.addEventListener('focus', handleWindowFocus)

    document.addEventListener(
      'visibilitychange',
      handleVisibilityChange
    )

    return () => {
      isMounted = false

      window.removeEventListener(
        'heroBannerUpdated',
        handleHeroBannerUpdate
      )

      window.removeEventListener('storage', handleStorageChange)
      window.removeEventListener('focus', handleWindowFocus)

      document.removeEventListener(
        'visibilitychange',
        handleVisibilityChange
      )
    }
  }, [])

  // ---------------- LIVE HOMEPAGE SETTINGS UPDATE ----------------

  useEffect(() => {
    let isMounted = true

    const loadUpdatedHomeSettings = async () => {
      try {
        const response = await fetch(`${API_URL}/homepage`)

        if (!response.ok) {
          throw new Error('Failed to refresh homepage settings')
        }

        const data = await response.json()

        if (!isMounted || !data) return

        setHomeSettings(normalizeSettings(data))
      } catch (error) {
        console.error('Homepage settings refresh error:', error)
      }
    }

    // Same-tab admin updates
    const handleHomepageUpdate = () => {
      loadUpdatedHomeSettings()
    }

    // Other-tab admin updates
    const handleStorage = (event) => {
      if (event.key === 'homepage-settings-updated') {
        loadUpdatedHomeSettings()
      }
    }

    window.addEventListener(
      'homepageSettingsUpdated',
      handleHomepageUpdate
    )

    window.addEventListener('storage', handleStorage)

    return () => {
      isMounted = false

      window.removeEventListener(
        'homepageSettingsUpdated',
        handleHomepageUpdate
      )

      window.removeEventListener('storage', handleStorage)
    }
  }, [])

  // ---------------- CATEGORIES ----------------

  const visibleCategories = homeSettings.category_ids?.length
    ? cats.filter((category) =>
        homeSettings.category_ids
          .map(String)
          .includes(String(category.id))
      )
    : cats

  // ---------------- BESTSELLERS ----------------

  const visibleProducts = homeSettings.bestseller_product_ids?.length
    ? homeSettings.bestseller_product_ids
        .map((id) =>
          products.find(
            (product) => String(product.id) === String(id)
          )
        )
        .filter(Boolean)
        .slice(0, 4)
    : products
        .filter((product) => product.is_bestseller)
        .slice(0, 4)

  // ---------------- CATEGORIES SECTION ----------------

  const renderCategories = () => {
    if (!homeSettings.categories_visible) return null

    return (
      <section
        className="container-shell py-14 sm:py-16 lg:py-20"
        key="categories"
      >
        <SectionHeading
          eyebrow={homeSettings.categories_eyebrow}
          title={homeSettings.categories_title}
          description={homeSettings.categories_description}
        />

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-x-4 gap-y-7 sm:gap-5">
          {visibleCategories.map((cat, i) => (
            <Link
              key={cat.id || cat.slug}
              to={`/shop?category=${cat.slug}`}
              className="category-tile group nm-category-card"
            >
              <div className={`category-art art-${i % 4} nm-category-image`}>
                <img
                  src={
                    cat.image_url ||
                    `/placeholders/categories/${cat.slug}.svg`
                  }
                  onError={(e) => {
                    e.currentTarget.onerror = null
                    e.currentTarget.src = '/placeholders/category.svg'
                  }}
                  alt={cat.name}
                  className="w-full h-full object-cover nm-touch-image"
                  loading="lazy"
                />
              </div>

              <h3 className="font-serif text-sm sm:text-base text-cocoa mt-3 group-hover:text-caramel transition-colors">
                {cat.name}
              </h3>

              <p className="text-[10px] text-stone-500 mt-1">
                {cat.note || cat.description || 'Explore the collection'}
              </p>
            </Link>
          ))}
        </div>
      </section>
    )
  }

  // ---------------- BESTSELLERS SECTION ----------------

  const renderBestsellers = () => {
    if (!homeSettings.bestsellers_visible) return null

    return (
      <section
        className="bg-[#F1E7D9] py-14 sm:py-16 lg:py-20"
        key="bestsellers"
      >
        <div className="container-shell">
          <SectionHeading
            eyebrow={homeSettings.bestsellers_eyebrow}
            title={homeSettings.bestsellers_title}
            description={homeSettings.bestsellers_description}
          />

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-3 sm:gap-x-4 gap-y-7 sm:gap-y-9 nm-product-images">
            {visibleProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                showPurchaseControls={false}
              />
            ))}
          </div>

          <div className="text-center mt-8 sm:mt-10">
            <Link to="/shop" className="btn-secondary">
              View all products <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>
    )
  }

  // ---------------- OUR STORY SECTION ----------------

  const renderStory = () => {
    if (!homeSettings.story_visible) return null

    return (
     <section
  id="our-story"
  key="story"
  className="container-shell py-14 sm:py-16 lg:py-20 grid md:grid-cols-2 gap-8 lg:gap-12 items-center"
>
  <div className="rounded-3xl overflow-hidden bg-sand aspect-[5/4] nm-story-image w-full max-w-[380px] mx-auto">
    <img
      src={
        homeSettings.story_image_url ||
        '/placeholders/our-story.svg'
      }
      alt="Traditional spice ingredients illustration"
      className="w-full h-full object-cover nm-touch-image"
      loading="lazy"
      onError={(e) => {
        e.currentTarget.onerror = null
        e.currentTarget.src = '/placeholders/our-story.svg'
      }}
    />
  </div>

        <div>
          <p className="eyebrow">
            {homeSettings.story_eyebrow}
          </p>

          <h2 className="font-serif text-3xl sm:text-4xl text-cocoa leading-tight">
            {homeSettings.story_title}
          </h2>

          <p className="text-xs leading-7 text-stone-500 mt-5">
            {homeSettings.story_description}
          </p>

          <Link
            to={homeSettings.story_button_link || '/shop'}
            className="inline-flex items-center gap-2 text-xs text-caramel mt-6 font-semibold"
          >
            {homeSettings.story_button_text}
            <ArrowRight size={14} />
          </Link>
        </div>
      </section>
    )
  }

  // ---------------- FEATURES SECTION ----------------

  const renderFeatures = () => {
    if (!homeSettings.features_visible) return null

    return (
      <section
        className="container-shell pb-14 sm:pb-16 lg:pb-20"
        key="features"
      >
        <div className="grid sm:grid-cols-3 gap-4">
          {(homeSettings.features || []).map((feature, index) => {
            const Icon = featureIconMap[feature.icon] || Leaf

            return (
              <div
                key={`${feature.title}-${index}`}
                className="bg-cream rounded-2xl p-6 text-center"
              >
                <Icon
                  className="mx-auto text-caramel mb-3"
                  size={21}
                />

                <h3 className="font-serif text-lg text-cocoa">
                  {feature.title}
                </h3>

                <p className="text-[10px] text-stone-500 mt-2">
                  {feature.description}
                </p>
              </div>
            )
          })}
        </div>
      </section>
    )
  }

  // ---------------- ADMIN SECTION ORDER ----------------

  const sectionComponents = {
    categories: renderCategories,
    bestsellers: renderBestsellers,
    story: renderStory,
    features: renderFeatures
  }

  // ---------------- PAGE UI ----------------

  return (
    <div className="nm-home">

      {/* RESPONSIVE IMAGE ANIMATIONS */}

      <style>{`
        @keyframes nmFadeZoom {
          from {
            opacity: 0;
            transform: scale(0.96);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        @keyframes nmHeroEntrance {
          from {
            opacity: 0;
            transform: translateY(16px) scale(0.97);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .nm-home .nm-touch-image {
          display: block;
          transition: transform 500ms ease, filter 500ms ease;
          animation: nmFadeZoom 800ms ease both;
          transform-origin: center;
          -webkit-tap-highlight-color: transparent;
        }

        .nm-home .nm-category-image {
          width: 100%;
          max-width: 190px;
          height: 145px;
          margin-left: auto;
          margin-right: auto;
          overflow: hidden;
          border-radius: 14px;
        }

        .nm-home .nm-category-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        @media (hover: hover) and (pointer: fine) {
          .nm-home .nm-category-card:hover .nm-touch-image {
            transform: scale(1.08);
            filter: brightness(1.04);
          }

          .nm-home .nm-story-image:hover img,
          .nm-home .nm-hero-image:hover img {
            transform: scale(1.07);
          }

          .nm-home .nm-product-images > *:hover img {
            transform: scale(1.05);
          }
        }

        @media (hover: none), (pointer: coarse) {
          .nm-home .nm-category-card:active .nm-touch-image {
            transform: scale(1.09);
            filter: brightness(1.05);
          }

          .nm-home .nm-story-image:active img,
          .nm-home .nm-hero-image:active img {
            transform: scale(1.06);
          }

          .nm-home .nm-product-images > *:active img {
            transform: scale(1.06);
            filter: brightness(0.96);
          }

          .nm-home .nm-category-card,
          .nm-home .nm-product-images > * {
            -webkit-tap-highlight-color: transparent;
          }
        }

        .nm-home .nm-product-images img {
          max-height: 155px;
          object-fit: contain;
          transition: transform 500ms ease, filter 500ms ease;
          transform-origin: center;
          animation: nmFadeZoom 800ms ease both;
        }

        .nm-home .nm-product-images > * {
          min-width: 0;
        }

        .nm-home .nm-hero-image {
          animation: nmHeroEntrance 1s ease-out both;
        }

        .nm-home .nm-hero-image img {
          transition: transform 650ms ease, filter 500ms ease;
        }

        .nm-home .nm-story-image {
          overflow: hidden;
        }

        @media (min-width: 640px) {
          .nm-home .nm-category-image {
            height: 155px;
          }

          .nm-home .nm-product-images img {
            max-height: 170px;
          }
        }

        @media (min-width: 1024px) {
          .nm-home .nm-category-image {
            height: 165px;
          }

          .nm-home .nm-product-images img {
            max-height: 180px;
          }
        }

        @media (max-width: 380px) {
          .nm-home .nm-category-image {
            height: 120px;
          }

          .nm-home .nm-product-images img {
            max-height: 130px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .nm-home .nm-touch-image,
          .nm-home .nm-hero-image,
          .nm-home .nm-product-images img {
            animation: none;
            transition: none;
          }
        }
      `}</style>

      {/* HERO SECTION */}

      <section className="hero-pattern overflow-hidden">
        <div className="container-shell grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 items-center min-h-0 lg:min-h-[480px] py-10 sm:py-12 lg:py-14">

          <div className="max-w-xl order-1">
            <p className="text-[10px] uppercase tracking-[.25em] text-caramel mb-4 sm:mb-5">
              {hero.eyebrow}
            </p>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[54px] leading-[1.12] text-cocoa">
              {hero.heading}
            </h1>

            <p className="text-xs sm:text-sm text-stone-600 leading-7 mt-5 sm:mt-6 max-w-md">
              {hero.subtitle}
            </p>

            <div className="flex flex-wrap gap-3 mt-6 sm:mt-8">
              <Link
                to={hero.button_link || '/shop'}
                className="btn-primary"
              >
                {hero.button_text}
                <ArrowRight size={14} />
              </Link>

              <Link
                to={hero.secondary_button_link || '#our-story'}
                className="btn-secondary"
              >
                {hero.secondary_button_text}
              </Link>
            </div>

            <div className="flex flex-wrap gap-5 sm:gap-7 mt-8 sm:mt-10 text-[10px] text-stone-500">
              <span className="flex items-center gap-2">
                <Leaf size={14} className="text-leaf" />
                Thoughtful ingredients
              </span>

              <span className="flex items-center gap-2">
                <Heart size={14} className="text-caramel" />
                Homestyle flavour
              </span>
            </div>
          </div>

          <div className="relative w-full max-w-[300px] sm:max-w-[340px] lg:max-w-[380px] mx-auto order-2 mt-3 md:mt-0 nm-hero-image">

            <div className="rounded-[45%_45%_18px_18px] overflow-hidden bg-[#E7D4BC] aspect-[4/4.2] shadow-sm">
              <img
                src={hero.image_url || '/placeholders/hero-spices.svg'}
                alt="Nattu Masala traditional spices"
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.onerror = null
                  e.currentTarget.src = '/placeholders/hero-spices.svg'
                }}
              />
            </div>

            <div className="absolute -bottom-3 -left-3 sm:-left-5 bg-white rounded-xl shadow-md p-3 sm:p-4 max-w-[155px] sm:max-w-[175px]">
              <p className="font-serif text-base sm:text-lg text-cocoa">
                {hero.badge_title}
              </p>

              <p className="text-[9px] sm:text-[10px] text-stone-500 mt-1">
                {hero.badge_subtitle}
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* ADMIN-MANAGED SECTIONS */}

      {(homeSettings.section_order || defaultSettings.section_order).map(
        (section) => {
          const renderSection = sectionComponents[section]
          return renderSection ? renderSection() : null
        }
      )}

    </div>
  )
}
