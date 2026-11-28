export default function TypingDots() {
  return (
    <div className="flex items-center space-x-1.5 px-3 py-2 bg-slate-900/80 border border-slate-800 rounded-2xl w-fit shadow-md">
      <span className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce [animation-delay:-0.3s]" />
      <span className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce [animation-delay:-0.15s]" />
      <span className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce" />
    </div>
  );
}
