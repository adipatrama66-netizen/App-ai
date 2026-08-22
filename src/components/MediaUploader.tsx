import React, { useRef, useState, useEffect } from 'react';
import {
  Image as ImageIcon,
  Video,
  X,
  Sparkles,
  Link as LinkIcon,
  UploadCloud,
  CheckCircle2,
  ExternalLink,
  Clipboard,
  Zap,
  Info,
  FileVideo,
  AlertCircle,
  FileImage,
} from 'lucide-react';
import { MediaItemValue } from '../types';
import { normalizeMediaUrl } from '../utils/urlHelper';

interface MediaUploaderProps {
  imageState: MediaItemValue;
  videoState: MediaItemValue;
  onImageChange: (state: MediaItemValue) => void;
  onVideoChange: (state: MediaItemValue) => void;
  disabled?: boolean;
}

function formatFileSize(bytes?: number): string {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

export const MediaUploader: React.FC<MediaUploaderProps> = ({
  imageState,
  videoState,
  onImageChange,
  onVideoChange,
  disabled = false,
}) => {
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const [imageUrlInput, setImageUrlInput] = useState<string>(
    imageState.mode === 'url' && imageState.url ? imageState.url : ''
  );
  const [videoUrlInput, setVideoUrlInput] = useState<string>(
    videoState.mode === 'url' && videoState.url ? videoState.url : ''
  );

  const [imageError, setImageError] = useState<boolean>(false);
  const [videoError, setVideoError] = useState<boolean>(false);

  // Sync text inputs if state changed externally
  useEffect(() => {
    if (imageState.mode === 'url' && imageState.url) {
      setImageUrlInput(imageState.url);
    }
    setImageError(false);
  }, [imageState.url, imageState.mode, imageState.previewUrl]);

  useEffect(() => {
    if (videoState.mode === 'url' && videoState.url) {
      setVideoUrlInput(videoState.url);
    }
    setVideoError(false);
  }, [videoState.url, videoState.mode, videoState.previewUrl]);

  // Clean up blob URLs when component unmounts to prevent memory leaks
  useEffect(() => {
    return () => {
      if (imageState.previewUrl && imageState.previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(imageState.previewUrl);
      }
      if (videoState.previewUrl && videoState.previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(videoState.previewUrl);
      }
    };
  }, []);

  // 1. IMAGE FILE SELECTION
  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (imageState.previewUrl && imageState.previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(imageState.previewUrl);
    }

    const objectUrl = URL.createObjectURL(file);
    setImageError(false);

    onImageChange({
      file,
      url: null,
      previewUrl: objectUrl,
      fileName: file.name,
      fileSize: file.size,
      mode: 'file',
    });

    e.target.value = '';
  };

  // 2. VIDEO FILE SELECTION
  const handleVideoFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (videoState.previewUrl && videoState.previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(videoState.previewUrl);
    }

    const objectUrl = URL.createObjectURL(file);
    setVideoError(false);

    onVideoChange({
      file,
      url: null,
      previewUrl: objectUrl,
      fileName: file.name,
      fileSize: file.size,
      mode: 'file',
    });

    e.target.value = '';
  };

  // 3. IMAGE URL HANDLER
  const handleImageUrlChange = (rawUrl: string) => {
    setImageUrlInput(rawUrl);
    setImageError(false);

    if (imageState.previewUrl && imageState.previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(imageState.previewUrl);
    }

    if (!rawUrl.trim()) {
      onImageChange({
        file: null,
        url: null,
        previewUrl: null,
        mode: 'url',
      });
      return;
    }

    const normalized = normalizeMediaUrl(rawUrl, 'image');
    onImageChange({
      file: null,
      url: normalized,
      previewUrl: normalized,
      mode: 'url',
    });
  };

  // 4. VIDEO URL HANDLER
  const handleVideoUrlChange = (rawUrl: string) => {
    setVideoUrlInput(rawUrl);
    setVideoError(false);

    if (videoState.previewUrl && videoState.previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(videoState.previewUrl);
    }

    if (!rawUrl.trim()) {
      onVideoChange({
        file: null,
        url: null,
        previewUrl: null,
        mode: 'url',
      });
      return;
    }

    const normalized = normalizeMediaUrl(rawUrl, 'video');
    onVideoChange({
      file: null,
      url: normalized,
      previewUrl: normalized,
      mode: 'url',
    });
  };

  // Switch image mode
  const switchImageMode = (newMode: 'file' | 'url') => {
    if (newMode === imageState.mode) return;
    setImageError(false);
    if (imageState.previewUrl && imageState.previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(imageState.previewUrl);
    }
    onImageChange({
      file: null,
      url: newMode === 'url' ? imageUrlInput : null,
      previewUrl: newMode === 'url' && imageUrlInput ? normalizeMediaUrl(imageUrlInput, 'image') : null,
      mode: newMode,
    });
  };

  // Switch video mode
  const switchVideoMode = (newMode: 'file' | 'url') => {
    if (newMode === videoState.mode) return;
    setVideoError(false);
    if (videoState.previewUrl && videoState.previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(videoState.previewUrl);
    }
    onVideoChange({
      file: null,
      url: newMode === 'url' ? videoUrlInput : null,
      previewUrl: newMode === 'url' && videoUrlInput ? normalizeMediaUrl(videoUrlInput, 'video') : null,
      mode: newMode,
    });
  };

  // Clipboard paste helpers
  const handlePasteImage = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) handleImageUrlChange(text);
    } catch {
      // ignore
    }
  };

  const handlePasteVideo = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) handleVideoUrlChange(text);
    } catch {
      // ignore
    }
  };

  const handleLoadCinematicSample = () => {
    if (disabled) return;
    const sampleImg = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=1000&auto=format&fit=crop';
    const sampleVid = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4';
    
    onImageChange({
      file: null,
      url: sampleImg,
      previewUrl: sampleImg,
      fileName: 'cinematic_character_reference.jpg',
      mode: 'url',
    });
    setImageUrlInput(sampleImg);
    setImageError(false);

    onVideoChange({
      file: null,
      url: sampleVid,
      previewUrl: sampleVid,
      fileName: 'cinematic_driver_motion.mp4',
      mode: 'url',
    });
    setVideoUrlInput(sampleVid);
    setVideoError(false);
  };

  const isVideoLarge = Boolean(videoState.fileSize && videoState.fileSize > 10 * 1024 * 1024);
  const isImageLarge = Boolean(imageState.fileSize && imageState.fileSize > 10 * 1024 * 1024);

  return (
    <div className="w-full flex flex-col gap-3">
      {/* QUICK SAMPLE LOADER */}
      <div className="flex items-center justify-between px-1 text-xs">
        <span className="text-[11px] font-semibold text-zinc-400">
          Source Media Reference
        </span>
        <button
          id="btn-load-cinematic-sample"
          type="button"
          onClick={handleLoadCinematicSample}
          disabled={disabled}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-purple-950/60 hover:bg-purple-900/60 border border-purple-500/30 text-[11px] font-medium text-purple-300 transition-all cursor-pointer active:scale-95"
        >
          <Sparkles className="w-3 h-3 text-purple-400" />
          <span>Load Cinematic Sample</span>
        </button>
      </div>

      <div id="media-uploader-container" className="grid grid-cols-1 md:grid-cols-2 gap-3.5 w-full">
        {/* =========================================
            1. CHARACTER IMAGE CARD
            ========================================= */}
        <div className="flex flex-col gap-2 p-3 rounded-[22px] bg-zinc-900/50 border border-purple-500/20 backdrop-blur-md">
          {/* Header & Mode Switcher */}
          <div className="flex items-center justify-between gap-2 px-1">
            <span className="text-[11px] font-bold tracking-wider text-purple-300 flex items-center gap-1.5 uppercase">
              <ImageIcon className="w-3.5 h-3.5 text-purple-400" />
              CHARACTER IMAGE
            </span>

            {/* Mode Switcher */}
            <div className="flex items-center p-0.5 rounded-lg bg-zinc-950/80 border border-zinc-800 text-[10px]">
              <button
                id="btn-mode-image-file"
                type="button"
                onClick={() => switchImageMode('file')}
                disabled={disabled}
                className={`flex items-center gap-1 px-2 py-0.5 rounded-md font-semibold transition-all cursor-pointer ${
                  imageState.mode === 'file'
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <UploadCloud className="w-2.5 h-2.5" />
                <span>Upload File</span>
              </button>
              <button
                id="btn-mode-image-url"
                type="button"
                onClick={() => switchImageMode('url')}
                disabled={disabled}
                className={`flex items-center gap-1 px-2 py-0.5 rounded-md font-semibold transition-all cursor-pointer ${
                  imageState.mode === 'url'
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <LinkIcon className="w-2.5 h-2.5" />
                <span>Tautan URL</span>
              </button>
            </div>
          </div>

          {/* Hidden File Input */}
          <input
            id="image-file-input"
            ref={imageInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleImageFile}
            disabled={disabled}
          />

          {/* Mode Content */}
          {imageState.mode === 'file' ? (
            imageState.previewUrl ? (
              /* Preview for File Mode */
              <div
                id="image-preview-box"
                className="relative h-44 w-full rounded-[18px] overflow-hidden border border-purple-500/40 bg-zinc-950/80 shadow-lg glow-purple flex items-center justify-center group"
              >
                {!imageError ? (
                  <img
                    src={imageState.previewUrl}
                    alt="Character Source"
                    className="w-full h-full object-cover"
                    onError={() => setImageError(true)}
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center gap-1.5 p-4 text-center">
                    <FileImage className="w-8 h-8 text-purple-400" />
                    <span className="text-xs font-semibold text-zinc-200 truncate max-w-[200px]">
                      {imageState.fileName || 'Image File'}
                    </span>
                    <span className="text-[10px] text-emerald-400 font-mono">
                      ✓ Gambar siap dikirim
                    </span>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/30 pointer-events-none" />

                <div className="absolute bottom-2.5 left-2.5 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/80 backdrop-blur-md border border-white/15 text-[10px] font-medium text-purple-300 pointer-events-none">
                  {isImageLarge ? (
                    <Zap className="w-3 h-3 text-amber-400" />
                  ) : (
                    <Sparkles className="w-3 h-3 text-purple-400" />
                  )}
                  <span>
                    {imageState.fileSize
                      ? `${imageState.fileName || 'FILE'} (${formatFileSize(imageState.fileSize)})`
                      : 'DIRECT IMAGE'}
                  </span>
                </div>

                <button
                  id="btn-remove-image"
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (imageState.previewUrl && imageState.previewUrl.startsWith('blob:')) {
                      URL.revokeObjectURL(imageState.previewUrl);
                    }
                    setImageError(false);
                    onImageChange({
                      file: null,
                      url: null,
                      previewUrl: null,
                      mode: 'file',
                    });
                  }}
                  disabled={disabled}
                  className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-black/70 hover:bg-red-500/80 border border-white/20 flex items-center justify-center text-white transition-all backdrop-blur-sm active:scale-95 cursor-pointer"
                  aria-label="Hapus gambar"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              /* Upload Area */
              <button
                id="btn-upload-image"
                type="button"
                onClick={() => imageInputRef.current?.click()}
                disabled={disabled}
                className="h-44 w-full rounded-[18px] border border-dashed border-purple-500/40 hover:border-purple-400 bg-zinc-950/40 hover:bg-purple-950/20 active:scale-[0.98] transition-all flex flex-col items-center justify-center gap-1.5 text-zinc-300 hover:text-white backdrop-blur-md group cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 group-hover:scale-110 group-hover:bg-purple-500/20 transition-transform">
                  <UploadCloud className="w-5 h-5" />
                </div>
                <span className="text-xs font-semibold tracking-wider text-purple-200">
                  + Upload Gambar Langsung
                </span>
                <span className="text-[10px] text-zinc-400 font-mono">
                  Mendukung JPG, PNG, WEBP (FormData streaming)
                </span>
              </button>
            )
          ) : (
            /* URL Mode */
            <div className="flex flex-col gap-2">
              <div className="relative flex items-center">
                <input
                  id="input-image-url"
                  type="text"
                  value={imageUrlInput}
                  onChange={(e) => handleImageUrlChange(e.target.value)}
                  placeholder="Tempel link Google Drive / URL Gambar..."
                  disabled={disabled}
                  className="w-full pl-8 pr-16 py-2 text-xs rounded-xl bg-zinc-950/90 border border-purple-500/30 focus:border-purple-400 text-zinc-100 placeholder:text-zinc-600 outline-none transition-colors"
                />
                <LinkIcon className="w-3.5 h-3.5 text-purple-400 absolute left-2.5 pointer-events-none" />

                <div className="absolute right-1.5 flex items-center gap-1">
                  {imageUrlInput ? (
                    <button
                      type="button"
                      onClick={() => handleImageUrlChange('')}
                      className="p-1 rounded-md text-zinc-400 hover:text-red-400 hover:bg-white/5"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handlePasteImage}
                      title="Paste dari clipboard"
                      className="flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] bg-purple-500/20 text-purple-300 hover:bg-purple-500/30 border border-purple-500/30"
                    >
                      <Clipboard className="w-2.5 h-2.5" />
                      <span>Paste</span>
                    </button>
                  )}
                </div>
              </div>

              {/* URL Preview Box */}
              {imageState.previewUrl ? (
                <div className="relative h-32 w-full rounded-[14px] overflow-hidden border border-purple-500/40 bg-zinc-950/80 shadow-md flex items-center justify-center group">
                  {!imageError ? (
                    <img
                      src={imageState.previewUrl}
                      alt="Character URL Preview"
                      className="w-full h-full object-cover"
                      onError={() => setImageError(true)}
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center gap-1 p-3 text-center">
                      <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                      <span className="text-[11px] font-semibold text-zinc-200">
                        URL Gambar Terhubung
                      </span>
                      <span className="text-[9px] text-zinc-400 truncate max-w-[200px]">
                        {imageUrlInput}
                      </span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20 pointer-events-none" />
                  <div className="absolute bottom-2 left-2 flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-[9px] font-mono text-emerald-300">
                    <CheckCircle2 className="w-2.5 h-2.5 text-emerald-400" />
                    <span>LINK AKTIF</span>
                  </div>
                </div>
              ) : (
                <div className="h-32 w-full rounded-[14px] border border-dashed border-zinc-800 bg-zinc-950/30 flex flex-col items-center justify-center gap-1 text-zinc-500 text-[11px] p-2 text-center">
                  <ExternalLink className="w-4 h-4 text-purple-400/50" />
                  <span>Mendukung tautan Google Drive, Dropbox, atau link gambar publik.</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* =========================================
            2. DRIVER / REFERENCE VIDEO CARD
            ========================================= */}
        <div className="flex flex-col gap-2 p-3 rounded-[22px] bg-zinc-900/50 border border-blue-500/20 backdrop-blur-md">
          {/* Header & Mode Switcher */}
          <div className="flex items-center justify-between gap-2 px-1">
            <span className="text-[11px] font-bold tracking-wider text-blue-300 flex items-center gap-1.5 uppercase">
              <Video className="w-3.5 h-3.5 text-blue-400" />
              DRIVER / REFERENCE VIDEO
            </span>

            {/* Mode Switcher */}
            <div className="flex items-center p-0.5 rounded-lg bg-zinc-950/80 border border-zinc-800 text-[10px]">
              <button
                id="btn-mode-video-file"
                type="button"
                onClick={() => switchVideoMode('file')}
                disabled={disabled}
                className={`flex items-center gap-1 px-2 py-0.5 rounded-md font-semibold transition-all cursor-pointer ${
                  videoState.mode === 'file'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <UploadCloud className="w-2.5 h-2.5" />
                <span>Upload File</span>
              </button>
              <button
                id="btn-mode-video-url"
                type="button"
                onClick={() => switchVideoMode('url')}
                disabled={disabled}
                className={`flex items-center gap-1 px-2 py-0.5 rounded-md font-semibold transition-all cursor-pointer ${
                  videoState.mode === 'url'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <LinkIcon className="w-2.5 h-2.5" />
                <span>Tautan URL</span>
              </button>
            </div>
          </div>

          {/* Hidden File Input */}
          <input
            id="video-file-input"
            ref={videoInputRef}
            type="file"
            accept="video/*"
            className="hidden"
            onChange={handleVideoFile}
            disabled={disabled}
          />

          {/* Mode Content */}
          {videoState.mode === 'file' ? (
            videoState.previewUrl ? (
              /* Preview for File Mode */
              <div
                id="video-preview-box"
                className="relative h-44 w-full rounded-[18px] overflow-hidden border border-blue-500/40 bg-zinc-950/80 shadow-lg glow-blue flex items-center justify-center group"
              >
                {!videoError && videoState.previewUrl ? (
                  <video
                    src={videoState.previewUrl}
                    autoPlay
                    loop
                    muted
                    playsInline
                    preload="metadata"
                    onError={(e) => {
                      e.preventDefault();
                      setVideoError(true);
                    }}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center gap-2 p-4 text-center">
                    <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 shadow-md">
                      <FileVideo className="w-6 h-6" />
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <span className="text-xs font-semibold text-zinc-200 truncate max-w-[200px]">
                        {videoState.fileName || 'Video Driver'}
                      </span>
                      <span className="text-[10px] text-emerald-400 font-mono flex items-center justify-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        File Video Terkoneksi
                      </span>
                    </div>
                  </div>
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/30 pointer-events-none" />

                <div className="absolute bottom-2.5 left-2.5 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/80 backdrop-blur-md border border-white/15 text-[10px] font-medium text-blue-300 pointer-events-none">
                  {isVideoLarge ? (
                    <Zap className="w-3 h-3 text-amber-400" />
                  ) : (
                    <Sparkles className="w-3 h-3 text-blue-400" />
                  )}
                  <span>
                    {videoState.fileSize
                      ? `${videoState.fileName || 'VIDEO'} (${formatFileSize(videoState.fileSize)})`
                      : 'DIRECT VIDEO'}
                  </span>
                </div>

                <button
                  id="btn-remove-video"
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (videoState.previewUrl && videoState.previewUrl.startsWith('blob:')) {
                      URL.revokeObjectURL(videoState.previewUrl);
                    }
                    setVideoError(false);
                    onVideoChange({
                      file: null,
                      url: null,
                      previewUrl: null,
                      mode: 'file',
                    });
                  }}
                  disabled={disabled}
                  className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-black/70 hover:bg-red-500/80 border border-white/20 flex items-center justify-center text-white transition-all backdrop-blur-sm active:scale-95 cursor-pointer"
                  aria-label="Hapus video"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              /* Upload Area */
              <button
                id="btn-upload-video"
                type="button"
                onClick={() => videoInputRef.current?.click()}
                disabled={disabled}
                className="h-44 w-full rounded-[18px] border border-dashed border-blue-500/40 hover:border-blue-400 bg-zinc-950/40 hover:bg-blue-950/20 active:scale-[0.98] transition-all flex flex-col items-center justify-center gap-1.5 text-zinc-300 hover:text-white backdrop-blur-md group cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 group-hover:scale-110 group-hover:bg-blue-500/20 transition-transform">
                  <UploadCloud className="w-5 h-5" />
                </div>
                <span className="text-xs font-semibold tracking-wider text-blue-200">
                  + Upload Video Langsung
                </span>
                <span className="text-[10px] text-zinc-400 font-mono">
                  Mendukung MP4, MOV, WEBM (FormData streaming)
                </span>
              </button>
            )
          ) : (
            /* URL Mode */
            <div className="flex flex-col gap-2">
              <div className="relative flex items-center">
                <input
                  id="input-video-url"
                  type="text"
                  value={videoUrlInput}
                  onChange={(e) => handleVideoUrlChange(e.target.value)}
                  placeholder="Tempel link Google Drive / URL Video (MP4)..."
                  disabled={disabled}
                  className="w-full pl-8 pr-16 py-2 text-xs rounded-xl bg-zinc-950/90 border border-blue-500/30 focus:border-blue-400 text-zinc-100 placeholder:text-zinc-600 outline-none transition-colors"
                />
                <LinkIcon className="w-3.5 h-3.5 text-blue-400 absolute left-2.5 pointer-events-none" />

                <div className="absolute right-1.5 flex items-center gap-1">
                  {videoUrlInput ? (
                    <button
                      type="button"
                      onClick={() => handleVideoUrlChange('')}
                      className="p-1 rounded-md text-zinc-400 hover:text-red-400 hover:bg-white/5"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handlePasteVideo}
                      title="Paste dari clipboard"
                      className="flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] bg-blue-500/20 text-blue-300 hover:bg-blue-500/30 border border-blue-500/30"
                    >
                      <Clipboard className="w-2.5 h-2.5" />
                      <span>Paste</span>
                    </button>
                  )}
                </div>
              </div>

              {/* URL Preview Box */}
              {videoState.previewUrl ? (
                <div className="relative h-32 w-full rounded-[14px] overflow-hidden border border-blue-500/40 bg-zinc-950/80 shadow-md flex items-center justify-center group">
                  {!videoError && videoState.previewUrl.endsWith('.mp4') ? (
                    <video
                      src={videoState.previewUrl}
                      autoPlay
                      loop
                      muted
                      playsInline
                      preload="metadata"
                      onError={(e) => {
                        e.preventDefault();
                        setVideoError(true);
                      }}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center gap-1.5 p-3 text-center">
                      <div className="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-400">
                        <FileVideo className="w-5 h-5" />
                      </div>
                      <span className="text-[11px] font-semibold text-zinc-200">
                        Tautan Video Siap Digunakan
                      </span>
                      <span className="text-[9px] text-zinc-400 truncate max-w-[220px]">
                        {videoUrlInput}
                      </span>
                    </div>
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20 pointer-events-none" />
                  <div className="absolute bottom-2 left-2 flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-[9px] font-mono text-emerald-300">
                    <CheckCircle2 className="w-2.5 h-2.5 text-emerald-400" />
                    <span>LINK AKTIF</span>
                  </div>
                </div>
              ) : (
                <div className="h-32 w-full rounded-[14px] border border-dashed border-zinc-800 bg-zinc-950/30 flex flex-col items-center justify-center gap-1 text-zinc-500 text-[11px] p-2 text-center">
                  <ExternalLink className="w-4 h-4 text-blue-400/50" />
                  <span>Mendukung tautan Google Drive, Dropbox, atau direct link MP4.</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* INFORMATIVE LARGE FILE BANNER */}
      {(isVideoLarge || isImageLarge) && (
        <div className="flex items-start gap-2 p-2.5 rounded-xl bg-purple-950/40 border border-purple-500/30 text-[11px] text-purple-200">
          <Info className="w-4 h-4 text-purple-400 flex-shrink-0 mt-0.5" />
          <div className="flex flex-col gap-0.5">
            <span className="font-semibold text-purple-300">
              Pengunggahan Binary FormData Streaming Aktif
            </span>
            <p className="text-zinc-400 text-[10px] leading-relaxed">
              File &gt; 10MB langsung di-stream ke server tanpa konversi string base64 untuk menjaga memori browser tetap ringan. Anda juga dapat menggunakan opsi <b>Tautan URL</b> (Google Drive/Dropbox) jika file sangat besar.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
