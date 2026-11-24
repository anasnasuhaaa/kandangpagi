"use client";

import { Eye, EyeOff } from "lucide-react";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from "@/components/ui/combobox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export type FieldErrors = Partial<Record<string, string[]>>;

type InputFieldProps = Omit<React.ComponentProps<typeof Input>, "id" | "name"> & {
  name: string;
  label: string;
  error?: string[];
};

export function TextField({
  name, label, error, action, ...input
}: InputFieldProps & { action?: React.ReactNode }) {
  const id = useId();
  const errorId = `${id}-error`;
  const control = <Input id={id} name={name} aria-invalid={Boolean(error) || undefined} aria-describedby={error ? errorId : undefined} className="min-h-11 min-w-0 text-base sm:min-h-10 sm:text-sm" {...input} />;
  return (
    <Field data-invalid={Boolean(error) || undefined}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {action ? <div className="relative">{control}{action}</div> : control}
      {error && <FieldError id={errorId}>{error[0]}</FieldError>}
    </Field>
  );
}

export function PasswordField(props: Pick<InputFieldProps, "name" | "label" | "error" | "autoComplete">) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return (
    <TextField
      {...props}
      type={visible ? "text" : "password"}
      className="min-h-11 pr-12 text-base sm:min-h-10 sm:text-sm"
      action={
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="absolute inset-y-0 right-0.5 my-auto size-10 sm:size-8"
          aria-label={visible ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
          onClick={() => setVisible((value) => !value)}
        >
          <Icon aria-hidden="true" />
        </Button>
      }
    />
  );
}

export function FormError({ message }: { message: string }) {
  return message && <p role="alert" tabIndex={-1} className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{message}</p>;
}

export function ChoiceField({
  name, label, choices, value, error, onValueChange, searchable = choices.length >= 9,
}: {
  name: string;
  label: string;
  choices: readonly { value: string; label: string }[];
  value?: string;
  onValueChange?: (value: string | null) => void;
  error?: string[];
  searchable?: boolean;
}) {
  const id = useId();
  const selected = choices.find((choice) => choice.value === value);
  return (
    <Field data-invalid={Boolean(error) || undefined}>
      <FieldLabel id={id}>{label}</FieldLabel>
      {searchable ? <Combobox items={choices} name={name} defaultValue={selected ?? null} locale="id-ID"
        itemToStringLabel={(choice) => choice.label} itemToStringValue={(choice) => choice.value}
        isItemEqualToValue={(left, right) => left.value === right.value} openOnInputClick
        onValueChange={(choice) => onValueChange?.(choice?.value ?? null)}>
        <ComboboxInput id={`${id}-input`} aria-labelledby={id} aria-invalid={Boolean(error) || undefined}
          aria-describedby={error ? `${id}-error` : undefined} autoComplete="off" placeholder="Cari pilihan" className="min-h-11 sm:min-h-10" />
        <ComboboxContent className="max-w-[calc(100vw-1rem)]">
          <ComboboxEmpty>Pilihan tidak ditemukan.</ComboboxEmpty>
          <ComboboxList>{(item: typeof choices[number]) => <ComboboxItem key={item.value} value={item} className="min-h-10 whitespace-normal wrap-anywhere">{item.label}</ComboboxItem>}</ComboboxList>
        </ComboboxContent>
      </Combobox> : <Select name={name} items={choices} defaultValue={value} onValueChange={onValueChange}>
        <SelectTrigger aria-labelledby={id} aria-invalid={Boolean(error) || undefined} aria-describedby={error ? `${id}-error` : undefined} className="min-h-11 w-full min-w-0 sm:min-h-10">
          <SelectValue placeholder={choices.find((choice) => choice.value === "")?.label ?? "Pilih salah satu"} />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false}>
          {choices.map((choice) => <SelectItem key={choice.value} value={choice.value}>{choice.label}</SelectItem>)}
        </SelectContent>
      </Select>}
      {error && <FieldError id={`${id}-error`}>{error[0]}</FieldError>}
    </Field>
  );
}
