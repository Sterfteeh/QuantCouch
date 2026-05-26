import { Trash2 } from "lucide-react";

import { Button } from "@/components/ui/Button";

export function ClearHistoryButton({ disabled, onClear }: { disabled: boolean; onClear: () => void }) {
  return (
    <Button type="button" variant="secondary" disabled={disabled} onClick={onClear}>
      <Trash2 size={16} aria-hidden="true" />
      Clear Training History
    </Button>
  );
}
