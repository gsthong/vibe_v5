'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { NavigationBar } from '@/components/navigation-bar';
import { MiniPlayer } from '@/components/mini-player';
import { NowPlayingScreen } from '@/components/now-playing-screen';
import { useAudio } from '@/lib/audio-context';
import { Play, X } from 'lucide-react';

export default function QueuePage() {
  const { state, play, removeFromQueue } = useAudio();

  const totalSec = state.queue.reduce((s, t) => s + t.duration, 0);
  const totalMin = Math.floor(totalSec / 60);

  return (
    <div style={{ backgroundColor: 'var(--color-bg)', color: 'var(--color-text-primary)' }} className="min-h-screen flex flex-col">
      <div className="flex-1 overflow-y-auto px-5 pt-6 pb-40">

        {/* Header */}
        <div className="mb-8">
          <p className="font-mono uppercase mb-1" style={{ color: 'var(--color-text-tertiary)', fontSize: '10px', letterSpacing: '0.15em' }}>QUEUE</p>
          <p className="font-mono" style={{ color: 'var(--color-text-secondary)', fontSize: '11px' }}>
            {state.queue.length} TRACKS · {totalMin}m
          </p>
        </div>

        {state.queue.length > 0 ? (
          <>
            {/* Now Playing */}
            {state.currentTrack && (
              <div className="mb-8">
                <p className="font-mono uppercase mb-3" style={{ color: 'var(--color-text-tertiary)', fontSize: '10px', letterSpacing: '0.15em' }}>NOW PLAYING</p>
                <div
                  className="flex items-center gap-3 p-3"
                  style={{ border: '1px solid var(--color-accent)', borderRadius: '10px', backgroundColor: 'rgba(192,132,252,0.05)' }}
                >
                  <img src={state.currentTrack.albumArt} alt="" style={{ width: '44px', height: '44px', borderRadius: '8px', objectFit: 'cover' }} />
                  <div className="flex-1 min-w-0">
                    <p className="font-display line-clamp-1" style={{ color: 'var(--color-text-primary)', fontSize: '13px' }}>{state.currentTrack.title}</p>
                    <p className="font-mono line-clamp-1" style={{ color: 'var(--color-text-secondary)', fontSize: '10px' }}>{state.currentTrack.artist}</p>
                  </div>
                  <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--color-accent)', flexShrink: 0 }} />
                </div>
              </div>
            )}

            {/* Up Next */}
            {state.queue.length > 1 && (
              <div>
                <p className="font-mono uppercase mb-4" style={{ color: 'var(--color-text-tertiary)', fontSize: '10px', letterSpacing: '0.15em' }}>UP NEXT</p>
                <AnimatePresence>
                  {state.queue.map((track, idx) => {
                    if (track.id === state.currentTrack?.id && idx === state.currentQueueIndex) return null;
                    return (
                      <motion.div
                        key={`${track.id}-${idx}`}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ delay: idx * 0.02 }}
                        className="flex items-center gap-3 group"
                        style={{ padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}
                      >
                        <p className="font-mono" style={{ color: 'var(--color-text-tertiary)', fontSize: '10px', minWidth: '20px' }}>
                          {String(idx).padStart(2, '0')}
                        </p>
                        <img src={track.albumArt} alt="" style={{ width: '40px', height: '40px', borderRadius: '6px', objectFit: 'cover' }} />
                        <div className="flex-1 min-w-0">
                          <p className="font-display line-clamp-1" style={{ color: 'var(--color-text-primary)', fontSize: '13px' }}>{track.title}</p>
                          <p className="font-mono line-clamp-1" style={{ color: 'var(--color-text-secondary)', fontSize: '10px' }}>{track.artist}</p>
                        </div>
                        <motion.button
                          onClick={() => play(track)}
                          whileTap={{ scale: 0.9 }}
                          className="p-2 opacity-0 group-hover:opacity-100 flex-shrink-0"
                          style={{ color: 'var(--color-accent)' }}
                        >
                          <Play size={14} strokeWidth={1.5} fill="currentColor" />
                        </motion.button>
                        <motion.button
                          onClick={() => removeFromQueue(idx)}
                          whileTap={{ scale: 0.9 }}
                          className="p-2 opacity-0 group-hover:opacity-100 flex-shrink-0"
                          style={{ color: 'var(--color-text-tertiary)' }}
                        >
                          <X size={14} strokeWidth={1.5} />
                        </motion.button>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-16">
            <p className="font-mono" style={{ color: 'var(--color-text-tertiary)', fontSize: '11px' }}>QUEUE IS EMPTY</p>
          </div>
        )}
      </div>

      {state.currentTrack && <MiniPlayer />}
      <NavigationBar />
      <NowPlayingScreen />
    </div>
  );
}
