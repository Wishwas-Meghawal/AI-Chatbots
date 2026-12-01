import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function CodeBlock({ language, value }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked in non-secure contexts
    }
  };

  return (
    <div className="my-3 overflow-hidden rounded-lg border border-border bg-bg text-fg">
      <div className="flex items-center justify-between border-b border-border bg-surface-2 px-3.5 py-1.5 text-xs">
        <span className="font-mono uppercase tracking-wider text-fg-muted">
          {language || "code"}
        </span>
        <Button
          variant="text"
          size="sm"
          onClick={handleCopy}
          leftIcon={copied ? <Check className="text-success" /> : <Copy />}
          aria-label={copied ? "Code copied" : "Copy code to clipboard"}
          className="h-7 px-2 text-xs"
        >
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>
      <pre className="overflow-x-auto p-3.5 text-xs sm:text-sm font-mono leading-relaxed">
        <code>{value}</code>
      </pre>
    </div>
  );
}

export default CodeBlock;
