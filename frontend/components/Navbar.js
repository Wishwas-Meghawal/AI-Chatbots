import Link from 'next/link';

export default function Navbar() {
  return (
    <header className="bg-white border-b border-gray-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <span className="text-2xl">🤖</span>
          <Link href="/" className="font-bold text-xl text-gray-900">
            Multi-Bot AI Chat
          </Link>
        </div>
        <nav className="flex items-center space-x-4">
          <span className="text-xs px-2.5 py-1 bg-gray-100 text-gray-600 rounded-full font-medium">
            v1.0.0 (Day 1 &amp; 2)
          </span>
        </nav>
      </div>
    </header>
  );
}
