import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, Send, X } from 'lucide-react';
import { encodeWishToHash } from '../data/valleyData';
import { useValleyStore } from '../store/useValleyStore';
import { audioEngine } from '../audio/AudioEngine';

export function LetterAndWishModals() {
  const activeKeepsake = useValleyStore((s) => s.activeKeepsake);
  const closeKeepsake = useValleyStore((s) => s.closeKeepsake);
  const activeWish = useValleyStore((s) => s.activeWish);
  const closeWish = useValleyStore((s) => s.closeWish);

  const composerOpen = useValleyStore((s) => s.composerOpen);
  const setComposerOpen = useValleyStore((s) => s.setComposerOpen);
  const addWish = useValleyStore((s) => s.addWish);
  const flyToLandmark = useValleyStore((s) => s.flyToLandmark);

  const [sender, setSender] = useState('');
  const [recipient, setRecipient] = useState('');
  const [message, setMessage] = useState('');
  const [shareLink, setShareLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleRelease = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    audioEngine.playChime(6);
    const created = addWish(sender, recipient, message);
    const hash = encodeWishToHash({
      sender: created.sender,
      recipient: created.recipient,
      message: created.message
    });
    setShareLink(`${window.location.origin}${window.location.pathname}${hash}`);
    setSender('');
    setRecipient('');
    setMessage('');
    flyToLandmark('observatory');
  };

  return (
    <>
      {/* Keepsake Letter Reader */}
      <AnimatePresence>
        {activeKeepsake && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeKeepsake}
            className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#030712]/45 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="liquid-glass rounded-3xl max-w-md w-full p-7"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.22em] text-[#ffd98a]/85">
                    {activeKeepsake.location} · {activeKeepsake.dateLabel}
                  </p>
                  <h2 className="font-serif text-3xl text-white mt-1.5 leading-snug">
                    {activeKeepsake.title}
                  </h2>
                </div>
                <button
                  onClick={closeKeepsake}
                  className="p-1.5 rounded-full text-[#bdd3ee]/80 hover:text-white hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="mt-4 text-[15px] leading-relaxed text-[#e3eefb]/90 font-light">
                {activeKeepsake.body}
              </p>
              <p className="mt-5 text-xs text-[#b5cce8]/75 italic">— {activeKeepsake.author}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Wish Lantern Reader */}
      <AnimatePresence>
        {activeWish && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeWish}
            className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#030712]/45 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="liquid-glass rounded-3xl max-w-md w-full p-7"
            >
              <div className="flex items-start justify-between">
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#ffd98a]/90">
                  For {activeWish.recipient}
                </p>
                <button
                  onClick={closeWish}
                  className="p-1.5 rounded-full text-[#bdd3ee]/80 hover:text-white hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="font-serif text-2xl text-white mt-3 leading-relaxed">
                “{activeWish.message}”
              </p>
              <p className="mt-5 text-xs text-[#b7cde8]/80">— {activeWish.sender}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Wish Lantern Composer */}
      <AnimatePresence>
        {composerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setComposerOpen(false)}
            className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#030712]/50 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="liquid-glass rounded-3xl max-w-md w-full p-7"
            >
              <div className="flex items-center justify-between mb-1">
                <h2 className="font-serif text-3xl text-white">Release a Sky Lantern</h2>
                <button
                  onClick={() => setComposerOpen(false)}
                  className="p-1.5 rounded-full text-[#bdd3ee]/80 hover:text-white hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-[#c2d7f0]/80 mb-5">
                Your lantern rises from Starlight Ridge and gives you a private link to send this Christmas wish to anyone.
              </p>

              <form onSubmit={handleRelease} className="space-y-3.5 text-sm">
                <div className="grid grid-cols-2 gap-3">
                  <input
                    value={sender}
                    onChange={(e) => setSender(e.target.value)}
                    placeholder="From (your name)"
                    className="w-full rounded-2xl bg-white/10 border border-white/15 px-3.5 py-2.5 text-white placeholder:text-white/45 focus:outline-none focus:border-[#ffd684]/60"
                  />
                  <input
                    value={recipient}
                    onChange={(e) => setRecipient(e.target.value)}
                    placeholder="For (friend / family)"
                    className="w-full rounded-2xl bg-white/10 border border-white/15 px-3.5 py-2.5 text-white placeholder:text-white/45 focus:outline-none focus:border-[#ffd684]/60"
                  />
                </div>
                <textarea
                  rows={3}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your Christmas wish..."
                  className="w-full rounded-2xl bg-white/10 border border-white/15 px-3.5 py-2.5 text-white placeholder:text-white/45 focus:outline-none focus:border-[#ffd684]/60 resize-none"
                />
                <button
                  type="submit"
                  className="w-full liquid-warm rounded-full py-3 text-sm font-medium text-[#fff9ec] flex items-center justify-center gap-2 hover:scale-[1.01] transition-transform cursor-pointer"
                >
                  <Send className="w-4 h-4 text-[#ffd985]" />
                  <span>Release into the Valley Sky</span>
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Shareable Wish Link Toast */}
      <AnimatePresence>
        {shareLink && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 18 }}
            className="fixed bottom-20 left-1/2 -translate-x-1/2 z-40 liquid-glass rounded-full px-4 py-2 flex items-center gap-3 text-xs"
          >
            <span className="text-[#e2eefb]">Share this Christmas wish link</span>
            <button
              onClick={() => {
                navigator.clipboard?.writeText(shareLink);
                setCopied(true);
                window.setTimeout(() => setCopied(false), 2000);
              }}
              className="px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 text-[#ffe4a8] flex items-center gap-1 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Link'}</span>
            </button>
            <button
              onClick={() => setShareLink(null)}
              className="text-white/60 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
