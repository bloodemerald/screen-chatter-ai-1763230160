import { useEffect } from "react";

interface Shortcuts {
  onCaptureScreen?: () => void;
  onToggleGeneration?: () => void;
  onToggleSettings?: () => void;
  onClearChat?: () => void;
}

export function useKeyboardShortcuts(shortcuts: Shortcuts) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Ctrl+K - Capture screen
      if (event.ctrlKey && event.key === "k") {
        event.preventDefault();
        shortcuts.onCaptureScreen?.();
      }

      // Space - Toggle generation (only when not in input field)
      if (event.key === " " && event.target === document.body) {
        event.preventDefault();
        shortcuts.onToggleGeneration?.();
      }

      // Ctrl+/ - Toggle settings
      if (event.ctrlKey && event.key === "/") {
        event.preventDefault();
        shortcuts.onToggleSettings?.();
      }

      // Ctrl+Shift+L - Clear chat
      if (event.ctrlKey && event.shiftKey && event.key === "L") {
        event.preventDefault();
        shortcuts.onClearChat?.();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [shortcuts]);
}
