import { useRef } from "react";
import { Input } from "@/components/ui/input";

const HALF = 3;

function clean(text: string) {
  return text.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function AccessCodeInput({
  value,
  onChange,
  disabled,
  invalid,
  describedBy,
}: {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  invalid?: boolean;
  describedBy?: string;
}) {
  const firstRef = useRef<HTMLInputElement>(null);
  const secondRef = useRef<HTMLInputElement>(null);
  const first = value.slice(0, HALF);
  const second = value.slice(HALF, HALF * 2);

  const changeFirst = (text: string) => {
    const typed = clean(text);
    if (typed.length > HALF) {
      onChange(typed.slice(0, HALF) + typed.slice(HALF, HALF * 2));
      secondRef.current?.focus();
      return;
    }
    onChange(typed + second);
    if (typed.length === HALF) {
      secondRef.current?.focus();
    }
  };

  const changeSecond = (text: string) => {
    onChange(first + clean(text).slice(0, HALF));
  };

  const handleSecondKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === "Backspace" && second === "") {
      event.preventDefault();
      firstRef.current?.focus();
    }
  };

  const handlePaste = (event: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = clean(event.clipboardData.getData("text"));
    if (pasted.length <= HALF) {
      return;
    }
    event.preventDefault();
    onChange(pasted.slice(0, HALF * 2));
    secondRef.current?.focus();
  };

  const shared = {
    onPaste: handlePaste,
    disabled,
    "aria-invalid": invalid,
    "aria-describedby": describedBy,
    autoComplete: "off",
    autoCapitalize: "characters",
    spellCheck: false,
    className:
      "px-3 text-center font-medium tracking-widest uppercase shadow-none",
  } as const;

  return (
    <div className="flex items-center gap-2">
      <Input
        ref={firstRef}
        aria-label="Access code, first 3 characters"
        value={first}
        onChange={(event) => changeFirst(event.target.value)}
        {...shared}
      />
      <span aria-hidden className="text-muted-foreground">
        -
      </span>
      <Input
        ref={secondRef}
        aria-label="Access code, last 3 characters"
        value={second}
        onChange={(event) => changeSecond(event.target.value)}
        onKeyDown={handleSecondKeyDown}
        {...shared}
      />
    </div>
  );
}
