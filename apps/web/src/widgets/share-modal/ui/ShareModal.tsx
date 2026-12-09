import { LinkIcon } from "lucide-react";

import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { useCopyToClipboard, useModal } from "@shared/lib/hooks";

import { Dialog, DialogContent, DialogTitle } from "@seoul-moment/ui";

interface ShareModalProps {
  open?: boolean;
  onOpenChange(open: boolean): void;
}

export default function ShareModal({ open, onOpenChange }: ShareModalProps) {
  const { copy } = useCopyToClipboard();
  const { modalType } = useModal();
  const t = useTranslations();
  const isOpen = open && modalType === "share";

  const handleCopyLink = async () => {
    const link = location.href;
    await copy(link);
    toast.success("URL Copied");
  };

  return (
    <Dialog onOpenChange={onOpenChange} open={isOpen}>
      <DialogTitle />
      <DialogContent className="h-77 w-81.25 px-10 pb-10 pt-8">
        <div className="flex flex-col gap-8">
          <h2 className="text-title-4 text-center">{t("share")}</h2>
          <div className="flex gap-x-4 gap-y-6">
            <button
              className="flex cursor-pointer flex-col gap-2"
              onClick={handleCopyLink}
              type="button"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-full border border-black/10">
                <LinkIcon height={24} width={24} />
              </div>
              <span>{t("copy_link")}</span>
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
