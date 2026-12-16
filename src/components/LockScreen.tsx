import React, { useState } from 'react';
import { Sparkles, Eye, EyeOff, ShieldCheck, AlertCircle, Lock } from 'lucide-react';

interface LockScreenProps {
  onUnlock: () => void;
  isUnlocked: boolean;
  theme?: 'dark' | 'light';
}

export const LockScreen: React.FC<LockScreenProps> = ({ onUnlock, isUnlocked, theme = 'light' }) => {
  const [passphrase, setPassphrase] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorStatus, setErrorStatus] = useState<string | null>(null);
  const [isShaking, setIsShaking] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSuccess) return;

    if (passphrase === '@@phoria00') {
      setIsSuccess(true);
      setErrorStatus(null);
      // Soft 500ms fade transition delay
      setTimeout(() => {
        onUnlock();
      }, 500);
    } else {
      setErrorStatus('Incorrect passphrase. Access denied.');
      setIsShaking(true);
      setTimeout(() => {
        setIsShaking(false);
      }, 500);
    }
  };

  return (
    <div 
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-all duration-500 ease-in-out ${
        isUnlocked ? 'opacity-0 pointer-events-none scale-105' : 'opacity-100 scale-100'
      } bg-slate-100/90 dark:bg-[#070b14] text-slate-900 dark:text-white`}
    >
      {/* Ambient Background Blooms for Luminous Glass Refraction */}
      <div className="fixed -top-24 -left-24 w-[600px] h-[600px] bg-sky-200 dark:bg-indigo-950 rounded-full blur-[130px] opacity-70 dark:opacity-20 pointer-events-none -z-10 transition-all duration-500" />
      <div className="fixed -top-20 -right-20 w-[650px] h-[650px] bg-purple-200 dark:bg-indigo-900 rounded-full blur-[140px] opacity-70 dark:opacity-20 pointer-events-none -z-10 transition-all duration-500" />
      <div className="fixed top-1/2 left-1/3 w-[550px] h-[550px] bg-rose-200 dark:bg-amber-950 rounded-full blur-[120px] opacity-70 dark:opacity-20 pointer-events-none -z-10 transition-all duration-500" />
      <div className="fixed -bottom-20 -left-20 w-[500px] h-[500px] bg-cyan-200 dark:bg-indigo-950 rounded-full blur-[110px] opacity-70 dark:opacity-20 pointer-events-none -z-10 transition-all duration-500" />

      {/* Central Versa UI Minimal Frosted Glass Card / Notion Dark Card */}
      <div 
        className={`relative w-full max-w-md p-10 text-center backdrop-blur-3xl bg-white/80 border border-white/90 shadow-2xl dark:bg-[#0f1422]/85 dark:border-slate-800 rounded-3xl transition-all duration-300 ${
          isShaking ? 'animate-shake border-red-500/80 shadow-[0_0_40px_rgba(239,68,68,0.25)]' : ''
        } ${
          isSuccess ? 'border-emerald-500/80 shadow-[0_0_45px_rgba(16,185,129,0.25)]' : ''
        }`}
      >
        {/* 1. Central Glowing Orange Logo Icon */}
        <div className="flex justify-center mb-6">
          <div className="relative inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-500 text-white shadow-lg shadow-orange-500/30">
            <Sparkles className="w-8 h-8" />
            <div className="absolute inset-0 rounded-2xl bg-orange-400/20 blur-md animate-pulse pointer-events-none" />
          </div>
        </div>

        {/* 2. Title: "PHORIA // TERMINAL" */}
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-wider text-slate-900 dark:text-white font-mono mb-8">
          PHORIA // TERMINAL
        </h1>

        {/* Input & Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="relative">
            {/* 3. Clean Glass Input Field */}
            <div className="relative flex items-center">
              <input
                type={showPassword ? 'text' : 'password'}
                value={passphrase}
                onChange={(e) => {
                  setPassphrase(e.target.value);
                  if (errorStatus) setErrorStatus(null);
                }}
                placeholder="Enter passphrase..."
                autoFocus
                disabled={isSuccess}
                className={`w-full px-5 py-3.5 pr-12 rounded-full text-center tracking-wider text-sm md:text-base backdrop-blur-md transition-all duration-300 bg-white/70 border border-white/90 text-slate-900 placeholder:text-slate-400 dark:bg-slate-900/80 dark:border-slate-800 dark:text-white dark:placeholder:text-slate-500 shadow-sm focus:bg-white dark:focus:bg-slate-900 focus:ring-2 focus:ring-orange-400/40 focus:outline-none ${
                  errorStatus 
                    ? 'border-red-500 focus:ring-red-400/40' 
                    : isSuccess 
                      ? 'border-emerald-500' 
                      : ''
                }`}
                aria-label="Security Passphrase"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={-1}
                className="absolute right-4 p-1 text-slate-400 hover:text-slate-700 transition-colors"
                aria-label={showPassword ? 'Hide passphrase' : 'Show passphrase'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {errorStatus && (
              <div className="mt-3 flex items-center justify-center gap-1.5 text-xs text-red-500 font-medium">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{errorStatus}</span>
              </div>
            )}

            {isSuccess && (
              <div className="mt-3 flex items-center justify-center gap-1.5 text-xs text-emerald-600 font-medium animate-pulse">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span>Passphrase Accepted · Initializing Terminal...</span>
              </div>
            )}
          </div>

          {/* 4. Primary Action Button: "INITIALIZE TERMINAL" */}
          <button
            type="submit"
            disabled={isSuccess}
            className={`w-full py-3.5 px-6 rounded-full font-bold text-sm tracking-wider uppercase transition-all duration-300 flex items-center justify-center gap-2 shadow-md shadow-orange-500/25 cursor-pointer ${
              isSuccess 
                ? 'bg-emerald-600 text-white' 
                : 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white hover:opacity-95 hover:scale-[1.01] active:scale-[0.99]'
            }`}
          >
            {isSuccess ? (
              <>
                <ShieldCheck className="w-4 h-4 animate-spin" />
                <span>INITIALIZING...</span>
              </>
            ) : (
              <>
                <Lock className="w-4 h-4" />
                <span>INITIALIZE TERMINAL</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
