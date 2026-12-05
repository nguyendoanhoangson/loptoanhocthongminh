import React, { useState } from 'react';
import { Lock, LogIn, UserPlus, X } from 'lucide-react';
import { GameProvider, useGame } from './context/GameContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AppSidebar, Navbar } from './components/Navbar';
import { WelcomeView } from './components/WelcomeView';
import { AuthView } from './components/AuthView';
import { HomeView } from './components/HomeView';
import { WorldMapView } from './components/WorldMapView';
import { WorldLevelsView } from './components/WorldLevelsView';
import { QuizView } from './components/QuizView';
import { ResultView } from './components/ResultView';
import { MistakesView } from './components/MistakesView';
import { AnalyticsView } from './components/AnalyticsView';
import { BadgesView } from './components/BadgesView';
import { ProfileView } from './components/ProfileView';
import { SettingsView } from './components/SettingsView';
import { WardrobeView } from './components/WardrobeView';
import { ServersView } from './components/ServersView';
import { ArcadeGamesView } from './components/ArcadeGamesView';
import { ServerBackdrop } from './components/ServerBackdrop';

const MathquizRouter: React.FC = () => {
  const {
    currentPage,
    isAuthReady,
    profile,
    authGateFeature,
    closeAuthGate,
    openAuthPage
  } = useGame();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  if (!isAuthReady) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-100 via-rose-100 to-sky-100 text-slate-900 flex flex-col items-center justify-center gap-3">
        <div className="w-10 h-10 rounded-full border-4 border-amber-500 border-t-transparent animate-spin" />
        <p className="text-sm font-bold text-slate-700">
          Đang khởi tạo thế giới Mathquiz...
        </p>
      </div>
    );
  }

  return (
    <div
      className={`relative min-h-screen transition-colors ${
        profile.theme === 'dark'
          ? 'bg-slate-950 text-slate-50'
          : profile.theme === 'modern'
          ? 'bg-slate-950 text-slate-50'
          : 'bg-sky-50 text-slate-900'
      }`}
    >
      <ServerBackdrop theme={profile.theme} />
      <div className="relative z-10 min-h-screen flex flex-col">
        <Navbar
          isSidebarOpen={isSidebarOpen}
          onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
        />
        <div className="flex flex-1 min-w-0">
          <AppSidebar
            isOpen={isSidebarOpen}
            onClose={() => setIsSidebarOpen(false)}
          />
          <main className="flex-1 min-w-0">
            {currentPage === 'welcome' && <WelcomeView />}
            {currentPage === 'auth' && <AuthView />}
            {currentPage === 'home' && <HomeView />}
            {currentPage === 'map' && <WorldMapView />}
            {currentPage === 'world_levels' && <WorldLevelsView />}
            {currentPage === 'quiz' && <QuizView />}
            {currentPage === 'result' && <ResultView />}
            {currentPage === 'mistakes' && <MistakesView />}
            {currentPage === 'analytics' && <AnalyticsView />}
            {currentPage === 'badges' && <BadgesView />}
            {currentPage === 'wardrobe' && <WardrobeView />}
            {currentPage === 'servers' && <ServersView />}
            {currentPage === 'games' && <ArcadeGamesView />}
            {currentPage === 'profile' && <ProfileView />}
            {currentPage === 'settings' && <SettingsView />}
          </main>
        </div>
      </div>

      {authGateFeature && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-sm p-4"
          onClick={closeAuthGate}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md rounded-3xl border-2 p-6 shadow-2xl space-y-5 ${
              profile.theme === 'light'
                ? 'bg-white border-amber-200 text-slate-900'
                : 'bg-slate-900 border-indigo-400/40 text-slate-50'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-rose-500/15 text-rose-500 flex items-center justify-center shrink-0">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display font-extrabold text-lg">
                    Cần đăng nhập để mở khóa
                  </h2>
                  <p className="text-xs font-semibold text-rose-500">
                    {authGateFeature}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeAuthGate}
                aria-label="Đóng"
                className={`p-2 rounded-xl transition-colors cursor-pointer ${
                  profile.theme === 'light'
                    ? 'bg-slate-100 hover:bg-rose-100 text-slate-600 hover:text-rose-600'
                    : 'bg-slate-800 hover:bg-rose-500/20 text-slate-300 hover:text-rose-400'
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p
              className={`text-sm leading-relaxed ${
                profile.theme === 'light' ? 'text-slate-600' : 'text-slate-300'
              }`}
            >
              Tính năng <span className="font-bold">{authGateFeature}</span> đang được khóa ở Chế độ Khách. Hãy đăng nhập hoặc tạo tài khoản để chơi đầy đủ và lưu tiến trình trên đám mây!
            </p>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={closeAuthGate}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  profile.theme === 'light'
                    ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                }`}
              >
                Để sau
              </button>
              <button
                type="button"
                onClick={() => openAuthPage('register')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-bold transition-colors cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                <span>Đăng ký</span>
              </button>
              <button
                type="button"
                onClick={() => openAuthPage('login')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 hover:brightness-105 text-white text-xs font-bold shadow-md shadow-rose-500/25 transition-all cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>Đăng nhập ngay</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <GameProvider>
        <MathquizRouter />
      </GameProvider>
    </ErrorBoundary>
  );
}
