import React from 'react';
import { KlingModelConfig, KlingModelId } from '../types';
import { Sparkles, Check, Layers } from 'lucide-react';

interface ModelSelectorProps {
  models: KlingModelConfig[];
  selectedModelId: KlingModelId;
  onSelectModel: (modelId: KlingModelId) => void;
  isApiConnected: boolean;
  disabled?: boolean;
}

export const ModelSelector: React.FC<ModelSelectorProps> = ({
  models,
  selectedModelId,
  onSelectModel,
  disabled = false,
}) => {
  const activeModel = models.find((m) => m.id === selectedModelId) || models[0];

  return (
    <div id="model-selector-section" className="w-full flex flex-col gap-2.5">
      <div className="flex items-center justify-between px-1">
        <span className="text-[11px] font-bold tracking-wider text-zinc-400 uppercase flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-purple-400" />
          KLING MODEL
        </span>
        <span className="text-[10px] font-semibold text-purple-300 bg-purple-950/70 px-2.5 py-0.5 rounded-full border border-purple-500/30 flex items-center gap-1.5 backdrop-blur-sm">
          <Sparkles className="w-2.5 h-2.5 text-purple-400" />
          {activeModel?.name || 'Kling 3.0 Pro'}
        </span>
      </div>

      {/* Grid of 4 Kling models: Kling 3.0 Pro, Kling 3.0 Standard, Kling 2.6 Pro, Kling 2.6 Standard */}
      <div
        id="kling-models-grid"
        className="grid grid-cols-2 gap-2.5"
      >
        {models.map((model) => {
          const isSelected = model.id === selectedModelId;
          const isPro = model.mode === 'pro';

          return (
            <button
              key={model.id}
              id={`model-btn-${model.id}`}
              type="button"
              onClick={() => onSelectModel(model.id)}
              disabled={disabled}
              className={`p-3.5 rounded-[20px] transition-all flex flex-col justify-between gap-2 border text-left backdrop-blur-md relative cursor-pointer active:scale-[0.98] ${
                isSelected
                  ? 'bg-gradient-to-br from-purple-900/80 via-indigo-900/70 to-purple-950/80 border-purple-500/80 text-white shadow-lg glow-purple ring-1 ring-purple-500/50'
                  : 'bg-zinc-900/60 hover:bg-zinc-800/70 border-zinc-800/80 text-zinc-300 hover:text-white hover:border-zinc-700'
              }`}
            >
              <div className="w-full flex items-start justify-between gap-1.5">
                <span className="text-[13px] font-bold tracking-tight text-white leading-tight">
                  {model.name}
                </span>
                {isSelected ? (
                  <span className="w-4 h-4 rounded-full bg-purple-500 flex items-center justify-center text-white shrink-0 shadow-sm">
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </span>
                ) : (
                  <span className="w-4 h-4 rounded-full border border-zinc-700 shrink-0" />
                )}
              </div>

              <div className="flex items-center gap-1.5 text-[10px]">
                <span
                  className={`px-1.5 py-0.5 rounded-md font-bold text-[9px] uppercase tracking-wider ${
                    isPro
                      ? isSelected
                        ? 'bg-purple-500/30 text-purple-200 border border-purple-400/40'
                        : 'bg-purple-950/50 text-purple-300 border border-purple-800/40'
                      : isSelected
                      ? 'bg-blue-500/30 text-blue-200 border border-blue-400/40'
                      : 'bg-zinc-800 text-zinc-400 border border-zinc-700/60'
                  }`}
                >
                  {isPro ? 'Pro Quality' : 'Standard'}
                </span>
                <span className="text-zinc-500 font-mono text-[10px]">
                  {model.version}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

