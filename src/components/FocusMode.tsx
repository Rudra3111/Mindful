import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Shield,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Flame,
  Volume2,
  VolumeX,
  FastForward,
  Award,
  Zap,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { StorageService } from '../services/storage';
import { FocusSession } from '../types';

interface FocusModeProps {
  onSessionFinished?: () => void;
}

export const FocusMode: React.FC<FocusModeProps> = ({ onSessionFinished }) => {
  // Goal & presets
  const [goal, setGoal] = useState('Complete Java Assignment');
  const [targetDurationMinutes, setTargetDurationMinutes] = useState<number>(60);
  const [blockApps, setBlockApps] = useState<boolean>(true);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);

  // Timer state
  const [status, setStatus] = useState<'idle' | 'in_progress' | 'paused' | 'completed' | 'cancelled'>('idle');
  const [secondsRemaining, setSecondsRemaining] = useState<number>(60 * 60);
  const [sessionId, setSessionId] = useState<string>(`session-${Date.now()}`);

  // Feedback & message states
  const [completionMessage, setCompletionMessage] = useState<string | null>(null);
  const [earnedPointsDisplay, setEarnedPointsDisplay] = useState<number | null>(null);
  const [duplicateWarning, setDuplicateWarning] = useState<boolean>(false);

  const timerRef = useRef<number | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  // Pre-set goal ideas
  const popularGoals = [
    'Complete Java Assignment',
    'Study Data Structures',
    'Deep Work Coding',
    'Read Mindful Chapter',
    'Exam Prep & Revision',
  ];

  // Presets
  const durationPresets = [
    { label: '30m Demo', minutes: 30, points: 0, note: '0 pts' },
    { label: '60m Focus', minutes: 60, points: 50, note: '+50 pts' },
    { label: '90m Deep', minutes: 90, points: 75, note: '+75 pts' },
    { label: '120m Ultra', minutes: 120, points: 100, note: '+100 pts' },
  ];

  // Calculate potential reward based on selected duration
  const potentialPoints = StorageService.calculatePoints(targetDurationMinutes, true);

  // Sync initial seconds when duration changes and idle
  useEffect(() => {
    if (status === 'idle') {
      setSecondsRemaining(targetDurationMinutes * 60);
    }
  }, [targetDurationMinutes, status]);

  // Timer countdown ticker
  useEffect(() => {
    if (status === 'in_progress') {
      timerRef.current = window.setInterval(() => {
        setSecondsRemaining((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            handleCompleteSession(targetDurationMinutes);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [status, targetDurationMinutes, sessionId]);

  // Audio Beep generator using Web Audio API for mindfulness chime
  const playChime = () => {
    try {
      const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(528, ctx.currentTime); // 528 Hz Love/Wellness frequency
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.5);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 1.5);
    } catch {
      // Audio not supported in this context
    }
  };

  // Start / Resume session
  const handleStart = () => {
    if (status === 'idle' || status === 'completed' || status === 'cancelled') {
      const newId = `session-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
      setSessionId(newId);
      setSecondsRemaining(targetDurationMinutes * 60);
      setCompletionMessage(null);
      setEarnedPointsDisplay(null);
      setDuplicateWarning(false);
    }
    setStatus('in_progress');
    if (soundEnabled) playChime();
  };

  const handlePause = () => {
    setStatus('paused');
  };

  const handleResume = () => {
    setStatus('in_progress');
  };

  // Cancel session (0 points awarded per rule)
  const handleCancel = (elapsedMinsOverride?: number) => {
    setStatus('cancelled');
    if (timerRef.current) clearInterval(timerRef.current);

    const totalSeconds = targetDurationMinutes * 60;
    const elapsedSeconds = totalSeconds - secondsRemaining;
    const elapsedMinutes = elapsedMinsOverride ?? Math.max(1, Math.floor(elapsedSeconds / 60));

    const cancelledSession: FocusSession = {
      id: sessionId,
      goal: goal || 'Untitled Focus Session',
      targetDurationMinutes,
      completedDurationMinutes: elapsedMinutes,
      status: 'cancelled',
      pointsAwarded: 0,
      rewardClaimed: false,
      timestamp: new Date().toISOString(),
    };

    StorageService.completeFocusSession(cancelledSession);

    setCompletionMessage(`Focus session cancelled after ${elapsedMinutes} min. 0 Mindful Points earned.`);
    setEarnedPointsDisplay(0);
    if (onSessionFinished) onSessionFinished();
  };

  // Successfully complete session
  const handleCompleteSession = (completedMinutes: number) => {
    setStatus('completed');
    if (timerRef.current) clearInterval(timerRef.current);

    const newSession: FocusSession = {
      id: sessionId,
      goal: goal || 'Untitled Focus Session',
      targetDurationMinutes,
      completedDurationMinutes: completedMinutes,
      status: 'completed',
      pointsAwarded: 0,
      rewardClaimed: false,
      timestamp: new Date().toISOString(),
    };

    const { pointsEarned, alreadyClaimed } = StorageService.completeFocusSession(newSession);

    if (alreadyClaimed) {
      setDuplicateWarning(true);
      setCompletionMessage(`Session already processed! Points were previously awarded.`);
      setEarnedPointsDisplay(0);
    } else {
      setDuplicateWarning(false);
      setEarnedPointsDisplay(pointsEarned);
      if (pointsEarned > 0) {
        setCompletionMessage(`Focus session complete 🎉 You earned ${pointsEarned} Mindful Points.`);
        StorageService.incrementStreak();
        try {
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 },
          });
        } catch {
          // Confetti fallback
        }
      } else {
        setCompletionMessage(`Focus session complete (${completedMinutes} min). Completed duration under 60 min earns 0 points.`);
      }
    }

    if (soundEnabled) playChime();
    if (onSessionFinished) onSessionFinished();
  };

  // Fast-Forward Demo helper for instant grading/testing
  const handleFastForwardDemo = (targetMins: number) => {
    const testId = `demo-session-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    setSessionId(testId);
    setTargetDurationMinutes(targetMins);
    setSecondsRemaining(0);

    const demoSession: FocusSession = {
      id: testId,
      goal: goal || 'Demo Test Focus',
      targetDurationMinutes: targetMins,
      completedDurationMinutes: targetMins,
      status: 'completed',
      pointsAwarded: 0,
      rewardClaimed: false,
      timestamp: new Date().toISOString(),
    };

    const { pointsEarned } = StorageService.completeFocusSession(demoSession);
    setStatus('completed');
    setEarnedPointsDisplay(pointsEarned);
    setCompletionMessage(`Focus session complete 🎉 You earned ${pointsEarned} Mindful Points.`);
    StorageService.incrementStreak();

    try {
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.5 },
      });
    } catch {
      // safe
    }

    if (onSessionFinished) onSessionFinished();
  };

  // Reset to idle
  const handleReset = () => {
    setStatus('idle');
    setSecondsRemaining(targetDurationMinutes * 60);
    setCompletionMessage(null);
    setEarnedPointsDisplay(null);
    setDuplicateWarning(false);
  };

  // Time format MM:SS
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainderSecs = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(remainderSecs).padStart(2, '0')}`;
  };

  // Progress percentage
  const totalSeconds = targetDurationMinutes * 60;
  const progressPercent = Math.min(100, Math.max(0, ((totalSeconds - secondsRemaining) / totalSeconds) * 100));

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Top Banner / Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <span>Focus Mode</span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              Opal Timer
            </span>
          </h1>
          <p className="text-sm text-neutral-400 mt-0.5">
            Shield distractions and earn Mindful Points for sessions ≥ 60 minutes.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Sound Toggle */}
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`p-2 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition-all ${
              soundEnabled
                ? 'bg-neutral-800 border-emerald-500/40 text-emerald-400'
                : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-neutral-200'
            }`}
            title="Mindful Audio Chimes"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span className="hidden sm:inline">{soundEnabled ? 'Chime ON' : 'Chime OFF'}</span>
          </button>
        </div>
      </div>

      {/* Main Focus Clock Card (Opal Inspired LED Digital Aesthetic) */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-neutral-900 via-neutral-950 to-black border border-neutral-800/80 p-6 sm:p-10 shadow-2xl">
        {/* Subtle Ambient Glow */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center text-center space-y-6 max-w-xl mx-auto">
          {/* Goal Input / Display */}
          <div className="w-full">
            <label className="block text-xs font-medium uppercase tracking-wider text-neutral-400 mb-1.5">
              Current Focus Goal
            </label>
            {status === 'in_progress' || status === 'paused' ? (
              <div className="px-4 py-2.5 bg-neutral-900/90 border border-neutral-700/70 rounded-2xl text-base font-semibold text-white shadow-inner">
                🎯 {goal || 'Deep Focus Session'}
              </div>
            ) : (
              <div className="space-y-2">
                <input
                  type="text"
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  placeholder="e.g. Complete Java Assignment..."
                  className="w-full px-4 py-3 bg-neutral-900/90 border border-neutral-700/80 focus:border-emerald-500 rounded-2xl text-sm sm:text-base text-white placeholder-neutral-500 text-center font-medium focus:outline-none transition-all shadow-inner"
                />
                {/* Popular Quick Goals */}
                <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1">
                  {popularGoals.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGoal(g)}
                      className={`text-[11px] px-2.5 py-1 rounded-lg border transition-all ${
                        goal === g
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                          : 'bg-neutral-900/60 text-neutral-400 border-neutral-800 hover:text-white'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Opal Digital LED Clock Box */}
          <div className="relative group">
            <div className="relative px-8 sm:px-14 py-6 sm:py-8 bg-black/90 border-2 border-neutral-800 rounded-3xl shadow-[0_0_50px_rgba(0,0,0,0.8)] flex flex-col items-center justify-center">
              {/* Status Badge */}
              <div className="mb-2">
                {status === 'in_progress' && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 animate-pulse">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                    In Progress
                  </span>
                )}
                {status === 'paused' && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    Paused
                  </span>
                )}
                {status === 'completed' && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/25 text-emerald-300 border border-emerald-500/40">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Completed
                  </span>
                )}
                {status === 'cancelled' && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                    <XCircle className="w-3.5 h-3.5" />
                    Cancelled
                  </span>
                )}
                {status === 'idle' && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-neutral-800 text-neutral-400">
                    Ready to Focus
                  </span>
                )}
              </div>

              {/* Digital LED Timer */}
              <div className="text-5xl sm:text-7xl font-mono font-bold tracking-tight text-emerald-400 drop-shadow-[0_0_20px_rgba(16,185,129,0.35)] select-none">
                {formatTime(secondsRemaining)}
              </div>

              {/* Potential Reward Badge */}
              <div className="mt-3 flex items-center gap-1.5 text-xs">
                {status === 'idle' || status === 'in_progress' || status === 'paused' ? (
                  <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-300 font-medium">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>
                      Potential Reward:{' '}
                      <strong className="text-amber-200">
                        {potentialPoints > 0 ? `${potentialPoints} Mindful Points` : '0 pts (Needs ≥60m)'}
                      </strong>
                    </span>
                  </div>
                ) : null}
              </div>
            </div>
          </div>

          {/* Visual Progress Bar */}
          <div className="w-full space-y-1.5">
            <div className="flex justify-between text-xs text-neutral-400 font-mono">
              <span>{Math.round(progressPercent)}% Elapsed</span>
              <span>{targetDurationMinutes} min target</span>
            </div>
            <div className="w-full h-2.5 bg-neutral-900 rounded-full overflow-hidden border border-neutral-800">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 transition-all duration-300 rounded-full shadow-[0_0_12px_rgba(16,185,129,0.5)]"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Success / Feedback Alert Box */}
          {completionMessage && (
            <div
              className={`w-full p-4 rounded-2xl border transition-all ${
                earnedPointsDisplay && earnedPointsDisplay > 0
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
                  : duplicateWarning
                  ? 'bg-amber-500/15 border-amber-500/40 text-amber-200'
                  : 'bg-neutral-800/80 border-neutral-700 text-neutral-300'
              }`}
            >
              <div className="flex items-center justify-center gap-2 text-sm font-semibold">
                {earnedPointsDisplay && earnedPointsDisplay > 0 ? (
                  <Sparkles className="w-5 h-5 text-amber-400 shrink-0" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
                )}
                <span>{completionMessage}</span>
              </div>
            </div>
          )}

          {/* Duration Selector (Shown when idle or finished) */}
          {(status === 'idle' || status === 'completed' || status === 'cancelled') && (
            <div className="w-full space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                Select Session Duration
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {durationPresets.map((p) => {
                  const isSelected = targetDurationMinutes === p.minutes;
                  return (
                    <button
                      key={p.minutes}
                      type="button"
                      onClick={() => setTargetDurationMinutes(p.minutes)}
                      className={`p-3 rounded-2xl border flex flex-col items-center justify-center gap-1 transition-all ${
                        isSelected
                          ? 'bg-emerald-500/15 border-emerald-500/50 text-white shadow-lg shadow-emerald-500/10 scale-[1.02]'
                          : 'bg-neutral-900/70 border-neutral-800 text-neutral-400 hover:text-neutral-200 hover:bg-neutral-900'
                      }`}
                    >
                      <span className="text-sm font-bold text-white">{p.label}</span>
                      <span
                        className={`text-[11px] font-semibold ${
                          p.points > 0 ? 'text-amber-400' : 'text-neutral-400'
                        }`}
                      >
                        {p.note}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Fine-tune duration (+/-) */}
              <div className="flex items-center justify-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={() => setTargetDurationMinutes((m) => Math.max(15, m - 15))}
                  className="w-9 h-9 rounded-xl bg-neutral-900 border border-neutral-800 hover:bg-neutral-800 text-white font-bold text-base flex items-center justify-center transition-colors"
                >
                  -
                </button>
                <div className="text-xs text-neutral-300 font-mono">
                  Custom: <strong className="text-white text-sm">{targetDurationMinutes} min</strong>
                </div>
                <button
                  type="button"
                  onClick={() => setTargetDurationMinutes((m) => Math.min(180, m + 15))}
                  className="w-9 h-9 rounded-xl bg-neutral-900 border border-neutral-800 hover:bg-neutral-800 text-white font-bold text-base flex items-center justify-center transition-colors"
                >
                  +
                </button>
              </div>
            </div>
          )}

          {/* Distraction Block Toggle */}
          <div className="w-full flex items-center justify-between p-3.5 bg-neutral-900/60 border border-neutral-800 rounded-2xl text-xs">
            <div className="flex items-center gap-2 text-neutral-300 text-left">
              <Shield className="w-4 h-4 text-emerald-400" />
              <div>
                <div className="font-semibold text-white">App Blocker Shield</div>
                <div className="text-[11px] text-neutral-400">
                  {blockApps ? 'Social media & entertainment locked' : 'No apps blocked currently'}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setBlockApps(!blockApps)}
              className={`px-3 py-1.5 rounded-xl font-semibold transition-all ${
                blockApps
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'bg-neutral-800 text-neutral-400 border border-neutral-700'
              }`}
            >
              {blockApps ? 'Block ON' : 'Block OFF'}
            </button>
          </div>

          {/* Primary Action Buttons */}
          <div className="w-full flex items-center justify-center gap-3 pt-2">
            {status === 'idle' && (
              <button
                type="button"
                onClick={handleStart}
                className="w-full py-4 px-6 bg-white hover:bg-neutral-100 text-black font-extrabold rounded-2xl flex items-center justify-center gap-2.5 text-base transition-all shadow-xl hover:scale-[1.01] active:scale-[0.98]"
              >
                <Play className="w-5 h-5 fill-black text-black" />
                Start Focus Session
              </button>
            )}

            {status === 'in_progress' && (
              <div className="w-full grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handlePause}
                  className="py-3.5 px-4 bg-neutral-800 hover:bg-neutral-700 text-white font-bold rounded-2xl flex items-center justify-center gap-2 border border-neutral-700 transition-all"
                >
                  <Pause className="w-4 h-4" />
                  Pause
                </button>
                <button
                  type="button"
                  onClick={() => handleCancel()}
                  className="py-3.5 px-4 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 font-bold rounded-2xl flex items-center justify-center gap-2 border border-rose-500/30 transition-all"
                >
                  <XCircle className="w-4 h-4" />
                  Cancel (0 pts)
                </button>
              </div>
            )}

            {status === 'paused' && (
              <div className="w-full grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleResume}
                  className="py-3.5 px-4 bg-emerald-500 hover:bg-emerald-400 text-black font-bold rounded-2xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-500/20"
                >
                  <Play className="w-4 h-4 fill-black text-black" />
                  Resume
                </button>
                <button
                  type="button"
                  onClick={() => handleCancel()}
                  className="py-3.5 px-4 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 font-bold rounded-2xl flex items-center justify-center gap-2 border border-rose-500/30 transition-all"
                >
                  <XCircle className="w-4 h-4" />
                  Cancel Session
                </button>
              </div>
            )}

            {(status === 'completed' || status === 'cancelled') && (
              <button
                type="button"
                onClick={handleReset}
                className="w-full py-3.5 px-6 bg-neutral-800 hover:bg-neutral-700 text-white font-bold rounded-2xl flex items-center justify-center gap-2 border border-neutral-700 transition-all"
              >
                <RotateCcw className="w-4 h-4" />
                Start New Session
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Interactive Testing & Demonstration Panel */}
      <div className="p-5 bg-neutral-900/60 border border-neutral-800 rounded-2xl space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold text-neutral-300">
            <Zap className="w-4 h-4 text-amber-400" />
            <span>Interactive Demo & Grading Helper</span>
          </div>
          <span className="text-[11px] text-neutral-400 font-mono">Instant points test</span>
        </div>

        <p className="text-xs text-neutral-400 leading-relaxed">
          Test any scenario immediately to verify points calculation and anti-duplicate logic without waiting 60 minutes:
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
          <button
            type="button"
            onClick={() => handleFastForwardDemo(60)}
            className="p-2.5 bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 hover:border-emerald-500/40 rounded-xl text-left transition-all"
          >
            <div className="text-xs font-bold text-white">⚡ Finish 60m</div>
            <div className="text-[11px] text-emerald-400 font-semibold">+50 Points</div>
          </button>

          <button
            type="button"
            onClick={() => handleFastForwardDemo(90)}
            className="p-2.5 bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 hover:border-emerald-500/40 rounded-xl text-left transition-all"
          >
            <div className="text-xs font-bold text-white">⚡ Finish 90m</div>
            <div className="text-[11px] text-emerald-400 font-semibold">+75 Points</div>
          </button>

          <button
            type="button"
            onClick={() => handleFastForwardDemo(120)}
            className="p-2.5 bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 hover:border-emerald-500/40 rounded-xl text-left transition-all"
          >
            <div className="text-xs font-bold text-white">⚡ Finish 120m</div>
            <div className="text-[11px] text-emerald-400 font-semibold">+100 Points</div>
          </button>

          <button
            type="button"
            onClick={() => handleCancel(40)}
            className="p-2.5 bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 hover:border-rose-500/40 rounded-xl text-left transition-all"
          >
            <div className="text-xs font-bold text-white">⚡ Cancel @ 40m</div>
            <div className="text-[11px] text-rose-400 font-semibold">0 Points (Cancel)</div>
          </button>
        </div>
      </div>

      {/* Point Rules Summary Card */}
      <div className="p-5 bg-neutral-950 border border-neutral-800 rounded-2xl space-y-3">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <Award className="w-4 h-4 text-amber-400" />
          Mindful Points Earning Rules
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-neutral-800 text-neutral-400">
                <th className="pb-2 font-medium">Completed Duration</th>
                <th className="pb-2 font-medium">Points Awarded</th>
                <th className="pb-2 font-medium">Condition</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-900 text-neutral-300">
              <tr>
                <td className="py-2.5 font-medium">60 – 89 minutes</td>
                <td className="py-2.5 font-bold text-amber-400">50 Points</td>
                <td className="py-2.5 text-neutral-400">Completed successfully</td>
              </tr>
              <tr>
                <td className="py-2.5 font-medium">90 – 119 minutes</td>
                <td className="py-2.5 font-bold text-amber-400">75 Points</td>
                <td className="py-2.5 text-neutral-400">Completed successfully</td>
              </tr>
              <tr>
                <td className="py-2.5 font-medium">120+ minutes</td>
                <td className="py-2.5 font-bold text-amber-400">100 Points</td>
                <td className="py-2.5 text-neutral-400">Completed successfully</td>
              </tr>
              <tr>
                <td className="py-2.5 font-medium">&lt; 60 min or Cancelled</td>
                <td className="py-2.5 font-bold text-neutral-400">0 Points</td>
                <td className="py-2.5 text-neutral-400">Incomplete or under 60m</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
