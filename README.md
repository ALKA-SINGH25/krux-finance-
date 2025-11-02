# 💬 KRUX Finance - Tech Intern Assessment

This project implements a **Customer Support Chat System** built using **Next.js**, **TypeScript**, and **Tailwind CSS**.

It contains two main modules:

1. 🧑‍💼 **Customer Chatbox** — where customers can chat with Krux (AI finance assistant).
2. 🛠 **Support Dashboard** — where support agents can view, search, filter, and manage all customer chats.

---

## 🚀 **Features**

### 1️⃣ Customer Chat (`/customer-chat`)
- Chat interface with AI-like bot responses.
- Real-time messages appear in chat window.
- Each message is timestamped ⏰.
- Chats are automatically stored in `localStorage` 🧠.
- Seamless, clean UI with Tailwind styling.

### 2️⃣ Support Dashboard (`/support-dashboard`)
- Displays all chats saved from the customer chat.
- Includes **search**, **filter (Active / Closed)**, and **status badge** 🟢🔴.
- Each chat card shows:
  - Customer name
  - Last message
  - Current status
- **Toggle Status** button lets you mark a chat as Closed or Active instantly.
- Chat details open in a modal when clicked.

### 3️⃣ Landing Page (`/`)
- Simple home screen with two buttons:
  - “Go to Customer Chat”
  - “Go to Support Dashboard”

---

## ⚙️ **Tech Stack**

| Category | Tools / Libraries |
|-----------|------------------|
| Framework | Next.js (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| State Management | React Hooks (`useState`, `useEffect`) |
| Storage | Browser LocalStorage |
| API | OpenAI API (for chat replies) |

---

## 📂 **Project Structure**

