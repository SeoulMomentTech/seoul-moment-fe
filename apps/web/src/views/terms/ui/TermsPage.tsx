import { cn } from "@shared/lib/style";
import { TermsOfServiceContent } from "@shared/ui/terms-of-service-content";

export function TermsPage() {
  return (
    <div
      className={cn(
        "max-w-205 pb-25 pt-15 mx-auto w-full px-10",
        "max-sm:pb-12.5 max-sm:px-5 max-sm:pt-10",
      )}
    >
      <TermsOfServiceContent />
    </div>
  );
}
