"use client"

import { useState, useRef, useEffect, useMemo } from "react"
import { useI18n } from "@/lib/i18n"
import {
  chatWithAi,
  confirmAiBooking,
  getChatConversationMessages,
  listChatConversations,
} from "@/lib/api"
import type { ChatConversation, ChatMessage } from "@/lib/types"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { AIInput } from "@/components/ui/ai-input"
import { Badge } from "@/components/ui/badge"
import { Bot, CheckCircle2, Loader2, MessageSquarePlus, Sparkles, User } from "lucide-react"

interface ConfirmationPayload {
  confirmationId: string
  expiresAt: string
  booking: {
    terminalId: string
    terminalName: string
    truckId: string
    truckPlate: string
    driverId: string
    driverName: string
    slotStart: string
    slotEnd: string
    slotsCount: number
    containerMatricule?: string | null
  }
}

interface Message {
  id: string
  role: "user" | "ai"
  content: string
  timestamp: Date
  confirmation?: ConfirmationPayload
  confirmed?: boolean
}

const DEFAULT_CONVERSATION_ID = "default"
const CONVERSATION_STORAGE_KEY = "portflow_ai_conversation_id"

export function AIAssistantPage() {
  const { t, lang } = useI18n()
  const { user } = useAuth()
  const [conversations, setConversations] = useState<ChatConversation[]>([])
  const [conversationId, setConversationId] = useState<string>(() => {
    if (typeof window === "undefined") return DEFAULT_CONVERSATION_ID
    return (
      window.localStorage.getItem(CONVERSATION_STORAGE_KEY) || DEFAULT_CONVERSATION_ID
    )
  })
  const [messages, setMessages] = useState<Message[]>([])
  const [isTyping, setIsTyping] = useState(false)
  const [isLoadingConversations, setIsLoadingConversations] = useState(false)
  const [isLoadingMessages, setIsLoadingMessages] = useState(false)
  const [confirmingId, setConfirmingId] = useState<string | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  const greetingMessage = () => ({
    id: "greeting",
    role: "ai" as const,
    content: t("ai_greeting"),
    timestamp: new Date(),
  })

  useEffect(() => {
    if (typeof window === "undefined") return
    window.localStorage.setItem(CONVERSATION_STORAGE_KEY, conversationId)
  }, [conversationId])

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    })
  }, [messages, isTyping])

  const refreshConversations = async () => {
    setIsLoadingConversations(true)
    try {
      const list = await listChatConversations()
      setConversations(list)
      if (list.length > 0 && !list.find((conv) => conv.conversationId === conversationId)) {
        setConversationId(list[0].conversationId)
      }
    } catch {
      setConversations([])
    } finally {
      setIsLoadingConversations(false)
    }
  }

  useEffect(() => {
    if (!user) return
    refreshConversations()
  }, [user])

  const loadMessages = async (activeId: string) => {
    setIsLoadingMessages(true)
    try {
  const history = await getChatConversationMessages(activeId, { limit: 100 })
  

  const mapped: Message[] = history.map((msg: ChatMessage) => ({
    id: msg.id,

    role: (msg.role === "assistant" ? "ai" : "user") as "ai" | "user",
    content: msg.content,
    timestamp: new Date(msg.createdAt),
  }))

  setMessages(mapped.length > 0 ? mapped : [greetingMessage()])
} catch {
  setMessages([greetingMessage()])
} finally {
  setIsLoadingMessages(false)
}
  }

  useEffect(() => {
    if (!user) return
    loadMessages(conversationId)
  }, [conversationId, user, lang])

  const sendMessage = async (messageText: string) => {
    if (!messageText.trim()) return
    const userMsg: Message = {
      id: `msg_${Date.now()}`,
      role: "user",
      content: messageText.trim(),
      timestamp: new Date(),
    }
    setMessages((prev) => [...prev, userMsg])
    setIsTyping(true)

    try {
      const res = await chatWithAi(userMsg.content, conversationId)
      if (res.conversationId && res.conversationId !== conversationId) {
        setConversationId(res.conversationId)
      }
      const aiMsg: Message = {
        id: `msg_${Date.now()}_ai`,
        role: "ai",
        content: res.response || (lang === "ar" ? "لا يوجد رد." : "Aucune reponse."),
        timestamp: new Date(),
        confirmation: res.confirmation,
      }
      setMessages((prev) => [...prev, aiMsg])
      refreshConversations()
    } catch (err: any) {
      const aiMsg: Message = {
        id: `msg_${Date.now()}_ai`,
        role: "ai",
        content:
          err?.message ||
          (lang === "ar"
            ? "خدمة الذكاء الاصطناعي غير متاحة حاليا."
            : "Le service IA est indisponible pour le moment."),
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, aiMsg])
    } finally {
      setIsTyping(false)
    }
  }

  const handleSend = async (messageText: string) => {
    if (!messageText.trim()) return
    if (isTyping) return
    await sendMessage(messageText)
  }

  const handleConfirmBooking = async (messageId: string, confirmationId: string) => {
    if (confirmingId) return
    setConfirmingId(messageId)
    setIsTyping(true)
    try {
      const res = await confirmAiBooking(confirmationId, conversationId)
      if (res.conversationId && res.conversationId !== conversationId) {
        setConversationId(res.conversationId)
      }
      setMessages((prev) =>
        prev
          .map((msg) =>
            msg.id === messageId ? { ...msg, confirmed: true } : msg
          )
          .concat({
            id: `msg_${Date.now()}_ai_confirm`,
            role: "ai",
            content:
              res.response ||
              (lang === "ar" ? "تم تاكيد الحجز." : "Reservation confirmee."),
            timestamp: new Date(),
          })
      )
      refreshConversations()
    } catch (err: any) {
      const aiMsg: Message = {
        id: `msg_${Date.now()}_ai_error`,
        role: "ai",
        content:
          err?.message ||
          (lang === "ar"
            ? "تعذر تاكيد الحجز. حاول مرة اخرى."
            : "Impossible de confirmer la reservation. Reessayez."),
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, aiMsg])
    } finally {
      setConfirmingId(null)
      setIsTyping(false)
    }
  }

  const handleNewChat = () => {
    const newId =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `conv_${Date.now()}`
    setConversationId(newId)
    setMessages([greetingMessage()])
  }

  const displayConversations = useMemo(() => {
    const list = [...conversations]
    if (!list.find((conv) => conv.conversationId === conversationId)) {
      list.unshift({
        conversationId,
        title: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
    }
    return list
  }, [conversations, conversationId])

  const formatConversationTitle = (conversation: ChatConversation) => {
    if (conversation.title) return conversation.title
    if (conversation.conversationId === DEFAULT_CONVERSATION_ID) {
      return lang === "ar" ? "المحادثة الافتراضية" : "Conversation par defaut"
    }
    return `${lang === "ar" ? "محادثة" : "Chat"} ${conversation.conversationId.slice(0, 8)}`
  }

  const suggestions = [t("ai_suggestion_1"), t("ai_suggestion_2"), t("ai_suggestion_3")]

  return (
    <div className="flex flex-col md:flex-row h-[calc(100vh-64px)] max-w-[1200px] mx-auto">
      <aside className="w-full md:w-64 border-b md:border-b-0 md:border-r border-border p-4 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className={`text-sm font-semibold ${lang === "ar" ? "font-arabic" : ""}`}>
              {lang === "ar" ? "سجل المحادثات" : "Historique"}
            </h3>
            <p className="text-xs text-muted-foreground">
              {lang === "ar" ? "اختر محادثة" : "Choisissez une conversation"}
            </p>
          </div>
          <Button size="sm" variant="outline" onClick={handleNewChat} className="gap-1">
            <MessageSquarePlus className="h-4 w-4" />
            {lang === "ar" ? "جديد" : "Nouveau"}
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto pr-1">
          {isLoadingConversations ? (
            <div className="text-xs text-muted-foreground flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              {lang === "ar" ? "تحميل..." : "Chargement..."}
            </div>
          ) : displayConversations.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              {lang === "ar" ? "لا يوجد سجل بعد" : "Aucun historique"}
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              {displayConversations.map((conv) => {
                const isActive = conv.conversationId === conversationId
                return (
                  <button
                    key={conv.conversationId}
                    type="button"
                    onClick={() => setConversationId(conv.conversationId)}
                    className={`rounded-lg border px-3 py-2 text-left transition-all ${
                      isActive
                        ? "border-foreground bg-accent"
                        : "border-border hover:border-foreground/30"
                    }`}
                  >
                    <p className="text-sm font-medium truncate">
                      {formatConversationTitle(conv)}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      {new Date(conv.updatedAt).toLocaleDateString(lang === "ar" ? "ar-MA" : "fr-FR")}
                    </p>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </aside>

      <div className="flex flex-col flex-1">
        <div className="p-6 pb-0">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary">
              <Bot className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h2 className={`text-xl font-bold tracking-tight ${lang === "ar" ? "font-arabic" : ""}`}>
                {t("ai_title")}
              </h2>
              <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                <Sparkles className="h-3 w-3" />
                {lang === "ar" ? "مدعوم بالذكاء الاصطناعي" : "Propulse par l'IA"}
              </p>
            </div>
          </div>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 flex flex-col gap-4">
          {isLoadingMessages ? (
            <div className="text-sm text-muted-foreground flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              {lang === "ar" ? "تحميل الرسائل..." : "Chargement des messages..."}
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 animate-slide-up ${msg.role === "user" ? "flex-row-reverse" : ""}`}
              >
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-lg flex-shrink-0 ${
                    msg.role === "ai"
                      ? "bg-primary text-primary-foreground"
                      : "bg-accent"
                  }`}
                >
                  {msg.role === "ai" ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
                </div>
                <div
                  className={`flex flex-col gap-2 max-w-[75%] ${
                    msg.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`rounded-xl px-4 py-3 text-sm leading-relaxed ${
                      msg.role === "user"
                        ? "bg-primary text-primary-foreground rounded-tr-sm"
                        : "bg-accent text-foreground rounded-tl-sm"
                    }`}
                  >
                    {msg.content.split("\n").map((line, i) => (
                      <p key={`${msg.id}-line-${i}`} className={i > 0 ? "mt-1.5" : ""}>
                        {line}
                      </p>
                    ))}
                  </div>

                  {msg.confirmation && !msg.confirmed && (
                    <Button
                      size="sm"
                      className="gap-2"
                      onClick={() => handleConfirmBooking(msg.id, msg.confirmation!.confirmationId)}
                      disabled={!!confirmingId}
                    >
                      {confirmingId === msg.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      )}
                      {lang === "ar" ? "تأكيد الحجز" : "Confirmer la reservation"}
                    </Button>
                  )}

                  {msg.confirmed && (
                    <Badge variant="secondary">
                      {lang === "ar" ? "تم التأكيد" : "Confirme"}
                    </Badge>
                  )}

                  <span className="text-[10px] text-muted-foreground">
                    {msg.timestamp.toLocaleTimeString(lang === "ar" ? "ar-MA" : "fr-FR", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              </div>
            ))
          )}

          {isTyping && (
            <div className="flex gap-3 animate-fade-in">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground flex-shrink-0">
                <Bot className="h-4 w-4" />
              </div>
              <div className="bg-accent rounded-xl rounded-tl-sm px-4 py-3 flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-foreground/40 animate-bounce [animation-delay:0ms]" />
                <span className="h-2 w-2 rounded-full bg-foreground/40 animate-bounce [animation-delay:150ms]" />
                <span className="h-2 w-2 rounded-full bg-foreground/40 animate-bounce [animation-delay:300ms]" />
              </div>
            </div>
          )}

          {messages.length <= 1 && !isLoadingMessages && (
            <div className="flex flex-wrap gap-2 mt-2">
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => {
                    sendMessage(suggestion)
                  }}
                  className="px-4 py-2 rounded-xl border border-border text-sm text-muted-foreground hover:text-foreground hover:border-foreground/20 hover:bg-accent transition-all"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="p-6 pt-0">
          <AIInput
            placeholder={t("ai_placeholder")}
            onSubmit={handleSend}
            className={isTyping ? "opacity-80 pointer-events-none" : ""}
          />
        </div>
      </div>
    </div>
  )
}
