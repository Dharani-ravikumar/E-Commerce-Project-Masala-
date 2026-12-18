
import {
  Leaf,
  Heart,
  Sprout,
  Sparkles,
  ArrowDown
} from 'lucide-react'

const values = [
  {
    icon: Leaf,
    title: 'Authentic Flavours',
    description:
      'Inspired by traditional recipes and familiar homemade tastes.'
  },
  {
    icon: Heart,
    title: 'Made with Care',
    description:
      'Every product is prepared with attention to flavour and quality.'
  },
  {
    icon: Sprout,
    title: 'Rooted in Tradition',
    description:
      'Celebrating the food traditions and flavours we grew up with.'
  }
]

export default function About() {
  return (
    <main className="bg-cream text-espresso overflow-hidden">

      {/* Animation styles */}
      <style>{`
        @keyframes aboutFadeUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes aboutFloat {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-12px);
          }
        }

        @keyframes aboutReveal {
          from {
            opacity: 0;
            transform: scale(0.96);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        .about-fade-up {
          animation: aboutFadeUp 0.9s ease-out both;
        }

        .about-fade-delay {
          animation: aboutFadeUp 1s ease-out 0.2s both;
        }

        .about-image {
          animation: aboutReveal 1s ease-out both;
          transition: transform 0.7s ease;
        }

        .about-image:hover {
          transform: scale(1.025);
        }

        .about-float {
          animation: aboutFloat 4s ease-in-out infinite;
        }

        .about-value-card {
          transition: transform 0.35s ease, box-shadow 0.35s ease;
        }

        .about-value-card:hover {
          transform: translateY(-9px);
          box-shadow: 0 18px 35px rgba(75, 48, 29, 0.10);
        }

        @media (prefers-reduced-motion: reduce) {
          .about-fade-up,
          .about-fade-delay,
          .about-image,
          .about-float {
            animation: none;
          }

          .about-value-card,
          .about-image {
            transition: none;
          }
        }
      `}</style>

      {/* Hero section */}
      <section className="relative container-shell py-16 md:py-24 text-center">

        <div className="about-fade-up">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#ead9c3] px-4 py-2 mb-6">
            <Leaf size={15} className="text-caramel" />
            <span className="text-caramel text-xs uppercase tracking-[.22em]">
              Our Story
            </span>
          </div>

          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-cocoa font-semibold leading-tight max-w-4xl mx-auto mb-6">
            Bringing the Taste of Tradition to Your Home
          </h1>

          <p className="max-w-2xl mx-auto text-sm md:text-base leading-8 text-espresso/75">
            At Nattu Masala, we believe every meal has a story.
            Our journey is inspired by traditional recipes, authentic
            flavours, and the love of homemade cooking.
          </p>
        </div>

        <div className="about-float mt-10 flex justify-center">
          <div className="w-12 h-12 rounded-full border border-caramel/30 flex items-center justify-center">
            <ArrowDown size={19} className="text-caramel" />
          </div>
        </div>
      </section>

      {/* Story section */}
      <section className="bg-white py-16 md:py-24">
        <div className="container-shell grid md:grid-cols-2 gap-10 lg:gap-16 items-center">

          <div className="about-fade-up order-2 md:order-1">

            <p className="text-caramel text-xs uppercase tracking-[.22em] mb-4">
              Who We Are
            </p>

            <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl text-cocoa leading-tight mb-6">
              A Little Tradition in Every Sprinkle
            </h2>

            <p className="text-sm md:text-base leading-8 text-espresso/75 mb-5">
              Nattu Masala is passionate about bringing authentic
              traditional Indian flavours to your kitchen.
            </p>

            <p className="text-sm md:text-base leading-8 text-espresso/75 mb-8">
              From aromatic masala powders to delicious podis,
              we aim to make everyday cooking more special with
              flavours inspired by our roots.
            </p>

            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-[#f5ead9] flex items-center justify-center">
                <Heart size={20} className="text-caramel" />
              </div>

              <div>
                <p className="font-serif text-lg text-cocoa">
                  Made with Love
                </p>
                <p className="text-xs text-espresso/60">
                  Tradition in every taste
                </p>
              </div>
            </div>
          </div>

          {/* Replace image path with your existing project image */}
          <div className="about-image order-1 md:order-2 relative">
            <div className="absolute -inset-3 rounded-[30px] bg-[#ead9c3] rotate-3" />

            <div className="relative rounded-[26px] overflow-hidden aspect-[4/3] bg-[#f5ead9]">
         <img
  src="https://images.unsplash.com/photo-1596040033229-a9821ebd058d"
  alt="Traditional Indian spices and masala ingredients"
  className="w-full h-full object-cover transition-transform duration-700 hover:scale-110"
/>
              <div className="absolute bottom-5 left-5 right-5 bg-white/90 backdrop-blur-sm rounded-xl p-4">
                <p className="font-serif text-xl text-cocoa">
                  Taste of Tradition
                </p>
                <p className="text-xs text-espresso/70 mt-1">
                  Inspired by the flavours of home
                </p>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Values section */}
      <section className="container-shell py-16 md:py-24">

        <div className="text-center mb-12 about-fade-up">
          <p className="text-caramel text-xs uppercase tracking-[.22em] mb-4">
            What Makes Us Special
          </p>

          <h2 className="font-serif text-3xl md:text-5xl text-cocoa">
            Our Values
          </h2>

          <p className="text-sm text-espresso/65 mt-4 max-w-lg mx-auto leading-7">
            The little things that make every Nattu Masala experience special.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">

          {values.map((item, index) => {
            const Icon = item.icon

            return (
              <div
                key={item.title}
                className="about-value-card bg-white rounded-2xl p-8 text-center border border-[#eadfce]/70"
                style={{ animationDelay: `${index * 150}ms` }}
              >
                <div className="w-16 h-16 rounded-2xl bg-[#f5ead9] flex items-center justify-center mx-auto mb-6">
                  <Icon size={30} className="text-caramel" />
                </div>

                <h3 className="font-serif text-xl text-cocoa mb-3">
                  {item.title}
                </h3>

                <p className="text-sm leading-7 text-espresso/70">
                  {item.description}
                </p>
              </div>
            )
          })}

        </div>
      </section>

      {/* Small decorative section */}
      <section className="bg-[#ead9c3] py-12 md:py-16 text-center px-5">
        <Sparkles size={30} className="text-caramel mx-auto mb-4 about-float" />

        <h2 className="font-serif text-2xl md:text-3xl text-cocoa mb-3">
          Every Flavour Has a Story
        </h2>

        <p className="text-sm text-espresso/70 max-w-xl mx-auto leading-7">
          Discover the warmth of traditional flavours and bring
          the goodness of homemade cooking to your everyday meals.
        </p>
      </section>

    </main>
  )
}
