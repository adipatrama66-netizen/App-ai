import React from 'react';
import {
  ArrowRight,
  Clapperboard,
  Gauge,
  ImageUp,
  Play,
  Ratio,
  ShieldCheck,
  Sparkles,
  Video,
  Workflow,
} from 'lucide-react';
import { MotionLogo } from './MotionLogo';

interface LandingPageProps {
  onStart: () => void;
}

const STEPS = [
  {
    icon: ImageUp,
    title: 'Upload Character Image',
    desc: 'Masukkan foto karakter atau tempel link URL. Rasio gambar terdeteksi otomatis.',
  },
  {
    icon: Video,
    title: 'Pilih Driver Video',
    desc: 'Video referensi menentukan gerakan yang akan ditransfer ke karakter kamu.',
  },
  {
    icon: Sparkles,
    title: 'Generate',
    desc: 'Kling Motion Control merender video sinematik dalam beberapa menit.',
  },
];

const MODELS = [
  { name: 'Kling 3.0 Pro', tag: 'High-definition', max: '15s' },
  { name: 'Kling 3.0 Standard', tag: 'Next-gen', max: '15s' },
  { name: 'Kling 2.6 Pro', tag: 'High dynamic', max: '10s' },
  { name: 'Kling 2.6 Standard', tag: 'Efficient', max: '10s' },
];

const FEATURES = [
  {
    icon: Ratio,
    title: 'Auto-Match Ratio',
    desc: 'Rasio video mengikuti gambar referensi: portrait, landscape, atau square.',
  },
  {
    icon: Gauge,
    title: 'Kontrol Penuh',
    desc: 'Atur durasi, resolusi hingga 1080p, dan frame rate 24 atau 30 fps.',
  },
  {
    icon: Clapperboard,
    title: 'Cinematic Prompt',
    desc: 'Preset prompt siap pakai untuk menjaga identitas subjek dan pencahayaan.',
  },
  {
    icon: ShieldCheck,
    title: 'Direct Engine',
    desc: 'Binary streaming langsung ke workflow API, tanpa penyimpanan perantara.',
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({ onStart }) => {
  return (
    <div
      id="landing-page"
      className="w-full min-h-screen bg-[#07070a] text-zinc-100 selection:bg-purple-600"
    >
      {/* NAV */}
      <header className="sticky top-0 z-30 w-full border-b border-zinc-900/80 bg-[#07070a]/85 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <MotionLogo size="sm" />
          <button
            id="btn-nav-start"
            type="button"
            onClick={onStart}
            className="flex items-center gap-1.5 rounded-full border border-purple-500/40 bg-purple-950/50 px-4 py-2 text-xs font-bold uppercase tracking-wider text-purple-200 transition-all hover:bg-purple-900/60 active:scale-95"
          >
            Buka Tools
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        {/* HERO */}
        <section className="flex flex-col gap-10 pt-12 pb-16 lg:flex-row lg:items-center lg:gap-14 lg:pt-20 lg:pb-24">
          <div className="flex flex-1 flex-col items-start gap-6">
            <span className="flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/60 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-zinc-400">
              <Workflow className="h-3.5 w-3.5 text-purple-400" />
              Kling Motion Control
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
            </span>

            <h1 className="text-pretty text-4xl font-black uppercase leading-[0.95] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Pindahkan gerakan
              <span className="block bg-gradient-to-r from-purple-400 via-indigo-300 to-blue-400 bg-clip-text text-transparent">
                ke karakter kamu
              </span>
            </h1>

            <p className="max-w-md text-pretty text-sm leading-relaxed text-zinc-400 sm:text-base">
              Satu gambar karakter, satu video referensi. TOOLS MOTION mentransfer gerakan secara
              sinematik dengan identitas subjek, warna, dan komposisi yang tetap konsisten.
            </p>

            <div className="flex w-full flex-col gap-3 pt-1 sm:w-auto sm:flex-row sm:items-center">
              <button
                id="btn-hero-start"
                type="button"
                onClick={onStart}
                className="glow-purple flex h-13 items-center justify-center gap-2.5 rounded-[20px] bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 px-7 text-base font-black uppercase tracking-wider text-white transition-all hover:from-purple-500 hover:to-blue-500 active:scale-[0.98]"
              >
                <Sparkles className="h-5 w-5 text-purple-200" />
                Mulai Generate
              </button>
              <a
                href="#cara-kerja"
                className="flex h-13 items-center justify-center gap-2 rounded-[20px] border border-zinc-800 bg-zinc-900/50 px-6 text-sm font-bold uppercase tracking-wider text-zinc-300 transition-colors hover:border-zinc-700 hover:text-white"
              >
                <Play className="h-4 w-4 text-zinc-500" />
                Cara Kerja
              </a>
            </div>

            <dl className="flex flex-wrap gap-x-8 gap-y-3 pt-4">
              {[
                ['4', 'Model Kling'],
                ['15s', 'Durasi maks'],
                ['1080p', 'Resolusi'],
              ].map(([value, label]) => (
                <div key={label} className="flex flex-col">
                  <dt className="font-mono text-xl font-black text-white">{value}</dt>
                  <dd className="text-[11px] uppercase tracking-wider text-zinc-500">{label}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* HERO VISUAL */}
          <div className="relative flex-1">
            <div className="glow-ambient relative mx-auto aspect-[9/16] w-full max-w-[300px] overflow-hidden rounded-[28px] border border-zinc-800 bg-zinc-950 lg:max-w-[340px]">
              <img
                src="/hero-motion.png"
                alt="Silhouette penari dengan jejak cahaya gerakan sebagai contoh hasil motion transfer"
                className="h-full w-full object-cover opacity-90"
              />
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-[#07070a] via-[#07070a]/80 to-transparent px-4 pb-4 pt-10">
                <span className="rounded-lg border border-purple-500/30 bg-purple-950/70 px-2 py-1 font-mono text-[10px] font-bold text-purple-300">
                  9:16 · 24FPS
                </span>
                <span className="rounded-lg border border-zinc-700 bg-zinc-900/80 px-2 py-1 font-mono text-[10px] font-bold text-zinc-300">
                  KLING 3.0 PRO
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* CARA KERJA */}
        <section id="cara-kerja" className="scroll-mt-20 border-t border-zinc-900 py-14">
          <h2 className="text-xs font-bold uppercase tracking-[0.22em] text-zinc-500">
            Cara kerja
          </h2>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {STEPS.map((step, i) => (
              <div
                key={step.title}
                className="flex flex-col gap-3 rounded-[20px] border border-zinc-800/80 bg-zinc-900/40 p-5 backdrop-blur-md"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-purple-500/30 bg-purple-950/50">
                    <step.icon className="h-4 w-4 text-purple-300" />
                  </span>
                  <span className="font-mono text-xs text-zinc-600">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                </div>
                <h3 className="text-sm font-bold uppercase tracking-wide text-white">
                  {step.title}
                </h3>
                <p className="text-xs leading-relaxed text-zinc-400">{step.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* MODEL */}
        <section className="border-t border-zinc-900 py-14">
          <h2 className="text-xs font-bold uppercase tracking-[0.22em] text-zinc-500">
            Model tersedia
          </h2>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {MODELS.map((model) => (
              <li
                key={model.name}
                className="flex items-center justify-between gap-4 rounded-[18px] border border-zinc-800/80 bg-zinc-900/30 px-5 py-4"
              >
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-bold text-white">{model.name}</span>
                  <span className="text-[11px] uppercase tracking-wider text-zinc-500">
                    {model.tag}
                  </span>
                </div>
                <span className="rounded-lg border border-zinc-700 bg-zinc-950/70 px-2.5 py-1 font-mono text-[11px] font-bold text-zinc-300">
                  {model.max}
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* FITUR */}
        <section className="border-t border-zinc-900 py-14">
          <h2 className="text-xs font-bold uppercase tracking-[0.22em] text-zinc-500">Fitur</h2>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feature) => (
              <div
                key={feature.title}
                className="flex flex-col gap-3 rounded-[20px] border border-zinc-800/80 bg-zinc-900/30 p-5"
              >
                <feature.icon className="h-5 w-5 text-purple-400" />
                <h3 className="text-sm font-bold text-white">{feature.title}</h3>
                <p className="text-xs leading-relaxed text-zinc-400">{feature.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="border-t border-zinc-900 py-16">
          <div className="glow-ambient flex flex-col items-center gap-5 rounded-[28px] border border-purple-500/20 bg-gradient-to-b from-purple-950/30 to-zinc-950/60 px-6 py-12 text-center">
            <h2 className="text-balance text-2xl font-black uppercase tracking-tight text-white sm:text-3xl">
              Siap bikin motion pertama kamu?
            </h2>
            <p className="max-w-sm text-pretty text-sm leading-relaxed text-zinc-400">
              Tidak perlu setup. Engine sudah terhubung dan siap memproses media kamu.
            </p>
            <button
              id="btn-cta-start"
              type="button"
              onClick={onStart}
              className="glow-purple mt-1 flex h-13 items-center justify-center gap-2.5 rounded-[20px] bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 px-8 text-base font-black uppercase tracking-wider text-white transition-all hover:from-purple-500 hover:to-blue-500 active:scale-[0.98]"
            >
              <Sparkles className="h-5 w-5 text-purple-200" />
              Buka Tools Motion
            </button>
          </div>
        </section>
      </main>

      <footer className="border-t border-zinc-900 py-8">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-2 px-4 text-center sm:px-6">
          <MotionLogo size="sm" />
          <p className="text-[11px] uppercase tracking-wider text-zinc-600">
            Powered by Wireflow Workflow API
          </p>
        </div>
      </footer>
    </div>
  );
};
