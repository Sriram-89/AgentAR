import React, { useState } from 'react';
import { compressSms160, getUtf8ByteLength } from '../api/arthikaApi';
import {
  Activity,
  CheckCircle2,
  Loader2,
  Radio,
  Send,
  Smartphone,
  UploadCloud,
  Wifi,
  WifiOff,
} from 'lucide-react';

export default function EmployeeWorkspace({
  engineers = [],
  selectedEmpId,
  setSelectedEmpId,
  smsOutbox = [],
  offlineQueue = [],
  activityFeed = [],
  networkMode,
  setNetworkMode,
  onSendSms,
  onFlushQueue,
  isFlushingQueue = false,
}) {
  const [smsInput, setSmsInput] = useState('');
  const currentEmp =
    engineers.find((e) => e.id === selectedEmpId) ||
    engineers.find((e) => e.name === 'Karthik') ||
    engineers[0];

  if (!currentEmp) return null;

  const compressedPreview = compressSms160(smsInput);
  const previewChars = compressedPreview.length;
  const previewBytes = getUtf8ByteLength(compressedPreview);
  const isOfflineMode = networkMode === 'offline_2g';

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!smsInput.trim()) return;
    onSendSms(currentEmp.id, currentEmp.name, smsInput.trim());
    setSmsInput('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Left: 2G Offline SMS Simulator */}
      <section className="bg-white/[0.04] backdrop-blur-xl border border-white/10 rounded-2xl p-6 flex flex-col justify-between space-y-5 min-h-[500px]">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-cyan-500/15 border border-cyan-400/30 text-cyan-300">
                <Smartphone className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white">
                  Low-Bandwidth 2G Offline Sync
                </h2>
                <p className="text-xs text-slate-400">
                  Zero-data field updates compressed to &le;160 chars
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                setNetworkMode(isOfflineMode ? 'online_5g' : 'offline_2g')
              }
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono font-bold border transition cursor-pointer ${
                isOfflineMode
                  ? 'bg-amber-500/20 text-amber-300 border-amber-400/40'
                  : 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30'
              }`}
            >
              {isOfflineMode ? (
                <>
                  <WifiOff className="w-3.5 h-3.5" />
                  Offline 2G
                </>
              ) : (
                <>
                  <Wifi className="w-3.5 h-3.5" />
                  Online 5G
                </>
              )}
            </button>
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-slate-400">Sending as:</span>
            <select
              value={currentEmp.id}
              onChange={(e) => setSelectedEmpId(e.target.value)}
              aria-label="Select sender"
              className="bg-slate-950 border border-white/15 text-slate-100 text-xs rounded-xl px-3 py-1.5 font-medium outline-none cursor-pointer"
            >
              {engineers.map((eng) => (
                <option key={eng.id} value={eng.id}>
                  {eng.name} ({eng.role})
                </option>
              ))}
            </select>
          </div>

          {/* Pending 2G Queue */}
          {offlineQueue.length > 0 && (
            <div className="bg-amber-500/10 border border-amber-400/35 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between text-xs font-mono text-amber-300 font-bold">
                <span className="inline-flex items-center gap-1.5">
                  <Radio className="w-4 h-4 animate-pulse" />
                  Queued Offline ({offlineQueue.length})
                </span>
                <span>Waiting for signal</span>
              </div>

              <div className="space-y-2 max-h-32 overflow-y-auto">
                {offlineQueue.map((item) => (
                  <div
                    key={item.id}
                    className="bg-slate-950/80 border border-amber-400/20 rounded-xl px-3 py-2 text-xs font-mono text-amber-100"
                  >
                    <div className="flex justify-between text-[10px] text-amber-400/80">
                      <span>{item.sender}</span>
                      <span>
                        {item.char_count}/160 • {item.byte_count}B
                      </span>
                    </div>
                    <p className="truncate mt-0.5">{item.sms_preview}</p>
                  </div>
                ))}
              </div>

              <button
                type="button"
                disabled={isFlushingQueue}
                onClick={onFlushQueue}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-400 to-cyan-400 hover:from-amber-300 hover:to-cyan-300 disabled:opacity-60 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 transition cursor-pointer"
              >
                {isFlushingQueue ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <UploadCloud className="w-4 h-4" />
                )}
                {isFlushingQueue ? 'Syncing Queue...' : 'Sync Queue'}
              </button>
            </div>
          )}

          {/* Outbox Preview */}
          <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
            {smsOutbox.map((sms) => (
              <div
                key={sms.id}
                className="bg-slate-950/55 border border-white/10 rounded-2xl rounded-tl-sm p-3 text-xs space-y-1"
              >
                <div className="flex justify-between text-[10px] font-mono text-slate-400">
                  <span>{sms.sender || 'Arthika Sync'}</span>
                  <span>{sms.time}</span>
                </div>
                <p className="text-slate-100 font-mono text-[11px] leading-relaxed">
                  {sms.text}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Composer */}
        <form onSubmit={handleSubmit} className="pt-4 border-t border-white/10 space-y-2.5">
          <div className="flex items-center justify-between text-[11px] font-mono">
            <span className="text-slate-400">
              {isOfflineMode ? 'Queue 2G Update:' : 'Send Live Update:'}
            </span>
            <span
              className={
                previewChars >= 150 ? 'text-amber-300 font-bold' : 'text-cyan-300'
              }
            >
              {previewChars} / 160 ({previewBytes}B)
            </span>
          </div>

          {smsInput.trim() && (
            <div className="bg-slate-950/80 border border-cyan-500/25 rounded-xl px-3 py-2 text-[11px] font-mono text-cyan-200">
              {compressedPreview}
            </div>
          )}

          <div className="flex gap-2">
            <input
              type="text"
              value={smsInput}
              onChange={(e) => setSmsInput(e.target.value)}
              placeholder="e.g. Docker staging verified; API contract live."
              className="flex-1 bg-slate-950/70 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400/50"
            />
            <button
              type="submit"
              className={`px-4 py-2.5 rounded-xl font-bold text-xs inline-flex items-center gap-1.5 transition cursor-pointer shrink-0 ${
                isOfflineMode
                  ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                  : 'bg-cyan-400 hover:bg-cyan-300 text-slate-950'
              }`}
            >
              <Send className="w-3.5 h-3.5" />
              {isOfflineMode ? 'Queue' : 'Send'}
            </button>
          </div>
        </form>
      </section>

      {/* Right: Clean Animated Timeline of Synced Updates & Smart Learning */}
      <section className="bg-white/[0.04] backdrop-blur-xl border border-white/10 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Activity className="w-5 h-5 text-emerald-400" />
            <div>
              <h3 className="text-base font-bold text-white">Live Sync Timeline</h3>
              <p className="text-xs text-slate-400">
                Real-time commitments &amp; wellness events saved to Smart Memory
              </p>
            </div>
          </div>
          <span className="text-xs font-mono text-emerald-300 bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-0.5 rounded-full">
            {activityFeed.length} synced
          </span>
        </div>

        <div className="space-y-3 max-h-[410px] overflow-y-auto pr-1">
          {activityFeed.map((item) => (
            <div
              key={item.id}
              className="p-3.5 rounded-xl bg-slate-950/55 border border-white/10 flex items-start justify-between gap-3"
            >
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span className="text-xs text-slate-200 leading-relaxed">
                  {item.message}
                </span>
              </div>
              <span className="text-[11px] font-mono text-slate-500 shrink-0">
                {item.time}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
