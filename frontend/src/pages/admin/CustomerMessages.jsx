
import { RefreshCw, Mail, MessageCircle } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'

import {
  getAdminMessages,
  getOrderMessages,
  sendOrderMessage
} from '../../services/api'

export default function CustomerMessages() {
  const [conversations, setConversations] = useState([])
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [messages, setMessages] = useState([])
  const [replyText, setReplyText] = useState('')

  const [loading, setLoading] = useState(true)
  const [messagesLoading, setMessagesLoading] = useState(false)
  const [sending, setSending] = useState(false)
  const [refreshing, setRefreshing] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Pagination
  const [currentPage, setCurrentPage] = useState(1)
  const conversationsPerPage = 10

  const token = localStorage.getItem('nattu-admin-token')

  // ==========================================
  // PAGINATION
  // ==========================================

  const totalPages = Math.ceil(
    conversations.length / conversationsPerPage
  )

  const startIndex = (currentPage - 1) * conversationsPerPage

  const paginatedConversations = conversations.slice(
    startIndex,
    startIndex + conversationsPerPage
  )

  // ==========================================
  // NEW EMAIL COUNT
  // ==========================================

  const newEmailCount = conversations.reduce(
    (total, conversation) =>
      total + Math.max(0, Number(conversation.unread_count) || 0),
    0
  )

  // ==========================================
  // LOAD CONVERSATIONS
  // ==========================================

  const loadConversations = useCallback(async () => {
    if (!token) return

    try {
      const data = await getAdminMessages(token)
      const list = Array.isArray(data) ? data : []

      setConversations(list)

      setSelectedOrder(previous => {
        if (!previous) return null

        return (
          list.find(
            item => item.order_id === previous.order_id
          ) || previous
        )
      })

      setError('')
    } catch (err) {
      setError(err.message || 'Unable to load conversations')
    } finally {
      setLoading(false)
    }
  }, [token])

  // ==========================================
  // LOAD ORDER MESSAGE HISTORY
  // ==========================================

  const loadMessages = useCallback(async (orderId, showLoader = false) => {
    if (!orderId || !token) return

    if (showLoader) {
      setMessagesLoading(true)
    }

    try {
      const data = await getOrderMessages(orderId, token)
      setMessages(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err.message || 'Unable to load messages')
    } finally {
      setMessagesLoading(false)
    }
  }, [token])

  // ==========================================
  // INITIAL LOAD + AUTO REFRESH
  // ==========================================

  useEffect(() => {
    if (!token) {
      setError('Admin login required. Please log in again.')
      setLoading(false)
      return
    }

    loadConversations()

    const interval = setInterval(() => {
      loadConversations()
    }, 5000)

    return () => clearInterval(interval)
  }, [token, loadConversations])

  // ==========================================
  // AUTO REFRESH SELECTED CONVERSATION
  // ==========================================

  useEffect(() => {
    if (!selectedOrder?.order_id) return

    loadMessages(selectedOrder.order_id, true)

    const interval = setInterval(() => {
      loadMessages(selectedOrder.order_id)
    }, 5000)

    return () => clearInterval(interval)
  }, [selectedOrder?.order_id, loadMessages])

  // ==========================================
  // KEEP PAGE VALID
  // ==========================================

  useEffect(() => {
    setCurrentPage(previous =>
      Math.min(previous, Math.max(1, totalPages))
    )
  }, [totalPages])

  // ==========================================
  // MANUAL REFRESH
  // ==========================================

  const handleRefresh = async () => {
    if (refreshing) return

    setRefreshing(true)
    setError('')

    try {
      await Promise.all([
        loadConversations(),
        selectedOrder?.order_id
          ? loadMessages(selectedOrder.order_id, true)
          : Promise.resolve()
      ])
    } finally {
      setRefreshing(false)
    }
  }

  // ==========================================
  // SELECT CONVERSATION
  // ==========================================

  const selectConversation = conversation => {
    setSelectedOrder(conversation)
    setMessages([])
    setReplyText('')
    setError('')
    setSuccess('')
  }

  // ==========================================
  // SEND ADMIN REPLY
  // ==========================================

  const handleSendReply = async () => {
    const message = replyText.trim()

    if (!message) {
      setError('Please enter a reply message.')
      return
    }

    if (!selectedOrder) {
      setError('Please select a customer conversation.')
      return
    }

    if (!token) {
      setError('Admin login required. Please log in again.')
      return
    }

    try {
      setSending(true)
      setError('')
      setSuccess('')

      await sendOrderMessage(
        selectedOrder.order_id,
        message,
        token
      )

      setReplyText('')
      setSuccess('Reply sent successfully!')

      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      })

      setTimeout(() => {
        setSuccess('')
      }, 5000)

      await loadMessages(selectedOrder.order_id)
      await loadConversations()
    } catch (err) {
      setError(err.message || 'Unable to send reply.')
    } finally {
      setSending(false)
    }
  }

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

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="w-full">

      {/* PAGE HEADER */}

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

        <div>
          <h1 className="text-xl font-semibold text-[#563b2b]">
            Customer Messages
          </h1>

          <p className="mt-1 text-xs text-[#89796c]">
            View customer conversations and reply directly through Gmail.
          </p>
        </div>

        {/* REFRESH BUTTON */}

        <button
          type="button"
          onClick={handleRefresh}
          disabled={refreshing || loading}
          className="flex items-center justify-center gap-2 rounded-lg bg-[#795239] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#60402e] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={14}
            className={refreshing ? 'animate-spin' : ''}
          />

          {refreshing ? 'Refreshing...' : 'Refresh'}
        </button>

      </div>

      {/* SUMMARY CARDS */}

      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">

        {/* TOTAL CONVERSATIONS */}

        <div className="rounded-xl border border-[#e9dfd4] bg-white p-4">

          <div className="flex items-center justify-between">
            <p className="text-xs text-[#89796c]">
              Total Conversations
            </p>

            <MessageCircle
              size={18}
              className="text-[#a18d7c]"
            />
          </div>

          <p className="mt-2 text-2xl font-semibold text-[#563b2b]">
            {conversations.length}
          </p>

        </div>

        {/* NEW EMAIL COUNT */}

        <div className="rounded-xl border border-[#e9dfd4] bg-white p-4">

          <div className="flex items-center justify-between">
            <p className="text-xs text-[#89796c]">
              New Customer Emails
            </p>

            <Mail
              size={18}
              className="text-[#795239]"
            />
          </div>

          <p className="mt-2 text-2xl font-semibold text-[#795239]">
            {newEmailCount}
          </p>

          <p className="mt-1 text-[10px] text-[#a18d7c]">
            Unread customer messages
          </p>

        </div>

      </div>

      {/* ERROR */}

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          {error}
        </div>
      )}

      {/* SUCCESS */}

      {success && (
        <div className="mb-4 rounded-lg border border-green-200 bg-green-50 p-3 text-xs text-green-700">
          {success}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">

        {/* CONVERSATION LIST */}

        <div className="overflow-hidden rounded-xl border border-[#e9dfd4] bg-white">

          <div className="border-b border-[#eee4da] p-4">

            <div className="flex items-center justify-between">

              <h2 className="text-sm font-semibold text-[#563b2b]">
                Conversations
              </h2>

              <span className="rounded-full bg-[#f7efe6] px-2 py-1 text-[10px] text-[#79563d]">
                {conversations.length}
              </span>

            </div>

          </div>

          {loading ? (

            <p className="p-4 text-xs text-[#89796c]">
              Loading conversations...
            </p>

          ) : conversations.length === 0 ? (

            <p className="p-4 text-xs text-[#89796c]">
              No customer messages found.
            </p>

          ) : (

            <>

              {/* CONVERSATION ITEMS */}

              <div className="max-h-[650px] divide-y divide-[#f0e8df] overflow-y-auto">

                {paginatedConversations.map(conversation => (

                  <button
                    key={conversation.order_id}
                    type="button"
                    onClick={() => selectConversation(conversation)}
                    className={`w-full p-4 text-left transition hover:bg-[#faf6f1] ${selectedOrder?.order_id === conversation.order_id
                        ? 'bg-[#f7efe6]'
                        : ''
                      }`}
                  >

                    <div className="flex items-center justify-between gap-2">

                      <p className="truncate text-xs font-semibold text-[#563b2b]">
                        {conversation.customer_name}
                      </p>

                      {Number(conversation.unread_count) > 0 && (
                        <span className="shrink-0 rounded-full bg-[#8b5e3c] px-2 py-1 text-[10px] text-white">
                          {conversation.unread_count} unread
                        </span>
                      )}

                    </div>

                    <p className="mt-1 break-all text-[11px] text-[#89796c]">
                      {conversation.customer_email}
                    </p>

                    <p className="mt-2 truncate text-xs text-[#6d5a4c]">
                      {conversation.latest_message}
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
                      startIndex + conversationsPerPage,
                      conversations.length
                    )}{' '}
                    of {conversations.length}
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

        {/* MESSAGE CONVERSATION */}

        <div className="flex min-h-[500px] flex-col overflow-hidden rounded-xl border border-[#e9dfd4] bg-white lg:col-span-2">

          {!selectedOrder ? (

            <div className="flex min-h-[500px] items-center justify-center p-5 text-center">

              <p className="text-xs text-[#89796c]">
                Select a customer conversation to view messages.
              </p>

            </div>

          ) : (

            <>

              {/* CUSTOMER DETAILS */}

              <div className="border-b border-[#eee4da] p-4">

                <h2 className="text-sm font-semibold text-[#563b2b]">
                  {selectedOrder.customer_name}
                </h2>

                <p className="mt-1 break-all text-xs text-[#89796c]">
                  {selectedOrder.customer_email}
                </p>

                <p className="mt-1 break-all text-[10px] text-[#a18d7c]">
                  Order: {selectedOrder.order_id}
                </p>

              </div>

              {/* MESSAGE HISTORY */}

              <div className="max-h-[500px] min-h-[300px] flex-1 space-y-3 overflow-y-auto bg-[#fcfaf7] p-4">

                {messagesLoading && messages.length === 0 ? (

                  <p className="text-center text-xs text-[#89796c]">
                    Loading messages...
                  </p>

                ) : messages.length === 0 ? (

                  <p className="text-center text-xs text-[#89796c]">
                    No messages in this conversation.
                  </p>

                ) : (

                  messages.map(message => (

                    <div
                      key={message.id}
                      className={`flex ${message.sender_type === 'admin'
                          ? 'justify-end'
                          : 'justify-start'
                        }`}
                    >

                      <div
                        className={`max-w-[85%] rounded-xl p-3 ${message.sender_type === 'admin'
                            ? 'bg-[#eee0d0] text-[#563b2b]'
                            : 'border border-[#eee4da] bg-white text-[#563b2b]'
                          }`}
                      >

                        <p className="mb-1 text-[10px] font-semibold">
                          {message.sender_name ||
                            (message.sender_type === 'admin'
                              ? 'Nattu Masala'
                              : 'Customer')}
                        </p>

                        <p className="whitespace-pre-wrap break-words text-xs">
                          {message.message}
                        </p>

                        <p className="mt-2 text-right text-[9px] text-[#998574]">
                          {message.created_at
                            ? new Date(message.created_at).toLocaleString()
                            : ''}
                        </p>

                      </div>

                    </div>

                  ))

                )}

              </div>

              {/* REPLY BOX */}

              <div className="border-t border-[#eee4da] bg-white p-4">

                <label className="mb-2 block text-xs font-semibold text-[#563b2b]">
                  Reply to customer
                </label>

                <textarea
                  value={replyText}
                  onChange={event => setReplyText(event.target.value)}
                  placeholder="Type your reply here..."
                  rows={3}
                  maxLength={5000}
                  disabled={sending}
                  className="w-full resize-y rounded-lg border border-[#e4d8cb] bg-[#fffdfa] p-3 text-xs text-[#563b2b] outline-none transition placeholder:text-[#b5a496] focus:border-[#8b5e3c] disabled:opacity-60"
                />

                <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">

                  <span className="text-[10px] text-[#a18d7c]">
                    {replyText.length}/5000 characters
                  </span>

                  <button
                    type="button"
                    onClick={handleSendReply}
                    disabled={sending || !replyText.trim()}
                    className="rounded-lg bg-[#795239] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#60402e] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {sending ? 'Sending...' : 'Send Reply'}
                  </button>

                </div>

                <p className="mt-2 text-[10px] text-[#a18d7c]">
                  Your reply will be sent to the customer through Gmail.
                </p>

              </div>

            </>

          )}

        </div>

      </div>

    </div>
  )
}
