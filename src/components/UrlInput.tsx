import { ClipboardPaste, ArrowRight, Link2, Loader2, X } from 'lucide-react';
import { useState, type FormEvent, type RefObject } from 'react';
import type { PlatformDefinition } from '../types/media.ts';

interface UrlInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (overrideUrl?: string) => void;
  detectedPlatform: PlatformDefinition | null;
  isLoading: boolean;
  inputRef: RefObject<HTMLInputElement | null>;
}

export function UrlInput({
  value,
  onChange,
  onSubmit,
  detectedPlatform,
  isLoading,
  inputRef,
}: UrlInputProps) {
  const [clipboardHint, setClipboardHint] = useState<string | null>(null);

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!value.trim() || isLoading) return;
    onSubmit();
  };

  const handlePasteClick = async () => {
    setClipboardHint(null);
    if (!navigator.clipboard?.readText) {
      inputRef.current?.focus();
      setClipboardHint('Use Ctrl/Cmd + V to paste');
      return;
    }

    try {
      const text = await navigator.clipboard.readText();
      const trimmed = text.trim();
      if (!trimmed) {
        inputRef.current?.focus();
        setClipboardHint('Clipboard is empty');
        return;
      }
      onChange(trimmed);
      onSubmit(trimmed);
    } catch {
      inputRef.current?.focus();
      setClipboardHint('Allow clipboard access or press Ctrl/Cmd + V');
    }
  };

  const handleClear = () => {
    setClipboardHint(null);
    onChange('');
    inputRef.current?.focus();
  };

  return (
    <div className="w-full">
      <form
        onSubmit={handleFormSubmit}
        className="flex flex-col sm:flex-row sm:items-center gap-2 p-2 bg-[#111114] border border-[#27272A] focus-within:border-[#52525B] rounded-xl transition-colors"
      >
        <div className="flex items-center gap-2.5 flex-1 min-w-0 px-2">
          {detectedPlatform ? (
            <div
              className="flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#18181B] border border-[#27272A] shrink-0"
              aria-live="polite"
            >
              <span
                className="w-2 h-2 rounded-full bg-[#10B981] shrink-0"
                aria-hidden="true"
              />
              <span className="text-xs font-medium text-[#F5F5F7] whitespace-nowrap">
                {detectedPlatform.name}
              </span>
            </div>
          ) : (
            <Link2
              className="w-4 h-4 text-[#71717A] shrink-0"
              strokeWidth={1.5}
              aria-hidden="true"
            />
          )}

          <input
            ref={inputRef}
            type="url"
            inputMode="url"
            autoComplete="off"
            spellCheck={false}
            value={value}
            onChange={(e) => {
              if (clipboardHint) setClipboardHint(null);
              onChange(e.target.value);
            }}
            onPaste={(e) => {
              const pasted = e.clipboardData?.getData('text')?.trim();
              if (pasted && /^https?:\/\//i.test(pasted)) {
                e.preventDefault();
                setClipboardHint(null);
                onChange(pasted);
                onSubmit(pasted);
              }
            }}
            placeholder="Paste video, audio, or post link..."
            aria-label="Media URL"
            className="w-full min-h-[44px] bg-transparent font-mono text-sm text-[#F5F5F7] placeholder:text-[#71717A] focus:outline-none truncate"
          />

          {value && (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear URL"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#71717A] hover:text-[#F5F5F7] hover:bg-[#18181B] transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5F5F7]"
            >
              <X className="w-4 h-4" strokeWidth={1.5} />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0 sm:pl-1">
          {!value && (
            <button
              type="button"
              onClick={handlePasteClick}
              className="flex-1 sm:flex-initial min-h-[44px] px-3.5 rounded-lg border border-[#27272A] bg-[#18181B] hover:bg-[#222226] text-xs font-medium text-[#F5F5F7] flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5F5F7]"
            >
              <ClipboardPaste className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Paste</span>
            </button>
          )}

          <button
            type="submit"
            disabled={!value.trim() || isLoading}
            className="flex-1 sm:flex-initial min-h-[44px] px-5 rounded-lg bg-[#F5F5F7] hover:bg-[#E4E4E7] disabled:opacity-40 disabled:pointer-events-none text-[#09090B] text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5F5F7] focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090B]"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.75} />
                <span>Resolving</span>
              </>
            ) : (
              <>
                <span>Resolve</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
              </>
            )}
          </button>
        </div>
      </form>

      <div className="mt-2.5 flex items-center justify-between gap-4 px-1 text-xs text-[#71717A]">
        <span className="truncate">
          {clipboardHint ??
            'Supports video, audio tracks, photo carousels, and high-res artwork.'}
        </span>
        <span className="hidden sm:inline-block font-mono whitespace-nowrap shrink-0">
          Ctrl/Cmd + V
        </span>
      </div>
    </div>
  );
}
