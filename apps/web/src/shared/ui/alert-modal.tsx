import type { PropsWithChildren } from "react";

import { Button, Dialog, DialogContent, DialogTitle } from "@seoul-moment/ui";

interface AlertModalProps extends PropsWithChildren {
  open?: boolean;
  onOpenChange(open: boolean): void;
  onClickOK(): void;
}

export function AlertModal({
  children,
  open,
  onOpenChange,
  onClickOK,
}: AlertModalProps) {
  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <DialogTitle />
      <DialogContent className="w-75 px-8 pb-8 pt-10" showCloseButton={false}>
        <div className="flex flex-col gap-8">
          {children}
          <Button className="px-5 py-4 font-semibold" onClick={onClickOK}>
            OK
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
