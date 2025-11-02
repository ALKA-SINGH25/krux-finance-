"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  FiSearch,
  FiFilter,
  FiX,
  FiSend,
  FiLogOut,
  FiLoader,
  FiMessageSquare,
} from "react-icons/fi";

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

type ChatTicket = {
  id: string;
  customer: string;
  lastMessage: string;
  messages: Message[];
  status: "Active" | "Raised" | "Closed";
};

export default function SupportDashboard() {
  const router = useRouter();
  const [chats, setChats] = useState<ChatTicket[]>([]);
  const [selectedChat, setSelectedChat] = useState<ChatTicket | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState("All");
  const [notification, setNotification] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [replyInput, setReplyInput] = useState("");

  useEffect(() => {
    const isLoggedIn = localStorage.getItem("isLoggedIn");
    if (!isLoggedIn) {
      router.push("/support-login");
    } else {
      loadChatsFromStorage();
      setLoading(false);
    }
  }, [router]);

  const loadChatsFromStorage = () => {
    if (typeof window !== "undefined") {
      const history: MasterChatHistory = JSON.parse(
        localStorage.getItem("masterChatHistory") || "{}"
      );

      const allChats: ChatTicket[] = Object.entries(history).map(
        ([name, data]) => ({
          id: name,
          customer: name,
          messages: data.messages,
          status: data.status,
          lastMessage:
            data.messages[data.messages.length - 1]?.text || "No messages",
        })
      );
      setChats(allChats);

      if (selectedChat) {
        const updatedSelected = allChats.find((c) => c.id === selectedChat.id);
        if (updatedSelected) {
          setSelectedChat(updatedSelected);
        } else {
          setSelectedChat(null);
        }
      }
    }
  };

  useEffect(() => {
    const interval = setInterval(() => {
      loadChatsFromStorage();
    }, 2000);
    return () => clearInterval(interval);
  }, [selectedChat]);

  const filteredChats = chats.filter((chat) => {
    const matchSearch =
      chat.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
      chat.lastMessage.toLowerCase().includes(searchTerm.toLowerCase());
    const matchFilter = filter === "All" ? true : chat.status === filter;
    return matchSearch && matchFilter;
  });

  const toggleStatus = (id: string) => {
    const history: MasterChatHistory = JSON.parse(
      localStorage.getItem("masterChatHistory") || "{}"
    );

    if (history[id]) {
      const currentStatus = history[id].status;
      const newStatus =
        currentStatus === "Active"
          ? "Closed"
          : currentStatus === "Closed"
          ? "Active"
          : "Active";
      history[id].status = newStatus;

      localStorage.setItem("masterChatHistory", JSON.stringify(history));
      loadChatsFromStorage();
      showNotification(`Ticket for ${id} marked as ${newStatus}`);
    }
  };

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const handleReply = () => {
    if (!replyInput.trim() || !selectedChat) return;
    const history: MasterChatHistory = JSON.parse(
      localStorage.getItem("masterChatHistory") || "{}"
    );
    const customerName = selectedChat.id;

    if (history[customerName]) {
      const supportMsg: Message = {
        sender: "support",
        text: replyInput,
        time: new Date().toLocaleTimeString(),
      };
      history[customerName].messages.push(supportMsg);
      history[customerName].status = "Active";
      localStorage.setItem("masterChatHistory", JSON.stringify(history));
      setReplyInput("");
      loadChatsFromStorage();
      showNotification(`Reply sent to ${customerName}`);
    }
  };

  if (loading) {
    return (
      <div
        className="min-h-screen w-full flex flex-col items-center justify-center p-4 
                      relative overflow-hidden text-white animated-smoky-background"
      >
        <FiLoader className="text-4xl animate-spin text-blue-400" />
        <span className="text-xl mt-4 font-semibold text-gray-300">
          Checking authentication...
        </span>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen w-full flex flex-col items-center justify-center p-4 md:p-8 
                   relative overflow-hidden text-white animated-smoky-background"
    >
      {notification && (
        <div
          className="absolute top-5 right-5 z-50 rounded-xl border border-blue-500/30 
                       bg-blue-600/20 backdrop-blur-md text-white 
                       px-4 py-2 shadow-lg text-sm font-medium"
        >
          {notification}
        </div>
      )}

      <div
        className="w-full max-w-7xl rounded-3xl border border-white/10 
                     bg-white/5 backdrop-blur-xl shadow-2xl z-10
                     flex flex-row overflow-hidden min-h-[85vh] max-h-[85vh]"
      >
        <div className="w-full md:w-[480px] flex-shrink-0 flex flex-col border-r border-white/10">
          <div className="p-6 md:p-8 border-b border-white/10">
            <div className="w-full flex justify-between items-center mb-6">
              <h1
                className="text-3xl md:text-4xl font-bold text-transparent bg-clip-text 
                           bg-gradient-to-r from-blue-400 to-purple-400"
              >
                Support Tickets
              </h1>
              <button
                onClick={() => {
                  localStorage.removeItem("isLoggedIn");
                  router.push("/support-login");
                }}
                className="flex items-center justify-center p-3 rounded-xl font-semibold
                           bg-red-600/50 backdrop-blur-sm border border-red-500/30 
                           hover:bg-red-600/70 transition-all duration-300"
                title="Logout"
              >
                <FiLogOut />
              </button>
            </div>

            <div className="flex flex-col md:flex-row gap-4 w-full">
              <div className="relative flex-1">
                <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 rounded-xl text-white
                             bg-white/5 border border-white/10 backdrop-blur-sm
                             focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400"
                />
              </div>
              <div className="relative">
                <FiFilter className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="w-full md:w-auto pl-12 pr-10 py-3 rounded-xl appearance-none text-white
                             bg-white/5 border border-white/10 backdrop-blur-sm
                             focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400"
                >
                  <option className="bg-gray-900">All</option>
                  <option className="bg-gray-900">Active</option>
                  <option className="bg-gray-900" value="Raised">
                    Raised
                  </option>
                  <option className="bg-gray-900">Closed</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-4">
            {filteredChats.length > 0 ? (
              filteredChats.map((chat) => (
                <div
                  key={chat.id}
                  onClick={() => setSelectedChat(chat)}
                  className={`bg-white/5 p-5 rounded-2xl shadow-lg cursor-pointer
                             border border-white/10 backdrop-blur-md
                             transition-all duration-300 hover:bg-white/10 
                             ${
                               selectedChat?.id === chat.id
                                 ? "ring-2 ring-blue-400 border-blue-400/50"
                                 : "hover:border-blue-400/30"
                             }`}
                >
                  <div className="flex justify-between items-center mb-2">
                    <h2 className="font-semibold text-lg text-white">
                      {chat.customer}
                    </h2>
                    <span
                      className={`text-xs font-medium px-3 py-1 rounded-full ${
                        chat.status === "Active"
                          ? "bg-green-500/20 text-green-300 border border-green-500/30"
                          : chat.status === "Raised"
                          ? "bg-yellow-500/20 text-yellow-300 border border-yellow-500/30"
                          : "bg-red-500/20 text-red-300 border border-red-500/30"
                      }`}
                    >
                      {chat.status}
                    </span>
                  </div>
                  <p className="text-gray-300 text-sm line-clamp-1 mb-3">
                    {chat.lastMessage}
                  </p>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleStatus(chat.id);
                    }}
                    className="text-xs font-medium text-blue-400 hover:text-blue-300 transition-colors"
                  >
                    Toggle Status
                  </button>
                </div>
              ))
            ) : (
              <p className="text-gray-400 text-center py-10">
                No chats found...
              </p>
            )}
          </div>
        </div>

        <div className="flex-1 flex flex-col">
          {!selectedChat ? (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-500 p-10">
              <FiMessageSquare size={60} />
              <p className="mt-4 text-xl font-medium">Select a chat to view</p>
              <p className="text-gray-400">
                Click on any ticket from the list to see the conversation.
              </p>
            </div>
          ) : (
            <>
              <div
                className="p-6 flex justify-between items-center border-b border-white/10 
                               flex-shrink-0"
              >
                <h2 className="text-2xl font-bold text-white">
                  {selectedChat.customer}
                </h2>
                <button
                  onClick={() => {
                    setSelectedChat(null);
                    setReplyInput("");
                  }}
                  className="text-gray-400 hover:text-white transition-colors"
                  title="Close Chat"
                >
                  <FiX size={24} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto space-y-4 p-6">
                {selectedChat.messages.map((msg, i) => (
                  <div
                    key={i}
                    className={`p-3 rounded-lg w-fit max-w-[80%] shadow-md ${
                      msg.sender === "user"
                        ? "bg-blue-600/70 text-white"
                        : msg.sender === "support"
                        ? "bg-green-600/70 text-white ml-auto"
                        : "bg-gray-700/70 text-white"
                    }`}
                  >
                    <p>{msg.text}</p>
                    <span className="text-xs text-gray-200 block mt-1 text-right">
                      {msg.time}
                    </span>
                  </div>
                ))}
              </div>

              <div className="p-6 border-t border-white/10 flex-shrink-0">
                <div className="flex gap-3">
                  <input
                    type="text"
                    placeholder="Type your reply..."
                    value={replyInput}
                    onChange={(e) => setReplyInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleReply()}
                    className="flex-1 p-3 rounded-xl text-white
                                 bg-white/5 border border-white/10 backdrop-blur-sm
                                 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400"
                  />
                  <button
                    onClick={handleReply}
                    className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl 
                                 font-semibold text-white bg-blue-600 
                                 hover:bg-blue-500 transition-all duration-300"
                    title="Send Reply"
                  >
                    <FiSend />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
