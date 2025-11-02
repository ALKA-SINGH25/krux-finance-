"use client";

import { useState, useEffect, useRef } from "react";
import {
  Mic,
  Paperclip,
  Send,
  Moon,
  Sun,
  UserCircle,
  LogOut,
  AlertCircle,
} from "lucide-react";

interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
  resultIndex: number;
}

interface SpeechRecognitionResultList {
  length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
  length: number;
  item(index: number): SpeechRecognitionAlternative;
  [index: number]: SpeechRecognitionAlternative;
  isFinal: boolean;
}

interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  maxAlternatives: number;
  onstart: ((this: SpeechRecognition, ev: Event) => any) | null;
  onend: ((this: SpeechRecognition, ev: Event) => any) | null;
  onerror: ((this: SpeechRecognition, ev: Event) => any) | null;
  onresult:
    | ((this: SpeechRecognition, ev: SpeechRecognitionEvent) => any)
    | null;
  start(): void;
  stop(): void;
  abort(): void;
}

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognition;
    webkitSpeechRecognition: new () => SpeechRecognition;
  }
}

type Message = {
  sender: "user" | "bot" | "support";
  text: string;
  time: string;
  fileUrl?: string;
};

type CustomerChatData = {
  messages: Message[];
  status: "Active" | "Raised" | "Closed";
};

type MasterChatHistory = {
  [customerName: string]: CustomerChatData;
};

export default function CustomerChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [theme, setTheme] = useState("dark");
  const [listening, setListening] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);
  const [customerName, setCustomerName] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const savedName = localStorage.getItem("customerName");
    const savedTheme = localStorage.getItem("theme") || "dark";
    setTheme(savedTheme);

    const history: MasterChatHistory = JSON.parse(
      localStorage.getItem("masterChatHistory") || "{}"
    );

    if (savedName) {
      setCustomerName(savedName);
      if (history[savedName]?.messages) {
        setMessages(history[savedName].messages);
      } else {
        setMessages([
          {
            sender: "bot",
            text: `Welcome back, ${savedName}! How can I help? 💬`,
            time: new Date().toLocaleTimeString(),
          },
        ]);
      }
    } else {
      setMessages([
        {
          sender: "bot",
          text: "Hi, I'm Krux 🤖. Please tell me your name to start.",
          time: new Date().toLocaleTimeString(),
        },
      ]);
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!customerName || messages.length === 0) return;

    const history: MasterChatHistory = JSON.parse(
      localStorage.getItem("masterChatHistory") || "{}"
    );

    if (!history[customerName]) {
      history[customerName] = { messages: [], status: "Active" };
    }

    history[customerName].messages = messages;
    localStorage.setItem("masterChatHistory", JSON.stringify(history));
  }, [messages, customerName]);

  useEffect(() => {
    const handleStorageUpdate = (e: StorageEvent) => {
      if (e.key === "masterChatHistory" && customerName && e.newValue) {
        const newHistory: MasterChatHistory = JSON.parse(e.newValue);
        const newMessages = newHistory[customerName]?.messages;

        if (
          newMessages &&
          JSON.stringify(newMessages) !== JSON.stringify(messages)
        ) {
          setMessages(newMessages);
        }
      }
    };

    window.addEventListener("storage", handleStorageUpdate);
    return () => window.removeEventListener("storage", handleStorageUpdate);
  }, [customerName, messages]);

  const startListening = () => {
    const SpeechRecognition =
      window.SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Your browser does not support voice recognition");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognitionRef.current = recognition;
    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
    };
    recognition.start();
  };

  const speak = (text: string) => {
    if (!window.speechSynthesis) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    window.speechSynthesis.speak(utterance);
  };

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const toggleTheme = () => {
    const newTheme = theme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fakeUrl = URL.createObjectURL(file);
    const newMsg: Message = {
      sender: "user",
      text: `Uploaded file: ${file.name}`,
      time: new Date().toLocaleTimeString(),
      fileUrl: fakeUrl,
    };
    setMessages((p) => [...p, newMsg]);
    showNotification(`📎 ${file.name} uploaded`);
  };

  const handleSetName = () => {
    if (!input.trim()) return;
    const name = input.trim();
    localStorage.setItem("customerName", name);
    setCustomerName(name);

    const welcomeMsg: Message = {
      sender: "bot",
      text: `Welcome, ${name}! How can I help you today? 💬`,
      time: new Date().toLocaleTimeString(),
    };

    const history: MasterChatHistory = JSON.parse(
      localStorage.getItem("masterChatHistory") || "{}"
    );

    if (!history[name]) {
      history[name] = {
        messages: [welcomeMsg],
        status: "Active",
      };
      localStorage.setItem("masterChatHistory", JSON.stringify(history));
      setMessages([welcomeMsg]);
    } else {
      setMessages(history[name].messages);
    }
    setInput("");
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg: Message = {
      sender: "user",
      text: input,
      time: new Date().toLocaleTimeString(),
    };
    const updatedChats = [...messages, userMsg];
    setMessages(updatedChats);
    setInput("");
    setLoading(true);
    showNotification("🧠 Bot thinking...");

    const start = Date.now();

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: input, customerName }),
      });
      const data = await res.json();
      const duration = ((Date.now() - start) / 1000).toFixed(2);

      const botMsg: Message = {
        sender: "bot",
        text: data.reply || `Got it! ⚡ Responded in ${duration}s`,
        time: new Date().toLocaleTimeString(),
      };
      setMessages((p) => [...p, botMsg]);
      speak(botMsg.text);
      showNotification(`⚡ Responded in ${duration}s`);
    } catch {
      const errMsg: Message = {
        sender: "bot",
        text: "⚠️ Sorry, network issue.",
        time: new Date().toLocaleTimeString(),
      };
      setMessages((p) => [...p, errMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("customerName");
    setCustomerName(null);
    setMessages([
      {
        sender: "bot",
        text: "👋 Logged out successfully! Please enter your name to continue.",
        time: new Date().toLocaleTimeString(),
      },
    ]);
  };

  const handleRaiseTicket = () => {
    if (!customerName) return;

    const history: MasterChatHistory = JSON.parse(
      localStorage.getItem("masterChatHistory") || "{}"
    );
    if (history[customerName]) {
      history[customerName].status = "Raised";
      localStorage.setItem("masterChatHistory", JSON.stringify(history));

      const botMsg: Message = {
        sender: "bot",
        text: "I've escalated your chat to a support agent. They will join shortly. 👨‍💼",
        time: new Date().toLocaleTimeString(),
      };
      setMessages((p) => [...p, botMsg]);
      showNotification("Ticket raised to support – Escalated");
    }
  };

  const quickReplies = [
    "Check my account balance",
    "Report a lost card",
    "Update my KYC",
    "Help with transactions",
  ];

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!customerName) {
        handleSetName();
      } else {
        handleSend();
      }
    }
  };

  return (
    <div
      className={`min-h-screen relative overflow-hidden transition-all duration-700 ${
        theme === "dark"
          ? "bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950"
          : "bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50"
      }`}
    >
      <div
        className={`absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] rounded-full blur-3xl opacity-20 pointer-events-none ${
          theme === "dark"
            ? "bg-gradient-to-br from-blue-500 to-purple-600"
            : "bg-gradient-to-br from-blue-300 to-purple-400"
        }`}
        style={{ animation: "pulse 8s ease-in-out infinite" }}
      />

      {notification && (
        <div
          className={`fixed top-6 right-6 z-50 backdrop-blur-xl rounded-2xl px-6 py-3 shadow-2xl border animate-in slide-in-from-top-5 duration-500 ${
            theme === "dark"
              ? "bg-slate-800/90 border-slate-700/50 text-white"
              : "bg-white/90 border-slate-200/50 text-slate-900"
          }`}
        >
          <p className="font-medium flex items-center gap-2">
            <span className="text-lg">{notification.split(" ")[0]}</span>
            <span>{notification.substring(notification.indexOf(" "))}</span>
          </p>
        </div>
      )}

      <div className="min-h-screen flex flex-col items-center justify-center p-4 md:p-6">
        <div className="w-full max-w-2xl mb-6">
          <div
            className={`backdrop-blur-xl rounded-3xl p-6 shadow-2xl border transition-all duration-500 ${
              theme === "dark"
                ? "bg-slate-900/60 border-slate-800/50"
                : "bg-white/60 border-white/50"
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-xl ${
                    theme === "dark"
                      ? "bg-gradient-to-br from-blue-500 to-purple-600"
                      : "bg-gradient-to-br from-blue-400 to-purple-500"
                  } text-white shadow-lg`}
                >
                  K
                </div>
                <div>
                  <h1
                    className={`text-2xl font-bold ${
                      theme === "dark" ? "text-white" : "text-slate-900"
                    }`}
                  >
                    Krux Finance
                  </h1>
                  <p
                    className={`text-sm ${
                      theme === "dark" ? "text-slate-400" : "text-slate-600"
                    }`}
                  >
                    {customerName ? `Welcome, ${customerName}` : "AI Assistant"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={toggleTheme}
                  className={`p-3 rounded-2xl transition-all duration-300 hover:scale-110 ${
                    theme === "dark"
                      ? "bg-slate-800/80 hover:bg-slate-700/80 text-yellow-400"
                      : "bg-white/80 hover:bg-slate-100/80 text-slate-700"
                  } shadow-lg border ${
                    theme === "dark"
                      ? "border-slate-700/50"
                      : "border-slate-200/50"
                  }`}
                  title="Toggle theme"
                >
                  {theme === "dark" ? (
                    <Sun className="w-5 h-5" />
                  ) : (
                    <Moon className="w-5 h-5" />
                  )}
                </button>

                {customerName && (
                  <>
                    <button
                      onClick={handleRaiseTicket}
                      className="p-3 rounded-2xl bg-gradient-to-br from-yellow-500 to-orange-500 hover:from-yellow-400 hover:to-orange-400 text-white transition-all duration-300 hover:scale-110 shadow-lg flex flex-row items-center gap-2"
                      title="Raise Ticket to Support"
                    >
                      <AlertCircle className="w-5 h-5" />
                      <h1 className="text-md"> Escalate</h1>
                    </button>
                    <button
                      onClick={handleLogout}
                      className="p-3 rounded-2xl bg-gradient-to-br from-red-500 to-rose-500 hover:from-red-400 hover:to-rose-400 text-white transition-all duration-300 hover:scale-110 shadow-lg"
                      title="Logout"
                    >
                      <LogOut className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        <div
          className={`w-full max-w-2xl backdrop-blur-xl rounded-3xl shadow-2xl border overflow-hidden transition-all duration-500 ${
            theme === "dark"
              ? "bg-slate-900/60 border-slate-800/50"
              : "bg-white/60 border-white/50"
          }`}
        >
          {!customerName ? (
            <div className="p-8 flex flex-col items-center gap-6">
              <div
                className={`w-20 h-20 rounded-3xl flex items-center justify-center text-3xl ${
                  theme === "dark"
                    ? "bg-gradient-to-br from-blue-500 to-purple-600"
                    : "bg-gradient-to-br from-blue-400 to-purple-500"
                } text-white shadow-xl`}
              >
                <UserCircle className="w-12 h-12" />
              </div>
              <div className="text-center">
                <h2
                  className={`text-2xl font-bold mb-2 ${
                    theme === "dark" ? "text-white" : "text-slate-900"
                  }`}
                >
                  Welcome to Krux Finance
                </h2>
                <p
                  className={`${
                    theme === "dark" ? "text-slate-400" : "text-slate-600"
                  }`}
                >
                  Please enter your name to start chatting
                </p>
              </div>
              <div className="w-full max-w-sm space-y-4">
                <input
                  type="text"
                  placeholder="Enter your name..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  className={`w-full px-6 py-4 rounded-2xl border-2 transition-all duration-300 focus:outline-none focus:ring-4 ${
                    theme === "dark"
                      ? "bg-slate-800/50 border-slate-700/50 text-white placeholder-slate-500 focus:border-blue-500 focus:ring-blue-500/20"
                      : "bg-white/80 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-blue-400 focus:ring-blue-400/20"
                  } shadow-lg`}
                  autoFocus
                />
                <button
                  onClick={handleSetName}
                  disabled={!input.trim()}
                  className={`w-full py-4 rounded-2xl font-semibold text-white transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] shadow-xl ${
                    input.trim()
                      ? "bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-400 hover:to-purple-500"
                      : "bg-slate-400 cursor-not-allowed"
                  }`}
                >
                  Continue
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col h-[600px]">
              <div className="flex-1 overflow-y-auto p-6 space-y-4 scroll-smooth">
                {messages.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex ${
                      msg.sender === "user" ? "justify-end" : "justify-start"
                    } animate-in slide-in-from-bottom-3 duration-500`}
                    style={{ animationDelay: `${i * 50}ms` }}
                  >
                    <div
                      className={`max-w-[80%] rounded-3xl px-6 py-4 shadow-lg transition-all duration-300 hover:scale-[1.02] ${
                        msg.sender === "user"
                          ? "bg-gradient-to-br from-blue-500 to-purple-600 text-white rounded-br-lg"
                          : msg.sender === "support"
                          ? "bg-gradient-to-br from-emerald-500 to-teal-600 text-white rounded-bl-lg"
                          : theme === "dark"
                          ? "bg-slate-800/80 text-white rounded-bl-lg border border-slate-700/50"
                          : "bg-white/80 text-slate-900 rounded-bl-lg border border-slate-200/50"
                      }`}
                    >
                      {msg.sender === "support" && (
                        <div className="flex items-center gap-2 mb-2 pb-2 border-b border-white/20">
                          <UserCircle className="w-4 h-4" />
                          <span className="text-xs font-bold">
                            Support Agent
                          </span>
                        </div>
                      )}
                      <p className="text-sm md:text-base leading-relaxed">
                        {msg.text}
                      </p>
                      {msg.fileUrl && (
                        <a
                          href={msg.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-block mt-2 text-sm underline opacity-80 hover:opacity-100 transition-opacity"
                        >
                          📎 View File
                        </a>
                      )}
                      <span
                        className={`block text-xs mt-2 text-right ${
                          msg.sender === "user" || msg.sender === "support"
                            ? "opacity-70"
                            : theme === "dark"
                            ? "text-slate-400"
                            : "text-slate-500"
                        }`}
                      >
                        {msg.time}
                      </span>
                    </div>
                  </div>
                ))}
                {loading && (
                  <div className="flex justify-start">
                    <div
                      className={`px-6 py-4 rounded-3xl rounded-bl-lg ${
                        theme === "dark"
                          ? "bg-slate-800/80 border border-slate-700/50"
                          : "bg-white/80 border border-slate-200/50"
                      } shadow-lg`}
                    >
                      <div className="flex gap-2">
                        <div
                          className={`w-2 h-2 rounded-full animate-bounce ${
                            theme === "dark" ? "bg-slate-400" : "bg-slate-600"
                          }`}
                          style={{ animationDelay: "0ms" }}
                        />
                        <div
                          className={`w-2 h-2 rounded-full animate-bounce ${
                            theme === "dark" ? "bg-slate-400" : "bg-slate-600"
                          }`}
                          style={{ animationDelay: "150ms" }}
                        />
                        <div
                          className={`w-2 h-2 rounded-full animate-bounce ${
                            theme === "dark" ? "bg-slate-400" : "bg-slate-600"
                          }`}
                          style={{ animationDelay: "300ms" }}
                        />
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              <div
                className={`px-6 py-3 border-t ${
                  theme === "dark"
                    ? "border-slate-800/50"
                    : "border-slate-200/50"
                }`}
              >
                <div className="flex flex-wrap gap-2">
                  {quickReplies.map((q, i) => (
                    <button
                      key={i}
                      onClick={() => setInput(q)}
                      className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 hover:scale-105 ${
                        theme === "dark"
                          ? "bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 border border-slate-700/50"
                          : "bg-white/80 hover:bg-slate-50 text-slate-700 border border-slate-200/50"
                      } shadow-md`}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>

              <div
                className={`p-6 border-t ${
                  theme === "dark"
                    ? "border-slate-800/50"
                    : "border-slate-200/50"
                }`}
              >
                <div className="flex items-end gap-3">
                  <div className="flex-1 relative">
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Type your message..."
                      className={`w-full px-6 py-4 pr-28 rounded-2xl border-2 transition-all duration-300 focus:outline-none focus:ring-4 ${
                        theme === "dark"
                          ? "bg-slate-800/50 border-slate-700/50 text-white placeholder-slate-500 focus:border-blue-500 focus:ring-blue-500/20"
                          : "bg-white/80 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-blue-400 focus:ring-blue-400/20"
                      } shadow-lg`}
                    />
                    <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                      <button
                        onClick={startListening}
                        className={`p-2.5 rounded-xl transition-all duration-300 hover:scale-110 ${
                          listening
                            ? "bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-lg shadow-green-500/50"
                            : theme === "dark"
                            ? "bg-slate-700/80 hover:bg-slate-600/80 text-slate-300"
                            : "bg-slate-100 hover:bg-slate-200 text-slate-600"
                        }`}
                        title="Voice input"
                      >
                        <Mic className="w-4 h-4" />
                      </button>
                      <label className="cursor-pointer">
                        <input
                          type="file"
                          className="hidden"
                          onChange={handleFileUpload}
                        />
                        <div
                          className={`p-2.5 rounded-xl transition-all duration-300 hover:scale-110 ${
                            theme === "dark"
                              ? "bg-slate-700/80 hover:bg-slate-600/80 text-slate-300"
                              : "bg-slate-100 hover:bg-slate-200 text-slate-600"
                          }`}
                          title="Attach file"
                        >
                          <Paperclip className="w-4 h-4" />
                        </div>
                      </label>
                    </div>
                  </div>
                  <button
                    onClick={handleSend}
                    disabled={loading || !input.trim()}
                    className={`p-4 rounded-2xl transition-all duration-300 hover:scale-110 active:scale-95 shadow-xl ${
                      loading || !input.trim()
                        ? theme === "dark"
                          ? "bg-slate-700 text-slate-500 cursor-not-allowed"
                          : "bg-slate-200 text-slate-400 cursor-not-allowed"
                        : "bg-gradient-to-br from-blue-500 to-purple-600 hover:from-blue-400 hover:to-purple-500 text-white shadow-blue-500/50"
                    }`}
                    title="Send message"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { transform: translate(-50%, 0) scale(1); }
          50% { transform: translate(-50%, 0) scale(1.1); }
        }
      `}</style>
    </div>
  );
}
