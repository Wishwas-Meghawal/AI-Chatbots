import { Modal } from "./Modal";
import { Button } from "@/components/ui/Button";

/**
 * Confirmation dialog built on Modal for destructive or irreversible actions.
 * @param {{ open: boolean, onOpenChange: (open: boolean) => void, title: string, description: string, confirmLabel?: string, cancelLabel?: string, loading?: boolean, onConfirm: () => void }} props
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  loading = false,
  onConfirm,
}) {
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      size="sm"
      footer={
        <>
          <Button
            variant="secondary"
            size="sm"
            disabled={loading}
            onClick={() => onOpenChange(false)}
          >
            {cancelLabel}
          </Button>
          <Button
            variant="danger"
            size="sm"
            loading={loading}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </>
      }
    />
  );
}

export default ConfirmDialog;
