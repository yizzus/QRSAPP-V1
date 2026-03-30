import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  QrCode, 
  Download, 
  Copy, 
  Check, 
  AlertCircle, 
  Moon, 
  Sun, 
  LayoutGrid, 
  Image as ImageIcon, 
  Type as TypeIcon 
} from 'lucide-react';
import { QRDesignConfig, QRContent, QRStyleType } from './types';
import { DEFAULT_DESIGN, DEFAULT_CONTENT } from './constants';
import ContentInput from './components/ContentInput';
import DesignPanel from './components/DesignPanel';
import { getQRData, renderQRCode } from './utils';

export default function App() {
  const [content, setContent] = useState<QRContent>(DEFAULT_CONTENT);
  const [design, setDesign] = useState<QRDesignConfig>(DEFAULT_DESIGN);
  const [styleType, setStyleType] = useState<QRStyleType>('custom');
  const [isDark, setIsDark] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const logoImgRef = useRef<HTMLImageElement | null>(null);
  const bgImgRef = useRef<HTMLImageElement | null>(null);

  // Scannability logic
  const scannability = useMemo(() => {
    let score = 100;
    const tips: string[] = [];

    if (styleType === 'logo' && design.logoSize > 30) {
      score -= (design.logoSize - 30) * 2;
      tips.push("Logo size is quite large, might affect scanning.");
    }

    // Contrast check (simplified)
    const getLuminance = (hex: string) => {
      const r = parseInt(hex.slice(1, 3), 16);
      const g = parseInt(hex.slice(3, 5), 16);
      const b = parseInt(hex.slice(5, 7), 16);
      return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    };

    const fgLum = getLuminance(design.fgColor);
    const bgLum = design.transparentBg ? 1 : getLuminance(design.bgColor);
    const contrast = Math.abs(fgLum - bgLum);

    if (contrast < 0.4) {
      score -= (0.4 - contrast) * 150;
      tips.push("Low contrast between dots and background.");
    }

    if (['star', 'heart', 'h-lines', 'v-lines'].includes(design.bodyShape)) {
      score -= 15;
      tips.push("Complex dot shapes can be harder to scan.");
    }

    score = Math.max(0, Math.min(100, score));
    
    let label = "High Scannability";
    let color = "bg-green-500";
    if (score < 30) { label = "Not Scannable"; color = "bg-red-500"; }
    else if (score < 60) { label = "Low"; color = "bg-orange-500"; }
    else if (score < 85) { label = "Medium"; color = "bg-yellow-500"; }

    return { score, label, color, tip: tips[0] || "Tip: High contrast and standard shapes ensure the best results." };
  }, [design, styleType]);

  const updateContent = (updates: Partial<QRContent>) => setContent(prev => ({ ...prev, ...updates }));
  const updateDesign = (updates: Partial<QRDesignConfig>) => setDesign(prev => ({ ...prev, ...updates }));
  const resetDesign = () => setDesign(DEFAULT_DESIGN);

  // Effect to load images
  useEffect(() => {
    if (design.logoUrl) {
      const img = new Image();
      img.src = design.logoUrl;
      img.onload = () => {
        logoImgRef.current = img;
        triggerRender();
      };
    } else {
      logoImgRef.current = null;
    }
  }, [design.logoUrl]);

  useEffect(() => {
    if (design.bgImageUrl) {
      const img = new Image();
      img.src = design.bgImageUrl;
      img.onload = () => {
        bgImgRef.current = img;
        triggerRender();
      };
    } else {
      bgImgRef.current = null;
    }
  }, [design.bgImageUrl]);

  const triggerRender = () => {
    if (!canvasRef.current) return;
    setIsGenerating(true);
    const data = getQRData(content);
    
    // Debounce render
    const timer = setTimeout(() => {
      renderQRCode(canvasRef.current!, data, design, logoImgRef.current, bgImgRef.current)
        .then(() => setIsGenerating(false));
    }, 400);

    return () => clearTimeout(timer);
  };

  useEffect(() => {
    triggerRender();
  }, [content, design, styleType]);

  const downloadPNG = () => {
    if (!canvasRef.current) return;
    const link = document.createElement('a');
    link.download = `qr-code-${Date.now()}.png`;
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
  };

  const copyToClipboard = async () => {
    if (!canvasRef.current) return;
    try {
      const blob = await new Promise<Blob | null>(resolve => canvasRef.current?.toBlob(resolve));
      if (blob) {
        await navigator.clipboard.write([
          new ClipboardItem({ 'image/png': blob })
        ]);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <div className={`min-h-screen flex flex-col ${isDark ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      {/* Navbar */}
      <header className="sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/20">
              <QrCode size={24} />
            </div>
            <span className="text-xl font-bold tracking-tight">QR Studio</span>
          </div>
          <button 
            onClick={() => setIsDark(!isDark)}
            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {isDark ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Panel: Configuration */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Step 1: Content */}
            <div>
              <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-[10px] text-slate-600 dark:text-slate-400">01</span>
                QR Content
              </h2>
              <ContentInput content={content} updateContent={updateContent} />
            </div>

            {/* Step 2: Style Selector */}
            <div>
              <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-[10px] text-slate-600 dark:text-slate-400">02</span>
                Choose Style
              </h2>
              <div className="flex gap-4">
                <button 
                  onClick={() => setStyleType('custom')}
                  className={`style-card ${styleType === 'custom' ? 'style-card-active' : 'style-card-inactive'}`}
                >
                  <LayoutGrid className="mx-auto mb-2 text-slate-400" size={24} />
                  <div className="font-bold text-sm">Custom QR</div>
                  <div className="text-[10px] text-slate-500 mt-1">Standard shapes & colors</div>
                </button>
                <button 
                  onClick={() => setStyleType('logo')}
                  className={`style-card ${styleType === 'logo' ? 'style-card-active' : 'style-card-inactive'}`}
                >
                  <TypeIcon className="mx-auto mb-2 text-slate-400" size={24} />
                  <div className="font-bold text-sm">Logo QR</div>
                  <div className="text-[10px] text-slate-500 mt-1">Add your brand logo</div>
                </button>
                <button 
                  onClick={() => setStyleType('image')}
                  className={`style-card ${styleType === 'image' ? 'style-card-active' : 'style-card-inactive'}`}
                >
                  <ImageIcon className="mx-auto mb-2 text-slate-400" size={24} />
                  <div className="font-bold text-sm">Image QR</div>
                  <div className="text-[10px] text-slate-500 mt-1">QR over background</div>
                </button>
              </div>
            </div>

            {/* Step 3: Design Panel */}
            <div>
              <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-[10px] text-slate-600 dark:text-slate-400">03</span>
                Design Customization
              </h2>
              <DesignPanel 
                config={design} 
                updateConfig={updateDesign} 
                resetConfig={resetDesign}
                styleType={styleType}
              />
            </div>

            {/* Step 4: Scannability Indicator */}
            <div className="panel-card p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-500 uppercase">Scannability Score</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold text-white ${scannability.color}`}>
                  {scannability.label}
                </span>
              </div>
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-500 ${scannability.color}`} 
                  style={{ width: `${scannability.score}%` }}
                />
              </div>
              <div className="mt-3 flex items-start gap-2 text-xs text-slate-500">
                <AlertCircle size={14} className="mt-0.5 shrink-0" />
                <p>{scannability.tip}</p>
              </div>
            </div>
          </div>

          {/* Right Panel: Preview */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 space-y-6">
              <div className="panel-card p-8 flex flex-col items-center justify-center text-center">
                <div className="relative group">
                  {isGenerating && (
                    <div className="absolute inset-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm z-10 flex items-center justify-center rounded-xl">
                      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                    </div>
                  )}
                  <div 
                    className="bg-white p-4 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-800"
                    style={{ borderRadius: `${design.cornerRadius}px` }}
                  >
                    <canvas ref={canvasRef} className="max-w-full h-auto" />
                  </div>
                </div>

                <div className="mt-6 space-y-1">
                  <div className="text-xs font-bold text-primary uppercase tracking-widest">{content.type} CONTENT</div>
                  <div className="text-sm text-slate-500 truncate max-w-[240px] mx-auto">
                    {getQRData(content)}
                  </div>
                </div>

                <div className="w-full grid grid-cols-1 gap-3 mt-8">
                  <button onClick={downloadPNG} className="btn-primary w-full">
                    <Download size={18} /> Download PNG
                  </button>
                  <div className="grid grid-cols-2 gap-3">
                    <button onClick={copyToClipboard} className="btn-secondary">
                      {copied ? <Check size={18} className="text-green-500" /> : <Copy size={18} />}
                      {copied ? 'Copied!' : 'Copy PNG'}
                    </button>
                    <button onClick={downloadPNG} className="btn-outline">
                      <ImageIcon size={18} /> High Res
                    </button>
                  </div>
                </div>
              </div>

              <div className="panel-card p-4 bg-primary/5 border-primary/20">
                <h3 className="text-xs font-bold text-primary uppercase mb-2">Pro Tip</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Use the <strong>Error Correction (H)</strong> setting when adding a logo. This ensures the QR remains scannable even if the logo covers some data modules.
                </p>
              </div>
            </div>
          </div>

        </div>
      </main>

      <footer className="py-8 border-t border-slate-200 dark:border-slate-800 text-center text-xs text-slate-400">
        &copy; 2026 QR Studio. All rights reserved. Built with precision.
      </footer>
    </div>
  );
}
