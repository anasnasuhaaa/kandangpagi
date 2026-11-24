"use client";

import { FileText, History, Pencil, Plus } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useIsMobile } from "@/hooks/use-mobile";
import { useRecordingIntent } from "./recording-intent";
import { useRowAction } from "./row-actions";
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

type FormContext = { register: (form: HTMLFormElement | null) => void; cancel: () => void };
const FormControls = createContext<FormContext | null>(null);

function formValues(form: HTMLFormElement) {
  return JSON.stringify([...new FormData(form)].flatMap(([name, input]) => name === "requestKey" ? []
    : typeof input === "string" ? [[name, input]]
      : input.name ? [[name, input.name, input.size, input.lastModified]] : []));
}

export function DialogForm({ children, onSubmit, action, pending = false }: {
  children: ReactNode; onSubmit: (event: FormEvent<HTMLFormElement>) => void; action: ReactNode; pending?: boolean;
}) {
  const controls = useContext(FormControls);
  return <form ref={controls?.register} data-dialog-form noValidate onSubmit={onSubmit} aria-busy={pending || undefined}
    className="flex min-h-0 min-w-0 flex-col max-md:grow">
    <div className="min-h-0 space-y-4 overflow-y-auto overscroll-contain px-4 py-2 sm:px-5">{children}</div>
    <div className="mt-auto flex shrink-0 flex-wrap justify-end gap-2 border-t bg-popover px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-5">
      <Button type="button" variant="outline" className="min-h-11 sm:min-h-10" disabled={pending} onClick={controls?.cancel}>Batal</Button>
      {action}
    </div>
  </form>;
}

const icons = { create: Plus, edit: Pencil, history: History, receipt: FileText };

export function FormDialog({
  open, onOpenChange, title, description, children, triggerVariant, pending = false, intentIcon,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  children: ReactNode;
  triggerVariant?: React.ComponentProps<typeof Button>["variant"];
  pending?: boolean;
  intentIcon?: keyof typeof icons;
}) {
  const isMobile = useIsMobile();
  const rowAction = useRowAction();
  const intent = useRecordingIntent();
  const button = useRef<HTMLButtonElement>(null);
  const baseline = useRef<{ form: HTMLFormElement; values: string } | null>(null);
  const [discard, setDiscard] = useState(false);
  const [focusTarget, setFocusTarget] = useState<HTMLElement>();
  const register = useCallback((form: HTMLFormElement | null) => {
    baseline.current = form ? { form, values: formValues(form) } : null;
  }, []);
  const Icon = intentIcon ? icons[intentIcon] : undefined;

  function closeRequested() {
    if (pending) return false;
    const initial = baseline.current;
    if (initial && initial.values !== formValues(initial.form)) {
      if (document.activeElement instanceof HTMLElement) setFocusTarget(document.activeElement);
      setDiscard(true);
      return false;
    }
    onOpenChange(false);
    return true;
  }

  useEffect(() => {
    if (!open) return;
    function unload(event: BeforeUnloadEvent) {
      const initial = baseline.current;
      if (!initial || initial.values === formValues(initial.form)) return;
      event.preventDefault();
      event.returnValue = "";
    }
    window.addEventListener("beforeunload", unload);
    return () => window.removeEventListener("beforeunload", unload);
  }, [open]);

  useEffect(() => {
    if (!intent) return;
    const frame = requestAnimationFrame(() => {
      const url = new URL(window.location.href);
      if (url.searchParams.get("catat") !== intent || !button.current) return;
      url.searchParams.delete("catat");
      window.history.replaceState(null, "", url);
      button.current.focus();
      button.current.click();
    });
    return () => cancelAnimationFrame(frame);
  }, [intent]);

  const trigger = <Button ref={button} variant={triggerVariant} className="min-h-11 max-w-full whitespace-normal sm:min-h-10" />;
  const triggerContent = <>{Icon && <Icon aria-hidden="true" />}{title}</>;
  const body = <FormControls.Provider value={{ register, cancel: closeRequested }}>
    <div className="flex min-h-0 flex-col overflow-y-auto max-md:grow overscroll-contain has-[>form[data-dialog-form]]:overflow-hidden
      [&>:not(form[data-dialog-form])]:px-4 [&>:not(form[data-dialog-form])]:pb-4 sm:[&>:not(form[data-dialog-form])]:px-5">{children}</div>
  </FormControls.Provider>;

  return <>
    {isMobile ? <Sheet open={open} onOpenChange={(next, details) => {
      if (next) onOpenChange(true);
      else if (!closeRequested()) details.cancel();
    }}>
      {!rowAction && <SheetTrigger render={trigger}>{triggerContent}</SheetTrigger>}
      <SheetContent side="bottom" finalFocus={rowAction?.trigger} showCloseButton={!pending}
        className="max-h-dvh gap-0 overflow-hidden data-[side=bottom]:h-dvh">
        <SheetHeader className="shrink-0 pr-16"><SheetTitle>{title}</SheetTitle><SheetDescription>{description}</SheetDescription></SheetHeader>
        {body}
      </SheetContent>
    </Sheet> : <Dialog open={open} onOpenChange={(next, details) => {
      if (next) onOpenChange(true);
      else if (!closeRequested()) details.cancel();
    }}>
      {!rowAction && <DialogTrigger render={trigger}>{triggerContent}</DialogTrigger>}
      <DialogContent finalFocus={rowAction?.trigger} showCloseButton={!pending}
        className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden p-0 sm:max-w-xl">
        <DialogHeader className="shrink-0 px-5 pt-4 pb-2 pr-14"><DialogTitle>{title}</DialogTitle><DialogDescription>{description}</DialogDescription></DialogHeader>
        {body}
      </DialogContent>
    </Dialog>}
    <AlertDialog open={discard} onOpenChange={setDiscard}>
      <AlertDialogContent finalFocus={() => open ? focusTarget ?? false : false}>
        <AlertDialogHeader>
          <AlertDialogTitle>Buang perubahan?</AlertDialogTitle>
          <AlertDialogDescription>Isian yang belum disimpan akan hilang.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Lanjut mengisi</AlertDialogCancel>
          <Button type="button" variant="destructive" onClick={() => { setDiscard(false); onOpenChange(false); }}>Buang perubahan</Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </>;
}
