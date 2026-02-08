"use client"

import { useState, useRef, useEffect } from "react"
import { useI18n } from "@/lib/i18n"
import { chatWithAi } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Bot, Send, X, MessageSquare, Loader2 } from "lucide-react"

export function AiChatWidget() {
    const { t, lang } = useI18n()
    const [isOpen, setIsOpen] = useState(false)
    const [messages, setMessages] = useState<{ role: "user" | "ai"; content: string }[]>([
        { role: "ai", content: lang === "ar" ? "مرحباً! كيف يمكنني مساعدتك في حجوزات الميناء اليوم؟" : "Bonjour ! Comment puis-je vous aider avec vos réservations portuaires aujourd'hui ?" }
    ])
    const [input, setInput] = useState("")
    const [loading, setLoading] = useState(false)
    const scrollRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight
        }
    }, [messages])

    const handleSend = async () => {
        if (!input.trim() || loading) return

        const userMsg = input.trim()
        setMessages(prev => [...prev, { role: "user", content: userMsg }])
        setInput("")
        setLoading(true)

        try {
            const res = await chatWithAi(userMsg)
            setMessages(prev => [...prev, { role: "ai", content: res.response }])
        } catch (err: any) {
            setMessages(prev => [...prev, { role: "ai", content: "Sorry, I encountered an error. Please try again." }])
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className={`fixed bottom-6 ${lang === "ar" ? "left-6" : "right-6"} z-50 flex flex-col items-end`}>
            {isOpen && (
                <div className="mb-4 w-80 sm:w-96 h-[450px] bg-card border border-border rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-4">
                    {/* Header */}
                    <div className="p-4 bg-foreground text-background flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Bot className="h-5 w-5" />
                            <span className="font-semibold text-sm">Assistant PortFlow AI</span>
                        </div>
                        <button onClick={() => setIsOpen(false)} className="hover:opacity-80">
                            <X className="h-5 w-5" />
                        </button>
                    </div>

                    {/* Messages */}
                    <div ref={scrollRef} className="flex-1 p-4 overflow-y-auto flex flex-col gap-3">
                        {messages.map((m, i) => (
                            <div
                                key={i}
                                className={`max-w-[85%] p-3 rounded-2xl text-sm ${m.role === "user"
                                        ? "bg-primary text-primary-foreground self-end rounded-tr-none"
                                        : "bg-muted text-muted-foreground self-start rounded-tl-none"
                                    }`}
                            >
                                {m.content}
                            </div>
                        ))}
                        {loading && (
                            <div className="bg-muted text-muted-foreground self-start p-3 rounded-2xl rounded-tl-none animate-pulse">
                                <Loader2 className="h-4 w-4 animate-spin" />
                            </div>
                        )}
                    </div>

                    {/* Input */}
                    <div className="p-3 border-t border-border flex gap-2">
                        <Input
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && handleSend()}
                            placeholder={lang === "ar" ? "اكتب رسالة..." : "Écrivez un message..."}
                            className="rounded-xl"
                        />
                        <Button size="icon" onClick={handleSend} disabled={!input || loading} className="rounded-xl">
                            <Send className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            )}

            <button
                onClick={() => setIsOpen(!isOpen)}
                className="h-14 w-14 rounded-full bg-foreground text-background shadow-lg flex items-center justify-center hover:scale-105 transition-transform"
            >
                {isOpen ? <X className="h-6 w-6" /> : <MessageSquare className="h-6 w-6" />}
            </button>
        </div>
    )
}
