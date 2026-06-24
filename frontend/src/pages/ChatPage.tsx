import { FormEvent, useCallback, useEffect, useState } from 'react'

import { useSearchParams } from 'react-router-dom'

import {

  createOrGetChat,

  fetchChatHistory,

  fetchUserChats,

  sendMessage,

} from '../api/client'

import { useNotifications } from '../context/NotificationContext'

import { useUser } from '../context/UserContext'

import { applicantName, type Chat, type Message } from '../types'



export function ChatPage() {

  const { role, userId, displayName, loading: userLoading } = useUser()

  const { refresh: refreshNotifications } = useNotifications()

  const isEmployer = role === 'employer'

  const [searchParams, setSearchParams] = useSearchParams()



  const [chats, setChats] = useState<Chat[]>([])

  const [activeChatId, setActiveChatId] = useState<string | null>(

    searchParams.get('chatId'),

  )

  const [messages, setMessages] = useState<Message[]>([])

  const [text, setText] = useState('')

  const [loading, setLoading] = useState(true)

  const [sending, setSending] = useState(false)

  const [error, setError] = useState('')



  const initChatFromParams = useCallback(async () => {

    const employerId = searchParams.get('employerId')

    if (!employerId || isEmployer || !userId) return

    try {

      const chat = await createOrGetChat(userId, employerId)

      setActiveChatId(chat.id)

      setSearchParams({ chatId: chat.id })

    } catch (e) {

      setError(e instanceof Error ? e.message : 'Не удалось открыть чат')

    }

  }, [searchParams, isEmployer, userId, setSearchParams])



  const loadChats = useCallback(async () => {

    if (!userId) return

    setLoading(true)

    setError('')

    try {

      const data = await fetchUserChats(userId, isEmployer)

      setChats(data)

      const urlChatId = searchParams.get('chatId')

      setActiveChatId((current) => {
        if (urlChatId && data.some((c) => c.id === urlChatId)) return urlChatId
        return current ?? data[0]?.id ?? null
      })

    } catch (e) {

      setError(e instanceof Error ? e.message : 'Ошибка загрузки чатов')

    } finally {

      setLoading(false)

    }

  }, [userId, isEmployer, searchParams])



  const loadMessages = useCallback(async (chatId: string) => {

    const data = await fetchChatHistory(chatId, userId)

    setMessages(data)

    refreshNotifications()

  }, [userId, refreshNotifications])



  useEffect(() => {

    if (!userLoading) {

      initChatFromParams().then(() => loadChats())

    }

  }, [userLoading, initChatFromParams, loadChats])



  useEffect(() => {

    if (activeChatId) {

      loadMessages(activeChatId).catch(() => setMessages([]))

      setSearchParams({ chatId: activeChatId })

    }

  }, [activeChatId, loadMessages, setSearchParams])



  async function handleSend(e: FormEvent) {

    e.preventDefault()

    if (!activeChatId || !text.trim()) return

    setSending(true)

    try {

      const msg = await sendMessage(activeChatId, userId, text.trim())

      setMessages((prev) => [...prev, msg])

      setText('')

    } catch (e) {

      setError(e instanceof Error ? e.message : 'Ошибка отправки')

    } finally {

      setSending(false)

    }

  }



  const activeChat = chats.find((c) => c.id === activeChatId)



  function chatPartner(chat: Chat) {

    return isEmployer ? applicantName(chat.applicant) : chat.employer?.companyName

  }



  function formatTime(iso: string) {

    return new Date(iso).toLocaleString('ru-RU', {

      day: 'numeric',

      month: 'short',

      hour: '2-digit',

      minute: '2-digit',

    })

  }



  if (userLoading) return <div className="loading">Загрузка…</div>



  return (

    <>

      <header className="page-header">

        <h1>Сообщения</h1>

        <p>Общение между соискателями и работодателями</p>

      </header>



      {error && <div className="error-banner">{error}</div>}



      {loading ? (

        <div className="loading">Загрузка чатов…</div>

      ) : chats.length === 0 ? (

        <div className="empty-state">

          <h3>Нет чатов</h3>

          <p>Напишите работодателю после отклика или дождитесь сообщения от компании</p>

        </div>

      ) : (

        <div className="chat-layout">

          <div className="chat-list">

            {chats.map((chat) => (

              <div

                key={chat.id}

                className={`chat-list-item${chat.id === activeChatId ? ' active' : ''}`}

                onClick={() => setActiveChatId(chat.id)}

              >

                <strong>{chatPartner(chat) ?? 'Чат'}</strong>

              </div>

            ))}

          </div>



          {activeChat ? (

            <div className="chat-window">

              <div className="chat-header">

                {chatPartner(activeChat) ?? 'Чат'} · {displayName}

              </div>



              <div className="chat-messages">

                {messages.map((msg) => (

                  <div

                    key={msg.id}

                    className={`message ${msg.senderId === userId ? 'own' : 'other'}`}

                  >

                    {msg.text}

                    <time>{formatTime(msg.sentAt)}</time>

                  </div>

                ))}

              </div>



              <form className="chat-input-bar" onSubmit={handleSend}>

                <input

                  value={text}

                  onChange={(e) => setText(e.target.value)}

                  placeholder="Введите сообщение…"

                />

                <button

                  type="submit"

                  className="btn btn-primary"

                  disabled={sending || !text.trim()}

                >

                  Отправить

                </button>

              </form>

            </div>

          ) : (

            <div className="chat-empty">Выберите чат</div>

          )}

        </div>

      )}

    </>

  )

}


