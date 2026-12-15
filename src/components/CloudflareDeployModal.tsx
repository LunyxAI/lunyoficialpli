import React, { useState } from 'react';
import { X, Check, Copy, ExternalLink, ShieldCheck, Sparkles, FolderUp, GitBranch } from 'lucide-react';

interface CloudflareDeployModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CloudflareDeployModal: React.FC<CloudflareDeployModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'direct' | 'github'>('direct');

  if (!isOpen) return null;

  const copyText = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-sm">
      <div className="w-full max-w-2xl max-h-[92vh] bg-black border border-zinc-800 rounded-2xl flex flex-col shadow-2xl text-zinc-100 overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-zinc-900 flex items-center justify-between bg-black">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-white">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white">Publicar no Cloudflare Pages (100% Grátis)</h2>
              <p className="text-xs text-zinc-400 mt-0.5">Sua IA com link público e seguro</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-500 hover:text-white hover:bg-zinc-900 transition-colors"
            aria-label="Fechar guia de publicação"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selector */}
        <div className="px-4 sm:px-6 pt-4 pb-1 border-b border-zinc-900 bg-zinc-950/40 flex gap-2">
          <button
            onClick={() => setActiveTab('direct')}
            className={`flex items-center gap-1.5 pb-2.5 px-2 text-xs font-semibold border-b-2 transition-all ${
              activeTab === 'direct'
                ? 'border-white text-white'
                : 'border-transparent text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <FolderUp className="w-3.5 h-3.5" />
            <span>Método 1: Envio Direto da Pasta dist</span>
          </button>

          <button
            onClick={() => setActiveTab('github')}
            className={`flex items-center gap-1.5 pb-2.5 px-2 text-xs font-semibold border-b-2 transition-all ${
              activeTab === 'github'
                ? 'border-white text-white'
                : 'border-transparent text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <GitBranch className="w-3.5 h-3.5" />
            <span>Método 2: Conectar com GitHub</span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 text-xs sm:text-sm">
          {/* Free Tier Callout */}
          <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-300 flex items-start gap-2.5">
            <ShieldCheck className="w-5 h-5 shrink-0 text-white mt-0.5" />
            <div>
              <p className="font-semibold text-white">Por que o Cloudflare Pages é 100% Gratuito?</p>
              <p className="text-zinc-400 text-xs mt-1 leading-relaxed">
                A IA Lunyx 2.0 é executada diretamente no chip/navegador do próprio visitante (via WebGPU).
                O Cloudflare só precisa entregar os arquivos HTML e JS estáticos — o que tem <strong>tráfego ilimitado gratuito</strong> no plano grátis!
              </p>
            </div>
          </div>

          {activeTab === 'direct' ? (
            <div className="space-y-4">
              <h3 className="font-bold text-white text-sm">Passo a Passo no Cloudflare:</h3>

              <div className="space-y-3">
                <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-900 flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-zinc-900 border border-zinc-700 text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">1</span>
                  <div className="space-y-1">
                    <p className="font-semibold text-zinc-200">Abra o painel Cloudflare</p>
                    <p className="text-zinc-400 text-xs">
                      Acesse <a href="https://dash.cloudflare.com/" target="_blank" rel="noreferrer" className="text-white underline inline-flex items-center gap-1">dash.cloudflare.com <ExternalLink className="w-3 h-3" /></a> com a sua conta.
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-900 flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-zinc-900 border border-zinc-700 text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">2</span>
                  <div className="space-y-1">
                    <p className="font-semibold text-zinc-200">Acesse Workers e Pages</p>
                    <p className="text-zinc-400 text-xs">
                      No menu esquerdo, vá em <strong>Compute (Workers)</strong> &gt; <strong>Workers e Pages</strong> &gt; <strong>Criar aplicativo</strong> &gt; aba <strong>Pages</strong>.
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-900 flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-zinc-900 border border-zinc-700 text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">3</span>
                  <div className="space-y-1">
                    <p className="font-semibold text-zinc-200">Carregar recursos (Upload assets)</p>
                    <p className="text-zinc-400 text-xs">
                      Dê um nome para seu projeto (ex: <code className="text-zinc-200 font-mono">lunyx-ia</code>) e envie os arquivos da pasta gerada <code className="text-zinc-200 font-mono">dist</code>!
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-900 flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-zinc-900 border border-zinc-700 text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">4</span>
                  <div className="space-y-1">
                    <p className="font-semibold text-zinc-200">Pronto! Link público ativo</p>
                    <p className="text-zinc-400 text-xs">
                      Em poucos segundos o link gratuito fica online (ex: <code className="text-white font-mono">https://lunyx-ia.pages.dev</code>) pronto para qualquer celular abrir!
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <h3 className="font-bold text-white text-sm">Configuração com GitHub:</h3>
              <p className="text-zinc-400 text-xs">
                Ao conectar seu repositório no Cloudflare Pages:
              </p>

              <div className="space-y-2">
                <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-900 flex items-center justify-between">
                  <div>
                    <span className="text-[11px] text-zinc-500 uppercase font-semibold block font-mono">Framework Preset</span>
                    <span className="font-mono text-white text-xs font-bold">Vite</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-900 flex items-center justify-between">
                  <div>
                    <span className="text-[11px] text-zinc-500 uppercase font-semibold block font-mono">Build Command</span>
                    <span className="font-mono text-zinc-200 text-xs">npm run build</span>
                  </div>
                  <button
                    onClick={() => copyText('build', 'npm run build')}
                    className="p-1.5 rounded-lg text-zinc-500 hover:text-white hover:bg-zinc-900 transition-colors"
                    aria-label="Copiar comando de compilação"
                  >
                    {copiedKey === 'build' ? <Check className="w-4 h-4 text-white" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>

                <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-900 flex items-center justify-between">
                  <div>
                    <span className="text-[11px] text-zinc-500 uppercase font-semibold block font-mono">Output Directory</span>
                    <span className="font-mono text-zinc-200 text-xs">dist</span>
                  </div>
                  <button
                    onClick={() => copyText('dist', 'dist')}
                    className="p-1.5 rounded-lg text-zinc-500 hover:text-white hover:bg-zinc-900 transition-colors"
                    aria-label="Copiar diretório de saída"
                  >
                    {copiedKey === 'dist' ? <Check className="w-4 h-4 text-white" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-zinc-900 flex items-center justify-between bg-black text-xs">
          <a
            href="https://dash.cloudflare.com/"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 text-zinc-300 hover:text-white font-medium underline"
          >
            <span>Ir para dash.cloudflare.com</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-white hover:bg-zinc-200 text-black font-semibold transition-colors"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
