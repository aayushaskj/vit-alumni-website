'use client';

import { useRef, useState } from 'react';
import { useAuth } from '@clerk/nextjs';
import { Camera, Loader2, Trash2, X } from 'lucide-react';

interface Props {
  initialUrl?: string | null;
  fallbackInitials: string;
  /** Called with the new public URL (or null on delete) so the parent can update its state. */
  onChange?: (newUrl: string | null) => void;
  size?: number; // in px, defaults 96
  /** Show a small "X / change" hover overlay. Defaults true. */
  showRemove?: boolean;
}

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];

export default function AvatarUploader({
  initialUrl,
  fallbackInitials,
  onChange,
  size = 96,
  showRemove = true,
}: Props) {
  const { getToken } = useAuth();
  const inputRef = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState<string | null>(initialUrl || null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File) {
    setError(null);
    if (!ALLOWED.includes(file.type)) {
      setError('Use PNG, JPEG, WebP or GIF.');
      return;
    }
    if (file.size > MAX_BYTES) {
      setError('Image must be under 5MB.');
      return;
    }

    setBusy(true);
    try {
      const token = await getToken();
      const form = new FormData();
      form.append('file', file);
      const res = await fetch('/api/profile/avatar', {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: form,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `Upload failed (${res.status})`);
      setUrl(data.profileImageUrl);
      onChange?.(data.profileImageUrl);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upload failed');
    } finally {
      setBusy(false);
    }
  }

  async function handleRemove(e: React.MouseEvent) {
    e.stopPropagation();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const token = await getToken();
      const res = await fetch('/api/profile/avatar', {
        method: 'DELETE',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `Delete failed (${res.status})`);
      }
      setUrl(null);
      onChange?.(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Delete failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="inline-block">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={busy}
        className="relative group rounded-full overflow-hidden disabled:opacity-70 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A2A5E]"
        style={{ width: size, height: size }}
        aria-label="Change profile photo"
      >
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt="Profile" className="w-full h-full object-cover" />
        ) : (
          <div
            className="w-full h-full flex items-center justify-center text-white font-bold"
            style={{
              backgroundColor: '#0A2A5E',
              fontSize: Math.round(size * 0.32),
            }}
          >
            {fallbackInitials}
          </div>
        )}

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          {busy ? (
            <Loader2 className="w-5 h-5 text-white animate-spin" />
          ) : (
            <div className="text-center">
              <Camera className="w-5 h-5 text-white mx-auto" />
              <span className="block text-[10px] text-white font-semibold mt-0.5 uppercase tracking-wider">
                {url ? 'Change' : 'Upload'}
              </span>
            </div>
          )}
        </div>

        {/* Remove pill (only if image present + caller wants it) */}
        {url && showRemove && !busy && (
          <span
            onClick={handleRemove as unknown as React.MouseEventHandler<HTMLSpanElement>}
            className="absolute top-0 right-0 w-6 h-6 rounded-full bg-white text-neutral-700 hover:text-red-600 shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
            title="Remove photo"
          >
            <X className="w-3.5 h-3.5" />
          </span>
        )}
      </button>

      <input
        ref={inputRef}
        type="file"
        accept={ALLOWED.join(',')}
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void handleFile(f);
          e.target.value = '';
        }}
      />

      {error && (
        <p className="text-xs text-red-600 mt-2 max-w-[180px]">
          {error}
        </p>
      )}
    </div>
  );
}
