
import {
  Phone,
  Mail,
  Clock
} from 'lucide-react'

export default function FooterSettings({ form, handleChange }) {
  return (
    <section className="bg-white border border-stone-200 rounded-xl overflow-hidden">

      {/* HEADER */}
      <div className="px-4 sm:px-5 py-4 border-b border-stone-100">
        <h3 className="text-sm font-semibold text-stone-800">
          Footer Settings
        </h3>

        <p className="text-[11px] text-stone-500 mt-1">
          Manage customer care contact details displayed on your website.
        </p>
      </div>

      <div className="p-4 sm:p-5 space-y-5">

        {/* EMAIL AND PHONE */}
        <div className="grid sm:grid-cols-2 gap-4">

          <div>
            <label className="flex items-center gap-2 text-xs font-medium text-stone-700 mb-2">
              <Mail size={14} className="text-[#765238]" />
              Customer Care Email
            </label>

            <input
              type="email"
              name="footer_customer_care_email"
              value={form.footer_customer_care_email || ''}
              onChange={handleChange}
              placeholder="Enter customer care email"
              className="w-full border border-stone-200 rounded-lg px-3 py-2.5 text-xs outline-none focus:border-[#765238] focus:ring-1 focus:ring-[#765238]"
            />
          </div>

          <div>
            <label className="flex items-center gap-2 text-xs font-medium text-stone-700 mb-2">
              <Phone size={14} className="text-[#765238]" />
              Customer Care Phone
            </label>

            <input
              type="tel"
              name="footer_customer_care_phone"
              value={form.footer_customer_care_phone || ''}
              onChange={handleChange}
              placeholder="Enter phone number"
              className="w-full border border-stone-200 rounded-lg px-3 py-2.5 text-xs outline-none focus:border-[#765238] focus:ring-1 focus:ring-[#765238]"
            />
          </div>

        </div>

        {/* WORKING DAYS AND HOURS */}
        <div className="grid sm:grid-cols-2 gap-4">

          <div>
            <label className="flex items-center gap-2 text-xs font-medium text-stone-700 mb-2">
              <Clock size={14} className="text-[#765238]" />
              Working Days
            </label>

            <input
              type="text"
              name="footer_working_days"
              value={form.footer_working_days || ''}
              onChange={handleChange}
              placeholder="Monday – Saturday"
              className="w-full border border-stone-200 rounded-lg px-3 py-2.5 text-xs outline-none focus:border-[#765238] focus:ring-1 focus:ring-[#765238]"
            />
          </div>

          <div>
            <label className="flex items-center gap-2 text-xs font-medium text-stone-700 mb-2">
              <Clock size={14} className="text-[#765238]" />
              Working Hours
            </label>

            <input
              type="text"
              name="footer_working_hours"
              value={form.footer_working_hours || ''}
              onChange={handleChange}
              placeholder="9:00 AM – 6:00 PM"
              className="w-full border border-stone-200 rounded-lg px-3 py-2.5 text-xs outline-none focus:border-[#765238] focus:ring-1 focus:ring-[#765238]"
            />
          </div>

        </div>

        {/* CUSTOMER CARE PREVIEW */}
        <div className="bg-[#F8F5F0] border border-[#E9DFD2] rounded-lg p-4">

          <p className="text-[10px] uppercase tracking-wider text-[#765238] font-semibold mb-3">
            Customer Care Preview
          </p>

          <div className="space-y-2 text-xs text-stone-700">

            <p className="flex items-center gap-2">
              <Mail size={13} className="text-[#765238]" />
              {form.footer_customer_care_email || 'Email not entered'}
            </p>

            <p className="flex items-center gap-2">
              <Phone size={13} className="text-[#765238]" />
              {form.footer_customer_care_phone || 'Phone not entered'}
            </p>

            <p className="flex items-center gap-2">
              <Clock size={13} className="text-[#765238]" />
              {form.footer_working_days || 'Working days not entered'}
            </p>

            <p className="pl-5">
              {form.footer_working_hours || 'Working hours not entered'}
            </p>

          </div>
        </div>

      </div>
    </section>
  )
}
