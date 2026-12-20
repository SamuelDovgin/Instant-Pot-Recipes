import { RotateCcw } from "lucide-react";

export function ResetButton({ onClick }: { onClick: () => void }) {
  return <button type="button" className="button secondary" onClick={onClick}>
    <RotateCcw size={16} aria-hidden="true" /> Reset to defaults
  </button>;
}
