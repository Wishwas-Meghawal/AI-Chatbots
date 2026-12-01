# Multi-Bot AI Chat Platform

A full-stack domain-guarded AI assistant platform built with **React 18 (Vite)**, **Tailwind CSS (CSS design tokens + Radix UI primitives)**, **TanStack Query**, **Framer Motion**, **Node.js**, **Express.js**, **MongoDB/Mongoose**, and **Socket.io**.

## Architecture & Project Structure

```text
/AI-Chatbots
├── client/                  # React 18 (Vite) + Tailwind CSS SPA
│   ├── e2e/                 # Playwright end-to-end specs
│   └── src/
│       ├── styles/          # tokens.css, fonts.css (self-hosted), globals.css
│       ├── lib/             # cn.js, constants.js, format.js
│       ├── components/
│       │   ├── ui/          # Primitives (Button, IconButton, TextField, Textarea, Select, Switch, Modal, Drawer, Menu, Toast, DataTable, StatCard...)
│       │   ├── chat/        # BotCard, CardGrid, MessageBubble, MessageList, ChatComposer, TypingIndicator, OffTopicNotice, RatingControl, CodeBlock
│       │   └── layout/      # AppShell, Navbar, Sidebar, PageHeader, EmptyState, ErrorBoundary, ThemeToggle, UserMenu
│       ├── pages/           # Home, Login, Signup, Chat, BotDetail, Settings, AdminAnalytics, NotFound
│       ├── routes/          # ProtectedRoute
│       ├── context/         # AuthContext, ThemeContext, ChatContext
│       ├── hooks/           # useAuth, useTheme, useSocket, useConversations, useSendMessage, useMediaQuery
│       ├── services/        # http.js, authApi.js, chatApi.js, socket.js
│       └── tests/           # Vitest setup + jest-axe accessibility tests
│
├── backend/                 # Node.js + Express.js + Socket.io API
│   ├── routes/              # auth, bots, conversations, messages, admin, ai
│   ├── models/              # User, Bot, Conversation, Message
│   ├── controllers/         # Business logic + analytics aggregation
│   ├── middleware/          # JWT auth, requireAdmin, Zod validation, errorHandler
│   ├── services/            # aiProvider.js, guard.service.js, chat.service.js
│   ├── sockets/             # chat.socket.js (streaming + rate limits + chat:stop)
│   └── test/                # Automated suites & 49-case Topic Guard evaluator
│
└── docs/                    # 16-part Hinglish study guide & interview prep
```

## Key Features
- **Domain Specialists:** Gym & Fitness Coach, Coding Expert, Health & Wellness Advisor, and Creative Storyteller—each with distinct visual identity tokens and topic boundaries.
- **Multi-Layer Topic Guard:** Fast classifier gate + emergency symptom detection + fail-closed safety + off-topic notice with quick starter redirects.
- **Real-Time Token Streaming:** Socket.io bi-directional streaming (`chat:typing`, `chat:token`, `chat:done`, `chat:refused`, `chat:stop`) batched cleanly via `requestAnimationFrame`.
- **Dual-Token Security:** Short-lived in-memory JWT access tokens paired with HTTP-Only `refreshToken` cookies and concurrent Axios 401 refresh queueing.
- **Accessible Dark-First UI System:** Self-hosted `Bricolage Grotesque`, `Geist`, `JetBrains Mono`, and `Noto Sans Devanagari` fonts, WCAG 2.2 AA contrast, Radix focus management, and `prefers-reduced-motion` support.

## Quick Start

```bash
# Backend
cd backend && npm install && npm run dev

# Frontend
cd client && npm install && npm run dev

# Tests
cd backend && npm test && npm run test:guard
cd client && npm test && npm run lint && npm run build
```
