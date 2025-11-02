"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { FiMail, FiLock, FiLogIn, FiAlertCircle } from "react-icons/fi";

export default function SupportLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const isLoggedIn = localStorage.getItem("isLoggedIn");
    if (isLoggedIn) {
      router.push("/support-dashboard");
    }
  }, [router]);

  const VALID_EMAIL = "support@kruxfinance.com";
  const VALID_PASSWORD = "krux123";

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (email === VALID_EMAIL && password === VALID_PASSWORD) {
      localStorage.setItem("isLoggedIn", "true");
      router.push("/support-dashboard");
    } else {
      setError("Invalid credentials ❌");
    }
  };

  return (
    <div
      className="min-h-screen w-full flex flex-col items-center justify-center p-4 
                   relative overflow-hidden text-white animated-smoky-background"
    >
      <div
        className="w-full max-w-md rounded-3xl border border-white/10 
                     bg-white/5 backdrop-blur-xl shadow-2xl z-10
                     p-8 md:p-12 text-center"
      >
        <h1
          className="text-4xl md:text-5xl font-bold mb-8 text-transparent bg-clip-text 
                       bg-gradient-to-r from-blue-400 to-purple-400"
        >
          🔐 Support Login
        </h1>

        <form onSubmit={handleLogin} className="w-full">
          <div className="relative mb-4">
            <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full pl-12 pr-4 py-3 rounded-xl text-white
                         bg-white/5 border border-white/10 backdrop-blur-sm
                         focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400"
            />
          </div>

          <div className="relative mb-6">
            <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full pl-12 pr-4 py-3 rounded-xl text-white
                         bg-white/5 border border-white/10 backdrop-blur-sm
                         focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400"
            />
          </div>

          {error && (
            <div
              className="flex items-center justify-center gap-2 text-red-400 
                           text-sm mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg"
            >
              <FiAlertCircle />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2.5 px-6 py-3 
                       text-lg font-semibold text-white bg-blue-600 rounded-xl
                       transition-all duration-300 ease-in-out
                       hover:bg-blue-500 hover:shadow-lg hover:scale-105
                       focus:outline-none focus:ring-4 focus:ring-blue-800/50"
          >
            <FiLogIn />
            Login
          </button>
        </form>
      </div>

      <div
        className="z-10 mt-8 max-w-sm w-full p-4 text-center rounded-2xl 
                     bg-gray-900/30 backdrop-blur-sm border border-white/10"
      >
        <p className="text-gray-400 text-sm">
          Demo credentials:
          <br />
          <span className="text-gray-300 font-mono">
            support@kruxfinance.com
          </span>
          <br />
          <span className="text-gray-300 font-mono">krux123</span>
        </p>
      </div>
    </div>
  );
}
