import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Flame, X } from 'lucide-react';
import { useSanctuaryStore } from '../store/useSanctuaryStore';
import { audioEngine } from '../audio/AudioEngine';

export function WishComposerModal() {
  const setComposerOpen = useSanctuaryStore((s) => s.setComposerOpen);
  const addWish = useSanctuaryStore((s) => s.addWish);

  const [toVal, setToVal] = useState('');
  const [fromVal, setFromVal] = useState('');
  const [message, setMessage] = useState('');
  const [shareUrl, setShareUrl] = useState('');
  const [copied, setCopied] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const to = toVal.trim() || 'Someone Special';
    const from = fromVal.trim() || 'With Warmth';
    const msg = message.trim() || 'May your Christmas glow with warmth, laughter, and wonder.';

    addWish({ id: `u-${Date.now()}`, to, from, message: msg, isUserCreated: true });
    audioEngine.playConstellationChord();

    const base = window.location.origin + window.location.pathname;
    const qs = new URLSearchParams({ to, from, wish: msg });
    setShareUrl(`${base}?${qs.toString()}`);
    setCopied(false);
    setToVal('');
    setFromVal('');
    setMessage('');
  };

  const handleCopy = () => {
    if (!shareUrl) return;
    navigator.clipboard?.writeText(shareUrl).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) setComposerOpen(false);
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
    >
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="liquid-glass rounded-[30px] w-full max-w-md p-6 sm:p-7"
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-200">
              Release into the Sky
            </div>
            <h2 className="serif-display text-3xl text-white mt-0.5">Light a Wish Lantern</h2>
          </div>
          <button
            type="button"
            onClick={() => setComposerOpen(false)}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-200 mb-1">To</label>
              <input
                type="text"
                value={toVal}
                onChange={(e) => setToVal(e.target.value)}
                placeholder="Someone special"
                maxLength={40}
                className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm selectable"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-200 mb-1">From</label>
              <input
                type="text"
                value={fromVal}
                onChange={(e) => setFromVal(e.target.value)}
                placeholder="Your name"
                maxLength={40}
                className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm selectable"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-200 mb-1">Your Christmas Wish</label>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write a warm wish to rise into the northern lights..."
              maxLength={220}
              className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm resize-none selectable"
            />
          </div>

          <button
            type="submit"
            className="liquid-pill liquid-gold w-full rounded-2xl py-3 text-sm font-semibold text-amber-50 flex items-center justify-center gap-2"
          >
            <Flame className="w-4 h-4" />
            <span>Release Lantern</span>
          </button>
        </form>

        {shareUrl && (
          <div className="mt-4 pt-4 border-t border-white/15">
            <div className="text-xs font-medium text-amber-200 mb-2">Share this personalized journey link:</div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={shareUrl}
                className="glass-input flex-1 rounded-xl px-3 py-2 text-xs text-slate-100 selectable"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="liquid-pill rounded-xl px-3.5 py-2 text-xs font-semibold text-white shrink-0"
              >
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
