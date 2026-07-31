import React from 'react';
import { getGoogleAuthUrl } from '../services/api';
import { ShaderCanvas } from '../components/ShaderCanvas';

const LoginPage: React.FC = () => {
  const handleGoogleLogin = () => {
    window.location.href = getGoogleAuthUrl();
  };

  return (
    <div className="relative min-h-screen bg-[#070B16] text-[#e4e1ed] overflow-hidden flex items-center justify-center font-sans">
      {/* Background WebGL Aurora Shader */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <ShaderCanvas className="absolute inset-0 w-full h-full" />
      </div>

      {/* Grid Overlay */}
      <div className="absolute inset-0 z-10 pointer-events-none grid-overlay"></div>

      {/* Login Card */}
      <main className="relative z-20 w-full max-w-[480px] px-6 sm:px-0">
        <div className="glass-card rounded-2xl shadow-[0_16px_48px_0_rgba(0,0,0,0.5)] p-8 sm:p-10 animate-fade-in">
          {/* Logo & Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-[#8083ff] to-[#03b5d3] mb-4 shadow-[0_0_30px_rgba(192,193,255,0.4)]">
              <span className="material-symbols-outlined text-white text-3xl">mail</span>
            </div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-[#c0c1ff] to-[#4cd7f6] bg-clip-text text-transparent drop-shadow-[0_0_12px_rgba(192,193,255,0.4)] mb-2">
              ReachInbox
            </h1>
            <p className="text-sm text-[#c7c4d7]">
              AI-powered cold email automation platform
            </p>
          </div>

          <div className="space-y-6">
            {/* Google Sign-in Button */}
            <button
              onClick={handleGoogleLogin}
              className="btn-google w-full flex items-center justify-center gap-3 py-3.5 px-6 rounded-xl text-white font-medium text-base shadow-lg cursor-pointer"
            >
              <svg width="20" height="20" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>
          </div>

          <div className="mt-8 text-center">
            <p className="text-xs text-[#908fa0]">
              By continuing, you agree to our{' '}
              <a href="#" className="text-[#c0c1ff] hover:underline">
                Terms of Service
              </a>{' '}
              and{' '}
              <a href="#" className="text-[#c0c1ff] hover:underline">
                Privacy Policy
              </a>
              .
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default LoginPage;
