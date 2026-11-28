import Head from 'next/head';
import Layout from '../components/Layout';

export default function Home() {
  return (
    <Layout>
      <Head>
        <title>Multi-Bot AI Chat Platform</title>
        <meta name="description" content="AI-Powered multi-bot conversational platform" />
      </Head>

      <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 mb-4">
            Day 1 &amp; Day 2 Architecture Ready
          </span>
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight sm:text-5xl">
            Multi-Bot AI Chat Platform
          </h1>
          <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">
            Real-time conversational AI system supporting specialized chatbot personas,
            MongoDB conversation history, JWT authentication, and pluggable AI providers.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-3">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xl mb-4">
              🔐
            </div>
            <h3 className="text-lg font-semibold text-gray-900">User Authentication</h3>
            <p className="mt-2 text-sm text-gray-500">
              JWT-based secure authentication, bcrypt password hashing, and protected session access.
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="w-10 h-10 rounded-lg bg-green-50 text-green-600 flex items-center justify-center font-bold text-xl mb-4">
              💬
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Multi-Bot Sessions</h3>
            <p className="mt-2 text-sm text-gray-500">
              Persistent conversation storage in MongoDB with support for multi-bot personas and message history.
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="w-10 h-10 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center font-bold text-xl mb-4">
              🤖
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Pluggable AI Provider</h3>
            <p className="mt-2 text-sm text-gray-500">
              Abstracted AI provider service ready for OpenAI, Gemini, Claude, or local mock fallbacks.
            </p>
          </div>
        </div>

        <div className="mt-10 bg-slate-900 text-slate-100 rounded-xl p-6 font-mono text-sm shadow-lg">
          <div className="flex items-center justify-between pb-3 border-b border-slate-700 mb-3">
            <span className="text-xs uppercase tracking-wider text-slate-400">Backend API Status</span>
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
          </div>
          <p className="text-slate-300">Base URL: <span className="text-emerald-400">http://localhost:5000/api</span></p>
          <p className="text-slate-300">Auth Routes: <span className="text-sky-300">/api/auth/register, /api/auth/login, /api/auth/me</span></p>
          <p className="text-slate-300">Conversation Routes: <span className="text-sky-300">/api/conversations, /api/conversations/:id/messages</span></p>
        </div>
      </div>
    </Layout>
  );
}
