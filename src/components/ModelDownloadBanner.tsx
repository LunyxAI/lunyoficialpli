import React from 'react';
import { DownloadCloud, CheckCircle2 } from 'lucide-react';
import { ModelProgressReport } from '../services/webllmService';

interface ModelDownloadBannerProps {
  report: ModelProgressReport | null;
  isReady: boolean;
  modelName: string;
}

export const ModelDownloadBanner: React.FC<ModelDownloadBannerProps> = ({
  report,
  isReady,
  modelName,
}) => {
  if (isReady && !report) {
    return null;
  }

  if (!report && !isReady) {
    return null;
  }

  const percent = report ? Math.round(report.progress * 100) : 0;

  return (
    <div className="w-full bg-black border-b border-zinc-900 px-4 py-2.5 text-xs">
      <div className="max-w-2xl mx-auto flex flex-col gap-2">
        <div className="flex items-center justify-between text-zinc-300">
          <div className="flex items-center gap-2">
            {isReady ? (
              <CheckCircle2 className="w-4 h-4 text-white shrink-0" />
            ) : (
              <DownloadCloud className="w-4 h-4 text-zinc-300 animate-pulse shrink-0" />
            )}
            <span className="font-medium text-white truncate max-w-[220px] sm:max-w-none">
              {isReady ? `${modelName} pronto` : `Carregando ${modelName}...`}
            </span>
          </div>
          <span className="font-mono text-white font-semibold">{percent}%</span>
        </div>

        <div className="w-full h-1 bg-zinc-900 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-zinc-500 via-zinc-200 to-white transition-all duration-300 rounded-full"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>
    </div>
  );
};
