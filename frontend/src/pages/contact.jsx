
import { useState } from 'react'
import { Mail, Phone, MapPin, Clock, Send } from 'lucide-react'

const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

export default function Contact() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  })

  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  const handleChange = (e) => {
    const { name, value } = e.target

    setForm((prev) => ({
      ...prev,
      [name]: value
    }))

    setErrors((prev) => ({
      ...prev,
      [name]: ''
    }))

    setSuccess('')
    setError('')
  }

  const validateForm = () => {
    const newErrors = {}

    if (!form.name.trim()) {
      newErrors.name = 'Please enter your name.'
    } else if (form.name.trim().length < 2) {
      newErrors.name = 'Name must contain at least 2 characters.'
    }

    if (form.email.trim()) {
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

      if (!emailPattern.test(form.email.trim())) {
        newErrors.email = 'Please enter a valid email address.'
      }
    }

    if (form.subject.trim() && form.subject.trim().length < 2) {
      newErrors.subject = 'Subject must contain at least 2 characters.'
    }

    if (!form.message.trim()) {
      newErrors.message = 'Please enter your message.'
    } else if (form.message.trim().length < 2) {
      newErrors.message = 'Message must contain at least 2 characters.'
    }

    setErrors(newErrors)

    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    setSuccess('')
    setError('')

    if (!validateForm()) return

    setLoading(true)

    try {
      const response = await fetch(`${API_URL}/contact-messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
       body: JSON.stringify({
  name: form.name.trim(),
  email: form.email.trim(),
  subject: form.subject.trim(),
  message: form.message.trim()
})
      })

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(
          typeof data.detail === 'string'
            ? data.detail
            : 'Unable to send your message. Please try again.'
        )
      }

      setSuccess(
        'Thank you for contacting Nattu Masala! Your message has been submitted successfully.'
      )

      setTimeout(() => {
        setSuccess('')
      }, 3000)

      setForm({
        name: '',
        email: '',
        subject: '',
        message: ''
      })

      setErrors({})
    } catch (err) {
      setError(
        err.message || 'Something went wrong. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  const inputClass = (field) =>
    `w-full rounded-lg border px-3 py-2.5 text-sm outline-none transition
    ${
      errors[field]
        ? 'border-red-400 bg-red-50 focus:border-red-500'
        : 'border-sand bg-white focus:border-caramel'
    }
    disabled:opacity-60`

  const ErrorMessage = ({ field }) =>
    errors[field] ? (
      <p className="mt-1 text-xs text-red-600">
        {errors[field]}
      </p>
    ) : null

  return (
    <main className="bg-cream text-espresso">

      {/* Hero Section */}
      <section className="container-shell py-10 md:py-12 text-center">
        <p className="text-caramel text-xs uppercase tracking-[.25em] mb-3">
          Get in Touch
        </p>

        <h1 className="font-serif text-3xl md:text-4xl text-cocoa font-semibold mb-3">
          We'd Love to Hear From You
        </h1>

        <p className="max-w-2xl mx-auto text-sm leading-6 text-espresso/70">
          Have a question about our products, orders, or anything else?
          We're happy to help. Send us a message!
        </p>
      </section>

      {/* Contact Section */}
      <section className="bg-white py-10 md:py-12">
        <div className="container-shell grid lg:grid-cols-2 gap-8 lg:gap-10 items-start">

          {/* Contact Information */}
          <div>
            <p className="text-caramel text-xs uppercase tracking-[.2em] mb-2">
              Contact Information
            </p>

            <h2 className="font-serif text-2xl text-cocoa mb-4">
              Let's Connect
            </h2>

            <p className="text-sm leading-6 text-espresso/70 mb-6">
              We value every customer and every message.
              Reach out to us for product enquiries, order support,
              or feedback.
            </p>

            <div className="grid gap-5">

              <div className="flex items-start gap-3">
                <span className="w-10 h-10 rounded-full bg-[#f5ead9] grid place-items-center text-caramel shrink-0">
                  <Mail size={18} />
                </span>
                <div>
                  <h3 className="font-semibold text-cocoa text-sm">Email</h3>
                  <p className="text-sm text-espresso/70 mt-1">
                    nattumasala@gmail.com
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="w-10 h-10 rounded-full bg-[#f5ead9] grid place-items-center text-caramel shrink-0">
                  <Phone size={18} />
                </span>
                <div>
                  <h3 className="font-semibold text-cocoa text-sm">Phone</h3>
                  <p className="text-sm text-espresso/70 mt-1">
                    +91 9894899690
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="w-10 h-10 rounded-full bg-[#f5ead9] grid place-items-center text-caramel shrink-0">
                  <MapPin size={18} />
                </span>
                <div>
                  <h3 className="font-semibold text-cocoa text-sm">Location</h3>
                  <p className="text-sm text-espresso/70 mt-1">
                    1/181, diamond park, salem road, Namakkal
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="w-10 h-10 rounded-full bg-[#f5ead9] grid place-items-center text-caramel shrink-0">
                  <Clock size={18} />
                </span>
                <div>
                  <h3 className="font-semibold text-cocoa text-sm">
                    Working Hours
                  </h3>
                  <p className="text-sm text-espresso/70 mt-1">
                    Monday – Saturday
                  </p>
                </div>
              </div>

            </div>
          </div>

          {/* Contact Form */}
          <div className="bg-cream rounded-2xl p-5 md:p-6 max-w-xl w-full mx-auto">
            <h2 className="font-serif text-xl text-cocoa mb-1">
              Feedback
            </h2>

            <p className="text-xs text-espresso/65 mb-5">
              Fill in the form below and let us know how we can help.
            </p>

            <form
              onSubmit={handleSubmit}
              noValidate
              className="grid gap-3.5"
            >

              {/* Name */}
              <div>
                <label className="block text-xs font-medium text-cocoa mb-1.5">
                  Your Name *
                </label>

                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter your name"
                  maxLength={150}
                  disabled={loading}
                  className={inputClass('name')}
                />

                <ErrorMessage field="name" />
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-medium text-cocoa mb-1.5">
                  Email Address <span className="text-espresso/50">(Optional)</span>
                </label>

                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  maxLength={255}
                  disabled={loading}
                  className={inputClass('email')}
                />

                <ErrorMessage field="email" />
              </div>

              {/* Subject */}
              <div>
                <label className="block text-xs font-medium text-cocoa mb-1.5">
                  Subject <span className="text-espresso/50">(Optional)</span>
                </label>

                <input
                  type="text"
                  name="subject"
                  value={form.subject}
                  onChange={handleChange}
                  placeholder="Enter subject"
                  maxLength={200}
                  disabled={loading}
                  className={inputClass('subject')}
                />

                <ErrorMessage field="subject" />
              </div>

              {/* Message */}
              <div>
                <label className="block text-xs font-medium text-cocoa mb-1.5">
                  Message *
                </label>

                <textarea
                  name="message"
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Write your message..."
                  rows={3}
                  maxLength={5000}
                  disabled={loading}
                  className={`${inputClass('message')} resize-none`}
                />

                <ErrorMessage field="message" />
              </div>

              {/* Success Message */}
              {success && (
                <div className="rounded-lg bg-green-50 border border-green-200 px-3 py-2.5 text-xs text-green-700">
                  {success}
                </div>
              )}

              {/* General Error */}
              {error && (
                <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2.5 text-xs text-red-700">
                  {error}
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="flex items-center justify-center gap-2 bg-cocoa text-cream py-2.5 px-4 rounded-lg text-sm hover:bg-caramel transition disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <Send size={15} />
                {loading ? 'Sending...' : 'Send Message'}
              </button>

            </form>
          </div>

        </div>
      </section>

      {/* Bottom Section */}
      <section className="container-shell py-10 text-center">
        <h2 className="font-serif text-2xl text-cocoa mb-2">
          Thank You for Choosing Nattu Masala
        </h2>

        <p className="text-sm text-espresso/70">
          Bringing traditional flavours and happiness to your kitchen.
        </p>
      </section>

    </main>
  )
}
