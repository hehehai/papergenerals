import { type ReactElement, type ReactNode, Suspense, useState } from "react";
import { useIntlayer } from "react-intlayer";
import { WidgetBoundary } from "@/components/shared/widget-boundary";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

/** Base UI mounts the portal on the first click. Until then none of its
 * lazy children load. Keep focus, Escape and the close button available
 * even while the form is loading or if its chunk fails. */
export function ActionDialog({
  trigger,
  children,
}: {
  trigger: ReactElement;
  children: (close: () => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog onOpenChange={setOpen} open={open}>
      <DialogTrigger render={trigger} />
      <DialogContent className="sm:max-w-md">
        <WidgetBoundary
          fallback={<Failed />}
          name="action dialog"
          reload={false}
        >
          <Suspense fallback={<Loading />}>
            {children(() => setOpen(false))}
          </Suspense>
        </WidgetBoundary>
      </DialogContent>
    </Dialog>
  );
}

function Loading() {
  return (
    <DialogTitle aria-live="polite">
      {useIntlayer("ui-common").loading}
    </DialogTitle>
  );
}

function Failed() {
  return (
    <DialogTitle role="alert">
      {useIntlayer("app-errors").loadFailed}
    </DialogTitle>
  );
}
