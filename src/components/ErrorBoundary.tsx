import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { TRANSLATIONS, type AppLang } from '../i18n/translations';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'Unexpected error.',
    };
  }

  override render() {
    if (this.state.hasError) {
      const storedLang =
        typeof window !== 'undefined' && window.localStorage.getItem('arcana_lang') === 'en'
          ? 'en'
          : 'vi';
      const t = TRANSLATIONS[storedLang as AppLang].errors;

      let friendlyMsg = this.state.message;
      if (friendlyMsg.includes('Missing or insufficient permissions')) {
        friendlyMsg = t.boundaryPermMsg;
      }

      return (
        <div className="min-h-screen bg-[#0B101D] text-[#F1EDE4] flex items-center justify-center p-6">
          <div className="arcana-panel max-w-lg w-full rounded-xl p-8 text-center space-y-4">
            <div className="mx-auto w-12 h-12 rounded-full bg-amber-500/15 border border-amber-400/40 flex items-center justify-center text-[#E6C682]">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h2 className="font-display text-xl text-[#E6C682]">{t.boundaryTitle}</h2>
            <p className="text-sm text-[#A8B3CC] leading-relaxed break-words">
              {friendlyMsg}
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.reload();
              }}
              className="arcana-gold-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{t.reload}</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
