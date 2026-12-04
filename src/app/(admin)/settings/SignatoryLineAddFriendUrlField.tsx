"use client";

import { useState, useTransition } from "react";
import { setSignatoryLineAddFriendUrl } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FieldError } from "@/components/Field";

export function SignatoryLineAddFriendUrlField({
  defaultValue,
  disabled,
}: {
  defaultValue: string;
  disabled?: boolean;
}) {
  const [value, setValue] = useState(defaultValue);
  const [savedValue, setSavedValue] = useState(defaultValue);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const isDirty = value !== savedValue;

  function handleSave() {
    setError(null);
    startTransition(async () => {
      try {
        const result = await setSignatoryLineAddFriendUrl(value);
        if (result.success) {
          setSavedValue(value);
        } else {
          setError(result.error);
        }
      } catch {
        setError("Couldn't save that. Try again.");
      }
    });
  }

  return (
    <div className="flex flex-col gap-1">
      <div className="relative">
        <Input
          inputMode="url"
          aria-label="LINE Add Friend link"
          autoComplete="off"
          spellCheck={false}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "signatoryLineUrlError" : undefined}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="https://line.me/ti/p/…"
          disabled={disabled || pending}
          className="pr-16"
        />
        <Button
          type="button"
          size="xs"
          variant="outline"
          disabled={disabled || pending || !isDirty}
          onClick={handleSave}
          className="absolute top-1/2 right-1.5 -translate-y-1/2"
        >
          {pending ? "…" : "Save"}
        </Button>
      </div>
      {error && <FieldError id="signatoryLineUrlError">{error}</FieldError>}
      <p className="text-caption text-muted-foreground">
        Generate it in the LINE app (Profile → QR code at the top → Copy link).
      </p>
    </div>
  );
}
