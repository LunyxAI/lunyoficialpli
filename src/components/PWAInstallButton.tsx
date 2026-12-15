import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        onClick={install}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-300 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 hover:text-white hover:border-zinc-700 transition-colors whitespace-nowrap"
        aria-label="Instalar Lunyx 2.0 no celular"
      >
        <Download className="w-3.5 h-3.5 text-zinc-400" />
        <span>Instalar App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          onClick={() => setShowIOSGuide(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-300 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 hover:text-white hover:border-zinc-700 transition-colors whitespace-nowrap"
          aria-label="Instalar no iPhone"
        >
          <Smartphone className="w-3.5 h-3.5 text-zinc-400" />
          <span>Instalar no iPhone</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="w-full max-w-sm rounded-2xl bg-black border border-zinc-800 p-6 shadow-2xl text-left">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-900">
                <h3 className="text-base font-semibold text-white">Instalar no iPhone / iPad</h3>
                <button
                  onClick={() => setShowIOSGuide(false)}
                  className="p-1 rounded-lg text-zinc-500 hover:text-white hover:bg-zinc-900"
                  aria-label="Fechar"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <ol className="mt-4 space-y-3 text-sm text-zinc-300">
                <li className="flex items-start gap-2">
                  <span className="flex items-center justify-center w-5 h-5 rounded-full bg-zinc-900 border border-zinc-700 text-white text-xs font-bold shrink-0 mt-0.5">1</span>
                  <span>Toque no botão <strong>Compartilhar</strong> (ícone com quadrado e seta) na barra do Safari.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="flex items-center justify-center w-5 h-5 rounded-full bg-zinc-900 border border-zinc-700 text-white text-xs font-bold shrink-0 mt-0.5">2</span>
                  <span>Role para baixo e toque em <strong>Adicionar à Tela de Início</strong>.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="flex items-center justify-center w-5 h-5 rounded-full bg-zinc-900 border border-zinc-700 text-white text-xs font-bold shrink-0 mt-0.5">3</span>
                  <span>Toque em <strong>Adicionar</strong>. O Lunyx 2.0 abrirá em tela cheia como app offline!</span>
                </li>
              </ol>
              <button
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 w-full py-2.5 rounded-xl bg-white text-black text-sm font-semibold hover:bg-zinc-200 transition-colors"
              >
                Entendi
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
