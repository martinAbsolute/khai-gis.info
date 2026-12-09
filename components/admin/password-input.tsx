"use client";

import { useState } from "react";
import { CheckIcon, CopyIcon, EyeIcon, EyeOffIcon, WandSparklesIcon } from "lucide-react";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";

const alphabet = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** A readable random password: no 0/O, 1/l/I. */
export function generatePassword(length = 16) {
  const bytes = crypto.getRandomValues(new Uint32Array(length));
  return Array.from(bytes, (n) => alphabet[n % alphabet.length]).join("");
}

/** Password field with show/hide, and optionally generate and copy, for setting someone's password. */
export function PasswordInput({
  id,
  value,
  onChange,
  autoComplete = "new-password",
  generator = false,
  invalid,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete?: string;
  generator?: boolean;
  invalid?: boolean;
}) {
  const [visible, setVisible] = useState(generator);
  const [copied, setCopied] = useState(false);

  return (
    <InputGroup className="h-10">
      <InputGroupInput
        id={id}
        type={visible ? "text" : "password"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        autoCapitalize="none"
        spellCheck={false}
        aria-invalid={invalid || undefined}
        className="font-mono"
        required
      />
      <InputGroupAddon align="inline-end">
        {generator ? (
          <>
            <InputGroupButton
              size="icon-sm"
              aria-label="Згенерувати пароль"
              title="Згенерувати"
              onClick={() => {
                onChange(generatePassword());
                setVisible(true);
              }}
            >
              <WandSparklesIcon />
            </InputGroupButton>
            <InputGroupButton
              size="icon-sm"
              aria-label="Скопіювати пароль"
              title="Скопіювати"
              disabled={!value}
              onClick={async () => {
                await navigator.clipboard.writeText(value);
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              }}
            >
              {copied ? <CheckIcon /> : <CopyIcon />}
            </InputGroupButton>
          </>
        ) : null}
        <InputGroupButton
          size="icon-sm"
          aria-label={visible ? "Сховати пароль" : "Показати пароль"}
          onClick={() => setVisible((v) => !v)}
        >
          {visible ? <EyeOffIcon /> : <EyeIcon />}
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  );
}
