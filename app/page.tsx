"use client";
import Link from "next/link";
import { FiMessageSquare, FiHeadphones } from "react-icons/fi"; // For chat and support icons

export default function Home() {
  return (
    // Main container with new smoky background animation
    <div
      className="min-h-screen w-full flex flex-col items-center justify-center p-4 
                 relative overflow-hidden text-white font-sans
                 bg-gradient-to-br from-gray-900 to-black
                 animated-smoky-background" // Custom class for smoky background
    >
      {/* Central Glassmorphism Container */}
      <div
        className="w-full max-w-4xl rounded-3xl border border-white/10 
                     bg-white/5 backdrop-blur-xl shadow-2xl z-10
                     p-8 md:p-12 lg:p-16 text-center"
      >
        {/* Top Icon */}
        <div className="mb-6">
          <div
            className="mx-auto w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 
                          rounded-full flex items-center justify-center shadow-lg"
          >
            <span className="text-4xl font-bold text-white">$</span>
          </div>
        </div>

        {/* Header */}
        <h1
          className="text-5xl md:text-6xl font-extrabold mb-2 text-transparent bg-clip-text 
                       bg-gradient-to-r from-blue-400 to-purple-400"
        >
          KRUX Finance
        </h1>
        <p className="text-xl text-gray-300 mb-10">
          Support System
          <br />
          Choose your portal below
        </p>

        {/* Two Feature Cards Container */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          {/* Customer Chat Card */}
          <div
            className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-md 
                          p-6 text-left flex flex-col justify-between
                          hover:border-blue-400/50 transition-all duration-300"
          >
            <div>
              <div className="mb-4">
                <FiMessageSquare className="text-4xl text-blue-400" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">
                Customer Chat
              </h2>
              <p className="text-gray-300 mb-6">
                Connect with our support team instantly and get your questions
                answered
              </p>
            </div>
            <Link
              href="/customer-chat"
              className="mt-auto flex items-center justify-center gap-2 px-6 py-3 
                         text-lg font-semibold text-white bg-blue-600 rounded-lg
                         transition-all duration-300 ease-in-out
                         hover:bg-blue-500 hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-blue-800/50"
            >
              Launch Chat <span className="ml-2">→</span>
            </Link>
          </div>

          {/* Support Dashboard Card */}
          <div
            className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-md 
                          p-6 text-left flex flex-col justify-between
                          hover:border-purple-400/50 transition-all duration-300"
          >
            <div>
              <div className="mb-4">
                <FiHeadphones className="text-4xl text-purple-400" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">
                Support Dashboard
              </h2>
              <p className="text-gray-300 mb-6">
                Access your support portal to manage tickets and view analytics
              </p>
            </div>
            <Link
              href="/support-dashboard"
              className="mt-auto flex items-center justify-center gap-2 px-6 py-3 
                         text-lg font-semibold text-white bg-purple-600 rounded-lg
                         transition-all duration-300 ease-in-out
                         hover:bg-purple-500 hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-purple-800/50"
            >
              Open Dashboard <span className="ml-2">→</span>
            </Link>
          </div>
        </div>

        {/* Footer Text */}
        <p className="text-md text-gray-500 mt-8">
          Secure &bull; Fast &bull; Reliable
        </p>
      </div>
    </div>
  );
}
