"use client";

import { useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { z } from "zod";
import type { ActionResult } from "@/server/auth/actions";
import { focusFormError } from "./form-focus";
import type { FieldErrors } from "./form-fields";

export function useValidatedForm<T, Result>(
  schema: z.ZodType<T>,
  action: (input: T, raw: Record<string, FormDataEntryValue>) => Promise<ActionResult<Result>>,
  onSuccess: (value: Result) => void,
) {
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  const busy = useRef(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    const form = event.currentTarget;
    const raw = Object.fromEntries(new FormData(form));
    const result = schema.safeParse(raw);
    setMessage("");
    if (!result.success) {
      const issues = z.flattenError(result.error);
      setErrors(issues.fieldErrors);
      setMessage(issues.formErrors[0] ?? "");
      focusFormError(form);
      return;
    }
    setErrors({});
    busy.current = true;
    setPending(true);
    try {
      const response = await action(result.data, raw);
      if (response.ok) onSuccess(response.value);
      else { setMessage(response.message); focusFormError(form); }
    } catch {
      const feedback = "Tidak dapat terhubung. Coba lagi.";
      toast.error(feedback);
      setMessage(feedback);
      focusFormError(form);
    } finally {
      busy.current = false;
      setPending(false);
    }
  }

  return { errors, message, pending, submit };
}
