
import { useCallback, useEffect, useState } from 'react'
import { RefreshCw, Mail, Calendar, User, Eye } from 'lucide-react'

const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

export default function ContactMessages() {
  const [messages, setMessages] = useState([])
  const [selectedMessage, setSelectedMessage] = useState(null)

  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')

  const [currentPage, setCurrentPage] = useState(1)
  const messagesPerPage = 10

  const token = localStorage.getItem('nattu-admin-token')

  // ==========================================
  // GET SUBMISSION TIMESTAMP
  // ==========================================

  const getCreatedAtTimestamp = (message) => {
    if (!message?.created_at) return 0

    const timestamp = new Date(message.created_at).getTime()

    return Number.isNaN(timestamp) ? 0 : timestamp
  }

  // ==========================================
  // PAGINATION
  // ==========================================

  const totalPages = Math.ceil(messages.length / messagesPerPage)

  const startIndex = (currentPage - 1) * messagesPerPage

  const paginatedMessages = messages.slice(
    startIndex,
    startIndex + messagesPerPage
  )

  // ==========================================
  // LOAD CONTACT MESSAGES
  // ==========================================

  const loadMessages = useCallback(async (showLoader = false) => {
    if (!token) {
      setError('Admin login required. Please log in again.')
      setLoading(false)
      setRefreshing(false)
      return
    }

    if (showLoader) {
      setRefreshing(true)
    }

    try {
      const response = await fetch(
        `${API_URL}/admin/contact-messages`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(
          data.detail || 'Unable to load contact messages.'
        )
      }

      const list = Array.isArray(data)
        ? data
        : Array.isArray(data.messages)
          ? data.messages
          : Array.isArray(data.items)
            ? data.items
            : []

      // NEWEST CONTACT SUBMISSION FIRST

      const sortedMessages = [...list].sort((a, b) => {
        return getCreatedAtTimestamp(b) - getCreatedAtTimestamp(a)
      })

      setMessages(sortedMessages)

      // KEEP SELECTED MESSAGE UPDATED

      setSelectedMessage(previous => {
        if (!previous) return null

        return (
          sortedMessages.find(
            item => item.id === previous.id
          ) || null
        )
      })

      setError('')
    } catch (err) {
      setError(err.message || 'Unable to load contact messages.')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [token])

  // ==========================================
  // INITIAL LOAD + AUTO REFRESH EVERY 10 SEC
  // ==========================================

  useEffect(() => {
    loadMessages()

    const interval = setInterval(() => {
      loadMessages()
    }, 10000)

    return () => clearInterval(interval)
  }, [loadMessages])

  // ==========================================
  // KEEP CURRENT PAGE VALID
  // ==========================================

  useEffect(() => {
    setCurrentPage(previous =>
      Math.min(previous, Math.max(1, totalPages))
    )
  }, [totalPages])

  // ==========================================
  // SELECT MESSAGE + MARK AS READ
  // ==========================================

  const handleSelectMessage = async (message) => {
    setSelectedMessage(message)
    setError('')

    if (message.is_read) return

    setMessages(previous =>
      previous.map(item =>
        item.id === message.id
          ? { ...item, is_read: true }
          : item
      )
    )

    setSelectedMessage({
      ...message,
      is_read: true
    })

    try {
      const response = await fetch(
        `${API_URL}/admin/contact-messages/${message.id}/read`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(
          data.detail || 'Unable to mark message as read.'
        )
      }
    } catch (err) {
      setMessages(previous =>
        previous.map(item =>
          item.id === message.id
            ? { ...item, is_read: false }
            : item
        )
      )

      setSelectedMessage(previous =>
        previous?.id === message.id
          ? { ...previous, is_read: false }
          : previous
      )

      setError(err.message || 'Unable to mark message as read.')
    }
  }

  // ==========================================
  // DATE FORMAT
  // ==========================================

  const formatDate = date => {
    if (!date) return 'Date unavailable'

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) {
      return 'Date unavailable'
    }

    return parsedDate.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  // ==========================================
  // MESSAGE COUNTS
  // ==========================================

  const newMessageCount = messages.filter(
    message => !message.is_read
  ).length

  // ==========================================
  // PAGE NAVIGATION
  // ==========================================

  const goToPreviousPage = () => {
    setCurrentPage(previous => Math.max(previous - 1, 1))
  }

  const goToNextPage = () => {
    setCurrentPage(previous =>
      Math.min(previous + 1, totalPages)
    )
  }

  return (
    <div className="w-full">

      {/* PAGE HEADER */}

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-[#563b2b]">
            Contact Messages
          </h1>

          <p className="mt-1 text-xs text-[#89796c]">
            View messages submitted by customers through your Contact page.
          </p>
        </div>

        <button
          type="button"
          onClick={() => loadMessages(true)}
          disabled={refreshing}
          className="flex items-center justify-center gap-2 rounded-lg bg-[#795239] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#60402e] disabled:opacity-60"
        >
          <RefreshCw
            size={14}
            className={refreshing ? 'animate-spin' : ''}
          />

          {refreshing ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {/* SUMMARY */}

      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-[#e9dfd4] bg-white p-4">
          <p className="text-xs text-[#89796c]">
            Total Messages
          </p>

          <p className="mt-2 text-2xl font-semibold text-[#563b2b]">
            {messages.length}
          </p>
        </div>

        <div className="rounded-xl border border-[#e9dfd4] bg-white p-4">
          <p className="text-xs text-[#89796c]">
            New Messages
          </p>

          <p className="mt-2 text-2xl font-semibold text-[#795239]">
            {newMessageCount}
          </p>
        </div>
      </div>

      {/* ERROR */}

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">

        {/* MESSAGE LIST */}

        <div className="overflow-hidden rounded-xl border border-[#e9dfd4] bg-white">
          <div className="flex items-center justify-between border-b border-[#eee4da] p-4">
            <h2 className="text-sm font-semibold text-[#563b2b]">
              Customer Submissions
            </h2>

            <span className="rounded-full bg-[#f7efe6] px-2 py-1 text-[10px] text-[#79563d]">
              {messages.length}
            </span>
          </div>

          {loading ? (
            <p className="p-4 text-xs text-[#89796c]">
              Loading messages...
            </p>
          ) : messages.length === 0 ? (
            <div className="p-8 text-center">
              <Mail
                size={28}
                className="mx-auto mb-3 text-[#b5a496]"
              />

              <p className="text-xs text-[#89796c]">
                No contact messages found.
              </p>
            </div>
          ) : (
            <>
              <div className="max-h-[650px] divide-y divide-[#f0e8df] overflow-y-auto">
                {paginatedMessages.map(message => (
                  <button
                    key={message.id}
                    type="button"
                    onClick={() => handleSelectMessage(message)}
                    className={`w-full p-4 text-left transition hover:bg-[#faf6f1] ${
                      selectedMessage?.id === message.id
                        ? 'bg-[#f7efe6]'
                        : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-xs font-semibold text-[#563b2b]">
                        {message.name}
                      </p>

                      {!message.is_read && (
                        <span className="shrink-0 rounded-full bg-[#795239] px-2 py-1 text-[9px] text-white">
                          New
                        </span>
                      )}
                    </div>

                    <p className="mt-2 text-[10px] text-[#a18d7c]">
                      {formatDate(message.created_at)}
                    </p>
                  </button>
                ))}
              </div>

              {/* PAGINATION */}

              {totalPages > 1 && (
                <div className="flex flex-col gap-3 border-t border-[#eadfce] p-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-center text-[10px] text-[#8b7355] sm:text-left">
                    Showing {startIndex + 1}–
                    {Math.min(
                      startIndex + messagesPerPage,
                      messages.length
                    )}{' '}
                    of {messages.length} messages
                  </p>

                  <div className="flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={goToPreviousPage}
                      disabled={currentPage === 1}
                      className="rounded-lg border border-[#d8c5aa] px-3 py-1.5 text-[10px] text-[#6f4e37] transition hover:bg-[#f5eee5] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Previous
                    </button>

                    <span className="whitespace-nowrap text-[10px] text-[#6f4e37]">
                      Page {currentPage} of {totalPages}
                    </span>

                    <button
                      type="button"
                      onClick={goToNextPage}
                      disabled={currentPage === totalPages}
                      className="rounded-lg border border-[#d8c5aa] px-3 py-1.5 text-[10px] text-[#6f4e37] transition hover:bg-[#f5eee5] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* MESSAGE DETAILS */}

        <div className="min-h-[450px] overflow-hidden rounded-xl border border-[#e9dfd4] bg-white lg:col-span-2">
          {!selectedMessage ? (
            <div className="flex min-h-[450px] flex-col items-center justify-center p-5 text-center">
              <Eye
                size={30}
                className="mb-3 text-[#b5a496]"
              />

              <p className="text-sm font-medium text-[#563b2b]">
                View Customer Message
              </p>

              <p className="mt-2 text-xs text-[#89796c]">
                Select a message from the list to view its complete details.
              </p>
            </div>
          ) : (
            <div>
              {/* DETAILS HEADER */}

              <div className="border-b border-[#eee4da] bg-[#fcfaf7] p-5">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#f1e5d8] px-3 py-1 text-[10px] font-semibold text-[#795239]">
                    Feedback
                  </span>

                  <span
                    className={`rounded-full px-3 py-1 text-[10px] font-semibold ${
                      selectedMessage.is_read
                        ? 'bg-green-100 text-green-700'
                        : 'bg-[#795239] text-white'
                    }`}
                  >
                    {selectedMessage.is_read ? 'Read' : 'New'}
                  </span>
                </div>

                <h2 className="text-lg font-semibold text-[#563b2b]">
                  {selectedMessage.subject || 'No subject'}
                </h2>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="flex items-start gap-2">
                    <User
                      size={15}
                      className="mt-0.5 text-[#a18d7c]"
                    />

                    <div>
                      <p className="text-[10px] text-[#a18d7c]">
                        Customer Name
                      </p>

                      <p className="text-xs font-medium text-[#563b2b]">
                        {selectedMessage.name}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <Mail
                      size={15}
                      className="mt-0.5 text-[#a18d7c]"
                    />

                    <div>
                      <p className="text-[10px] text-[#a18d7c]">
                        Email Address
                      </p>

                      <p className="break-all text-xs font-medium text-[#563b2b]">
                        {selectedMessage.email || 'Not provided'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2 sm:col-span-2">
                    <Calendar
                      size={15}
                      className="mt-0.5 text-[#a18d7c]"
                    />

                    <div>
                      <p className="text-[10px] text-[#a18d7c]">
                        Submitted On
                      </p>

                      <p className="text-xs font-medium text-[#563b2b]">
                        {formatDate(selectedMessage.created_at)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* MESSAGE CONTENT */}

              <div className="p-5">
                <h3 className="mb-3 text-xs font-semibold text-[#563b2b]">
                  Customer Message
                </h3>

                <div className="min-h-[180px] rounded-xl border border-[#eee4da] bg-[#fffdfa] p-4">
                  <p className="whitespace-pre-wrap break-words text-xs leading-7 text-[#6d5a4c]">
                    {selectedMessage.message}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
