import React, { useState } from 'react';
import { supabase, isConfigured, clearSupabaseConfig } from '../lib/supabase';
import { Lock, Mail, Loader2, ArrowRight, Settings, Database, Key, RotateCcw, AlertTriangle, UserPlus, Eye, EyeOff } from 'lucide-react';

export const AuthForm = () => {
  const [loading, setLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [message, setMessage] = useState<{ type: 'error' | 'success', text: string } | null>(null);
  
  const getSafeStorage = (key: string) => {
      try {
          return typeof localStorage !== 'undefined' ? localStorage.getItem(key) || '' : '';
      } catch { return ''; }
  };

  const [showSettings, setShowSettings] = useState(!isConfigured());
  const [configUrl, setConfigUrl] = useState(getSafeStorage('sb_url'));
  const [configKey, setConfigKey] = useState(getSafeStorage('sb_key'));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isConfigured()) {
        setShowSettings(true);
        setMessage({ type: 'error', text: 'Please configure your Supabase connection first.' });
        return;
    }

    setLoading(true);
    setMessage(null);

    try {
      let error;
      if (isSignUp) {
        const { error: signUpError } = await supabase.auth.signUp({ email, password });
        error = signUpError;
        if (!error) {
          setMessage({ type: 'success', text: 'Success! Please check your email to verify your account.' });
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        error = signInError;
      }
      
      if (error) throw error;
      
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message || 'Authentication failed. Check your credentials or configuration.' });
      if (error.message && (error.message.includes('URL') || error.message.includes('key'))) {
          setShowSettings(true);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSaveConfig = (e: React.FormEvent) => {
      e.preventDefault();
      
      const url = configUrl.trim();
      const key = configKey.trim();

      if (!url || !key) {
          setMessage({ type: 'error', text: 'Both URL and Key are required.' });
          return;
      }
      
      setIsSaving(true);
      
      try {
        if (typeof localStorage !== 'undefined') {
            localStorage.setItem('sb_url', url);
            localStorage.setItem('sb_key', key);
            window.location.href = window.location.href;
        } else {
             throw new Error("Storage unavailable");
        }
      } catch (err) {
          setIsSaving(false);
          setMessage({ type: 'error', text: 'Failed to save settings. Storage access denied.' });
      }
  };

  const handleClearConfig = () => {
      if(confirm("This will clear your stored Supabase settings. Continue?")) {
          clearSupabaseConfig();
      }
  }

  return (
    <div className="min-h-screen bg-[#121212] flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-md bg-[#1c1c1c] border border-[#27272a] rounded-xl p-8 shadow-2xl relative">
        
        <button 
            onClick={() => setShowSettings(!showSettings)}
            className="absolute top-4 right-4 p-2 text-[#52525b] hover:text-[#ededed] hover:bg-[#27272a] rounded-full transition-all"
            title="Connection Settings"
        >
            <Settings className="w-5 h-5" />
        </button>

        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#3ECF8E]/10 mb-4">
            {showSettings ? <Database className="w-6 h-6 text-[#3ECF8E]" /> : <Lock className="w-6 h-6 text-[#3ECF8E]" />}
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">
              {showSettings ? 'Connect Database' : (isSignUp ? 'Create Account' : 'Welcome Back')}
          </h2>
          <p className="text-[#a1a1aa]">
              {showSettings ? 'Enter your Supabase credentials' : (isSignUp ? 'Enter your details to register' : 'Sign in to manage your campaigns')}
          </p>
        </div>

        {message && (
          <div className={`mb-6 p-4 rounded-lg text-sm ${
            message.type === 'success' 
              ? 'bg-[#3ECF8E]/10 text-[#3ECF8E] border border-[#3ECF8E]/20' 
              : 'bg-red-900/10 text-red-400 border border-red-900/20'
          }`}>
            {message.text}
          </div>
        )}

        {showSettings ? (
            <div className="space-y-4 animate-fadeIn">
                <form onSubmit={handleSaveConfig} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-[#a1a1aa] mb-1.5">Project URL</label>
                        <div className="relative">
                            <Database className="absolute left-3 top-3 w-4 h-4 text-[#52525b]" />
                            <input
                                type="text"
                                required
                                value={configUrl}
                                onChange={(e) => setConfigUrl(e.target.value)}
                                className="w-full pl-10 pr-4 py-2.5 bg-[#121212] border border-[#3f3f46] rounded-lg text-white placeholder-[#52525b] focus:outline-none focus:border-[#3ECF8E] focus:ring-1 focus:ring-[#3ECF8E] transition-all"
                                placeholder="https://your-project.supabase.co"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-[#a1a1aa] mb-1.5">Anon / Public Key</label>
                        <div className="relative">
                            <Key className="absolute left-3 top-3 w-4 h-4 text-[#52525b]" />
                            <input
                                type="password"
                                required
                                value={configKey}
                                onChange={(e) => setConfigKey(e.target.value)}
                                className="w-full pl-10 pr-4 py-2.5 bg-[#121212] border border-[#3f3f46] rounded-lg text-white placeholder-[#52525b] focus:outline-none focus:border-[#3ECF8E] focus:ring-1 focus:ring-[#3ECF8E] transition-all"
                                placeholder="Paste your Supabase Anon/Public Key"
                            />
                        </div>
                        <div className="flex items-center gap-2 mt-2 text-xs text-amber-400/50">
                           <AlertTriangle className="w-4 h-4" />
                           <span>Use your <strong className="font-semibold text-amber-400/70">public anon key</strong>, not the service_role key.</span>
                        </div>
                    </div>
                    <button
                        type="submit"
                        disabled={isSaving}
                        className="w-full py-2.5 bg-[#3ECF8E] hover:bg-[#34b27b] text-[#121212] font-bold rounded-lg transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-wait"
                    >
                        {isSaving ? <><Loader2 className="w-4 h-4 animate-spin" /> Reloading...</> : <>Save & Connect</>}
                    </button>
                </form>
                 <button
                    type="button"
                    onClick={handleClearConfig}
                    className="w-full py-2 bg-[#27272a] hover:bg-[#3f3f46] text-[#a1a1aa] hover:text-white font-medium rounded-lg transition-all flex items-center justify-center gap-2 text-sm"
                >
                    <RotateCcw className="w-3 h-3" /> Reset Configuration
                </button>
            </div>
        ) : (
            <div className="animate-fadeIn">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-[#a1a1aa] mb-1.5">Email Address</label>
                        <div className="relative">
                        <Mail className="absolute left-3 top-3 w-4 h-4 text-[#52525b]" />
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 bg-[#121212] border border-[#3f3f46] rounded-lg text-white placeholder-[#52525b] focus:outline-none focus:border-[#3ECF8E] focus:ring-1 focus:ring-[#3ECF8E] transition-all"
                            placeholder="you@company.com"
                        />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-[#a1a1aa] mb-1.5">Password</label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-3 w-4 h-4 text-[#52525b]" />
                            <input
                                type={showPassword ? "text" : "password"}
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full pl-10 pr-12 py-2.5 bg-[#121212] border border-[#3f3f46] rounded-lg text-white placeholder-[#52525b] focus:outline-none focus:border-[#3ECF8E] focus:ring-1 focus:ring-[#3ECF8E] transition-all"
                                placeholder="••••••••"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-3 text-[#52525b] hover:text-[#a1a1aa] transition-colors"
                            >
                                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-2.5 bg-[#3ECF8E] hover:bg-[#34b27b] text-[#121212] font-bold rounded-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : (isSignUp ? <>Sign Up <UserPlus className="w-4 h-4" /></> : <>Sign In <ArrowRight className="w-4 h-4" /></>)}
                    </button>
                </form>
                <div className="mt-6 text-center">
                    <button
                        onClick={() => { setIsSignUp(!isSignUp); setMessage(null); }}
                        className="text-sm text-[#a1a1aa] hover:text-[#3ECF8E] transition-colors"
                    >
                        {isSignUp ? "Already have an account? Sign In" : "Don't have an account? Sign Up"}
                    </button>
                </div>
            </div>
        )}
        
        <div className="mt-6 text-center text-xs text-[#52525b]">
          Secured by Supabase Auth
        </div>
      </div>
    </div>
  );
};