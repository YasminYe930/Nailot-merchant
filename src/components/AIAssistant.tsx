import React, { useState, useRef, useEffect } from "react";
import { Sparkles, Send, X, Bot, User, CornerRightDown, HelpCircle, Loader2 } from "lucide-react";
import { AIBadge } from "./AIElements";

interface Message {
  id: string;
  sender: "user" | "ai";
  text: string;
  time: string;
}

interface AIAssistantProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AIAssistant: React.FC<AIAssistantProps> = ({ isOpen, onClose }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "init",
      sender: "ai",
      text: "👋 下午好，主理人！我是店内的 AI 智能大堂经理。今日大盘‘猫眼’和‘多巴胺马卡龙’词条热搜创高！\n有什么经营、排班、款式打标或者翻车差评监控问题需要我来解答吗？💅✨",
      time: "15:23"
    }
  ]);
  const [inputText, setInputText] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const presetQuestions = [
    "帮我写一篇‘猫眼渐变’下午大促引流图文 💅",
    "店里一款蓝色被投诉‘上手显手长黑显脏’，怎么整改？ ⚠️",
    "下午空调出空档，怎么自动发布时段折价券？ ⏰"
  ];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;
    
    // Add user message
    const userMsg: Message = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: textToSend,
      time: new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })
    };
    
    setMessages(prev => [...prev, userMsg]);
    setInputText("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: textToSend })
      });
      const data = await res.json();
      if (data.success) {
        const aiMsg: Message = {
          id: `ai-${Date.now()}`,
          sender: "ai",
          text: data.answer,
          time: new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })
        };
        setMessages(prev => [...prev, aiMsg]);
      }
    } catch {
      const errorMsg: Message = {
        id: `ai-err-${Date.now()}`,
        sender: "ai",
        text: "✨ 智胜神经网络联结有些拥挤，让我们用暖色调和心态舒展一下，稍候刷新重试吧！💅",
        time: new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#1a1a1a]/55 backdrop-blur-xs flex items-end justify-center p-0 md:p-6 page-enter">
      {/* Click outside container closes assistant */}
      <div className="absolute inset-0 -z-10" onClick={onClose} />

      {/* Main Drawer Shell */}
      <div className="w-full max-w-md bg-white rounded-t-[32px] md:rounded-[32px] shadow-lg flex flex-col h-[85vh] md:h-[75vh] border border-border-light relative overflow-hidden">
        {/* Glowing header */}
        <div className="ai-glow-card rounded-t-[32px] md:rounded-t-[30px] p-4 flex justify-between items-center bg-gradient-to-r from-amber-50 to-orange-50/20 border-b border-brand-yellow/15">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-full bg-brand-yellow/20 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-brand-orange fill-brand-orange animate-pulse" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-sm text-text-primary">Meituan Nail AI 智脑助理</span>
              <span className="text-[10px] text-text-secondary">美甲商户通全时段大堂主管一机辅政</span>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <AIBadge />
            <button
              id="close-chat-btn"
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-gray-100 text-text-secondary"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Message logs view area */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 bg-gray-50/50">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex gap-3 max-w-[85%] ${msg.sender === "user" ? "self-end flex-row-reverse" : "self-start"}`}>
              {/* Avatar circle */}
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs shrink-0 shadow-xs border ${
                msg.sender === "user" ? "bg-brand-yellow border-brand-yellow/30" : "bg-white border-border-light"
              }`}>
                {msg.sender === "user" ? <User className="w-4.5 h-4.5 text-text-primary" /> : <Bot className="w-4.5 h-4.5 text-brand-orange" />}
              </div>

              {/* Speech bubble */}
              <div className={`rounded-2xl p-3.5 text-xs text-text-primary leading-relaxed whitespace-pre-wrap flex flex-col gap-1 shadow-sm font-sans ${
                msg.sender === "user"
                  ? "bg-text-primary text-white rounded-tr-xs"
                  : "bg-white rounded-tl-xs border border-border-light font-sans"
              }`}>
                <p>{msg.text}</p>
                <span className={`text-[9px] text-right font-mono block ${msg.sender === "user" ? "text-gray-300" : "text-text-placeholder"}`}>
                  {msg.time}
                </span>
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex gap-3 max-w-[85%] self-start">
              <div className="w-8 h-8 rounded-xl bg-white border border-border-light flex items-center justify-center text-xs shrink-0">
                <Loader2 className="w-4 h-4 text-brand-orange animate-spin" />
              </div>
              <div className="rounded-2xl rounded-tl-xs p-3.5 text-xs text-text-secondary bg-white border border-border-light flex items-center gap-2">
                <span>智能云脑演算推演中</span>
                <span className="flex gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-yellow animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-orange animate-bounce" style={{ animationDelay: '150ms' }} />
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Quick Suggestion helper triggers */}
        <div className="px-4.5 py-2.5 bg-white border-t border-border-light flex flex-col gap-2 shrink-0">
          <span className="text-[10px] text-text-secondary font-semibold flex items-center gap-1">
            <HelpCircle className="w-3.5 h-3.5 text-brand-orange" />
            主理人今日关心：
          </span>
          <div className="flex gap-2 overflow-x-auto no-scrollbar py-0.5">
            {presetQuestions.map((q, idx) => (
              <button
                key={idx}
                id={`preset-question-${idx}`}
                onClick={() => handleSendMessage(q)}
                className="text-[11px] font-sans px-3.5 py-1.5 bg-gray-50 border border-border-light rounded-full text-text-secondary hover:text-brand-orange hover:border-brand-yellow/50 hover:bg-amber-50/10 transition-all font-sans whitespace-nowrap active:scale-95"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* Main interactive input area */}
        <div className="p-4 bg-white border-t border-border-light flex gap-2 shrink-0 items-center">
          <input
            id="chat-user-input"
            type="text"
            placeholder="问问关于店铺排班、大促特惠或款式引流问题..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSendMessage(inputText);
            }}
            className="flex-1 border border-border-light focus:border-brand-yellow rounded-xl px-3 py-2.5 text-xs text-text-primary focus:outline-none font-sans"
          />

          <button
            id="chat-send-btn"
            onClick={() => handleSendMessage(inputText)}
            disabled={!inputText.trim()}
            className="w-10 h-10 rounded-xl bg-text-primary hover:bg-brand-orange disabled:opacity-40 text-white flex items-center justify-center transition-all shrink-0 active:scale-95"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
