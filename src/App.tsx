import React, { Suspense, lazy } from 'react';
import * as RRD from 'react-router-dom';
import ErrorBoundary from './components/Layout/ErrorBoundary';
import { Loader2 } from 'lucide-react';
import LayoutShell from './components/Layout/LayoutShell';
import PageTransition from './components/Layout/PageTransition';
import NetworkToast from './components/UI/NetworkToast';
import { ThemeProvider } from './context/ThemeContext';
import { PortfolioProvider } from './context/PortfolioContext';

const { HashRouter, Routes, Route, Navigate } = RRD as any;

const DashboardRoute = lazy(() => import('./pages/dashboard/index'));
const EventRoute = lazy(() => import('./pages/event/index'));
const AiSuiteRoute = lazy(() => import('./pages/ai-suite/index'));
const ShowsRoute = lazy(() => import('./pages/shows/index'));
const ForecastingRoute = lazy(
  () => import('./ai/forecasting/ForecastingDashboard')
);
const VaultRoute = lazy(() => import('./pages/vault/index'));
const BandsRoute = lazy(() => import('./pages/bands/index'));

const LoadingFallback = () => (
  <div className="h-screen w-screen flex items-center justify-center bg-[#020617] text-indigo-400">
    <Loader2 className="w-10 h-10 animate-spin" />
  </div>
);

const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <PortfolioProvider>
          <HashRouter future={{ v7_startTransition: true }}>
            <NetworkToast />
            <LayoutShell>
              <Suspense fallback={<LoadingFallback />}>
                <PageTransition>
                  <Routes>
                    <Route
                      path="/"
                      element={<Navigate to="/dashboard" replace />}
                    />
                    <Route path="/dashboard" element={<DashboardRoute />} />
                    <Route path="/event/:eventName" element={<EventRoute />} />
                    <Route path="/inventory" element={<ShowsRoute />} />
                    <Route path="/bands" element={<BandsRoute />} />
                    <Route path="/intelligence" element={<AiSuiteRoute />} />
                    <Route path="/vault" element={<VaultRoute />} />
                    <Route
                      path="/ai-forecasting"
                      element={<ForecastingRoute />}
                    />
                    <Route
                      path="/ai-forecasting/:eventName"
                      element={<ForecastingRoute />}
                    />
                    <Route
                      path="*"
                      element={<Navigate to="/dashboard" replace />}
                    />
                  </Routes>
                </PageTransition>
              </Suspense>
            </LayoutShell>
          </HashRouter>
        </PortfolioProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
};

export default App;
