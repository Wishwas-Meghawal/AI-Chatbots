import Navbar from './Navbar';

export default function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-1">{children}</main>
      <footer className="bg-white border-t border-gray-200 py-4 text-center text-xs text-gray-500">
        Multi-Bot AI Chat Platform &copy; {new Date().getFullYear()} - Built with Next.js &amp; Express.js
      </footer>
    </div>
  );
}
