import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Camera, Check, Copy, Download, RefreshCw, Share2, Sparkles, X } from 'lucide-react';
import { useValleyStore } from '../store/useValleyStore';
import { audioEngine } from '../audio/AudioEngine';
import { buildPersonalizedUrl, getGreetingParams } from '../utils/greetingParams';

function renderWatermarkedPostcard(toName: string, fromName: string): string | null {
  const glCanvas = document.querySelector('canvas');
  if (!glCanvas || glCanvas.width === 0 || glCanvas.height === 0) return null;

  const srcW = glCanvas.width;
  const srcH = glCanvas.height;
  // Keep crisp high-res output capped at 1920px wide so PNGs look razor-sharp without bloating
  const scale = Math.min(1, 1920 / Math.max(srcW, srcH));
  const outW = Math.max(640, Math.round(srcW * scale));
  const outH = Math.max(360, Math.round(srcH * scale));

  const out = document.createElement('canvas');
  out.width = outW;
  out.height = outH;
  const ctx = out.getContext('2d');
  if (!ctx) return null;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(glCanvas, 0, 0, outW, outH);

  // Delicate bottom cinematic gradient for readable serif typography
  const grad = ctx.createLinearGradient(0, outH * 0.66, 0, outH);
  grad.addColorStop(0, 'rgba(4, 8, 20, 0)');
  grad.addColorStop(0.55, 'rgba(4, 8, 20, 0.45)');
  grad.addColorStop(1, 'rgba(4, 8, 20, 0.86)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, outH * 0.66, outW, outH * 0.34);

  // Subtle gold inner border frame
  const inset = Math.round(Math.min(outW, outH) * 0.028);
  ctx.strokeStyle = 'rgba(255, 224, 156, 0.28)';
  ctx.lineWidth = Math.max(1, Math.round(outW / 960));
  ctx.strokeRect(inset, inset, outW - inset * 2, outH - inset * 2);

  // Typography
  const cleanTo = toName.trim();
  const cleanFrom = fromName.trim();
  const headline = cleanTo ? `Merry Christmas, ${cleanTo}` : 'Merry Christmas';
  const subline = cleanFrom
    ? `WINTERVALE · DECEMBER 2026 · FROM ${cleanFrom.toUpperCase()}`
    : 'WINTERVALE · DECEMBER 2026';

  const titleSize = Math.round(Math.max(28, Math.min(64, outW * 0.042)));
  const subSize = Math.round(Math.max(11, Math.min(18, outW * 0.0115)));

  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  ctx.shadowColor = 'rgba(2, 6, 18, 0.85)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 4;

  ctx.fillStyle = '#fff9ee';
  ctx.font = `italic 500 ${titleSize}px Georgia, "Times New Roman", serif`;
  ctx.fillText(headline, outW / 2, outH - inset - subSize * 2.4);

  ctx.shadowBlur = 10;
  ctx.fillStyle = 'rgba(255, 217, 146, 0.92)';
  ctx.font = `600 ${subSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
  ctx.fillText(subline, outW / 2, outH - inset - subSize * 0.85);

  try {
    return out.toDataURL('image/png');
  } catch {
    return null;
  }
}

export function ShareCardModal() {
  const shareOpen = useValleyStore((s) => s.shareOpen);
  const setShareOpen = useValleyStore((s) => s.setShareOpen);
  const showToast = useValleyStore((s) => s.showToast);

  const initial = useMemo(() => getGreetingParams(), []);
  const [toName, setToName] = useState(initial.to);
  const [fromName, setFromName] = useState(initial.from);
  const [snapshotUrl, setSnapshotUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const captureSnapshot = useCallback(
    (t: string, f: string) => {
      const dataUrl = renderWatermarkedPostcard(t, f);
      setSnapshotUrl(dataUrl);
    },
    []
  );

  // Capture live 3D postcard whenever modal opens or names update
  useEffect(() => {
    if (!shareOpen) return;
    const id = window.setTimeout(() => {
      captureSnapshot(toName, fromName);
    }, 60);
    return () => window.clearTimeout(id);
  }, [shareOpen, toName, fromName, captureSnapshot]);

  const personalizedLink = useMemo(
    () => buildPersonalizedUrl(toName, fromName),
    [toName, fromName]
  );

  const handleDownload = () => {
    const fresh = renderWatermarkedPostcard(toName, fromName) || snapshotUrl;
    if (!fresh) {
      showToast('Unable to capture view', 'Try again in a moment');
      return;
    }
    const a = document.createElement('a');
    const slug = toName.trim()
      ? `wintervale-${toName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`
      : 'wintervale-christmas-2026.png';
    a.href = fresh;
    a.download = slug;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    audioEngine.playChime(5);
    showToast('Postcard Saved', 'Crisp PNG downloaded to your device');
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(personalizedLink);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = personalizedLink;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    audioEngine.playChime(4);
    showToast('Greeting Link Copied', toName.trim() ? `Personalized for ${toName.trim()}` : 'Ready to share');
    window.setTimeout(() => setCopied(false), 2200);
  };

  const handleNativeShare = async () => {
    if (!navigator.share) {
      handleCopyLink();
      return;
    }
    try {
      await navigator.share({
        title: toName.trim() ? `Merry Christmas, ${toName.trim()} — Wintervale` : 'Wintervale — Christmas 2026',
        text: toName.trim()
          ? `A snowy 3D Christmas valley waiting for you, ${toName.trim()}.`
          : 'Walk through Wintervale — an interactive 3D snowy alpine valley.',
        url: personalizedLink
      });
    } catch {
      // user cancelled native share
    }
  };

  return (
    <AnimatePresence>
      {shareOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setShareOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#030712]/70 backdrop-blur-md p-4 overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="liquid-glass rounded-3xl w-full max-w-lg p-5 sm:p-6 text-white my-auto max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] uppercase tracking-[0.3em] text-[#ffd98a]/85 flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3" />
                  Postcard & Greeting Link
                </p>
                <h3 className="font-serif text-2xl font-normal text-white mt-1">
                  Share Wintervale
                </h3>
              </div>
              <button
                onClick={() => setShareOpen(false)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/80 hover:text-white transition-colors cursor-pointer"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Live 3D Postcard Preview */}
            <div className="mt-4 relative rounded-2xl overflow-hidden border border-white/15 bg-[#060c1d] aspect-video flex items-center justify-center">
              {snapshotUrl ? (
                <img
                  src={snapshotUrl}
                  alt="Wintervale live 3D postcard preview"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-xs text-[#9eb6d4] flex items-center gap-2">
                  <Camera className="w-4 h-4" />
                  <span>Capturing live valley view...</span>
                </div>
              )}
              <button
                onClick={() => {
                  captureSnapshot(toName, fromName);
                  audioEngine.playChime(2);
                }}
                title="Retake snapshot from current view"
                className="absolute top-2.5 right-2.5 liquid-pill rounded-full px-2.5 py-1 text-[11px] text-white/90 flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Retake</span>
              </button>
            </div>

            {/* Personalize Inputs */}
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block">
                <span className="text-[11px] uppercase tracking-[0.2em] text-[#b9d4f2]/80">
                  To (Optional)
                </span>
                <input
                  type="text"
                  maxLength={32}
                  value={toName}
                  onChange={(e) => setToName(e.target.value)}
                  placeholder="e.g. Aarav"
                  className="mt-1.5 w-full rounded-xl bg-white/8 border border-white/15 px-3 py-2 text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-[#ffd98a]/60"
                />
              </label>
              <label className="block">
                <span className="text-[11px] uppercase tracking-[0.2em] text-[#b9d4f2]/80">
                  From (Optional)
                </span>
                <input
                  type="text"
                  maxLength={32}
                  value={fromName}
                  onChange={(e) => setFromName(e.target.value)}
                  placeholder="e.g. Shubham"
                  className="mt-1.5 w-full rounded-xl bg-white/8 border border-white/15 px-3 py-2 text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-[#ffd98a]/60"
                />
              </label>
            </div>

            {/* Live Personalized URL Preview */}
            <div className="mt-3 rounded-xl bg-black/25 border border-white/10 px-3 py-2 flex items-center justify-between gap-2">
              <span className="text-[11px] font-mono text-[#cfe0f5]/85 truncate">
                {personalizedLink}
              </span>
              <button
                onClick={handleCopyLink}
                className="shrink-0 px-2.5 py-1 rounded-lg bg-white/12 hover:bg-white/22 text-[11px] font-medium text-[#ffe6a8] flex items-center gap-1 transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-3 h-3 text-[#7ef2b6]" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            {/* Action Buttons */}
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <button
                onClick={handleDownload}
                className="flex-1 min-w-[170px] liquid-warm rounded-full px-4 py-2.5 text-xs font-medium text-[#fff9ec] flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-transform cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[#ffd985]" />
                <span>Download Postcard PNG</span>
              </button>

              <button
                onClick={handleNativeShare}
                className="flex-1 min-w-[140px] liquid-pill rounded-full px-4 py-2.5 text-xs font-medium text-[#e4f0ff] flex items-center justify-center gap-2 hover:bg-white/15 transition-colors cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5 text-[#9fd4ff]" />
                <span>Share Link</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
