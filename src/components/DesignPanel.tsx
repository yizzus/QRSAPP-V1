import React from 'react';
import { QRDesignConfig, QRShape, QREyeShape } from '../types';
import { PRESETS } from '../constants';
import { 
  Palette, 
  Shapes, 
  Eye, 
  Image as ImageIcon, 
  Layout, 
  Maximize, 
  RefreshCw,
  Square,
  Circle,
  Diamond,
  Star,
  Heart,
  Minus,
  MoreHorizontal
} from 'lucide-react';

interface DesignPanelProps {
  config: QRDesignConfig;
  updateConfig: (updates: Partial<QRDesignConfig>) => void;
  resetConfig: () => void;
  styleType: 'custom' | 'logo' | 'image';
}

const DesignPanel: React.FC<DesignPanelProps> = ({ config, updateConfig, resetConfig, styleType }) => {
  const [openSection, setOpenSection] = React.useState<string | null>('colors');

  const toggleSection = (section: string) => {
    setOpenSection(openSection === section ? null : section);
  };

  const Section: React.FC<{ id: string; title: string; icon: React.ReactNode; children: React.ReactNode }> = ({ id, title, icon, children }) => (
    <div className="control-section">
      <button 
        onClick={() => toggleSection(id)}
        className="w-full flex items-center justify-between py-1 group"
      >
        <div className="section-title mb-0">
          <span className="p-1.5 rounded-lg bg-slate-100 text-slate-500 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
            {icon}
          </span>
          {title}
        </div>
        <div className={`transition-transform duration-200 ${openSection === id ? 'rotate-180' : ''}`}>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M2 4L6 8L10 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
      </button>
      {openSection === id && (
        <div className="mt-4 space-y-4 fade-in">
          {children}
        </div>
      )}
    </div>
  );

  return (
    <div className="panel-card">
      {/* Presets */}
      <div className="p-4 border-b border-slate-100">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Presets</span>
          <button onClick={resetConfig} className="text-xs font-medium text-primary hover:underline flex items-center gap-1">
            <RefreshCw size={12} /> Reset
          </button>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
          {PRESETS.map((preset) => (
            <button
              key={preset.name}
              onClick={() => updateConfig(preset.config)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium whitespace-nowrap hover:border-primary hover:text-primary transition-all"
            >
              {preset.name}
            </button>
          ))}
        </div>
      </div>

      {/* A. Colors */}
      <Section id="colors" title="Colors" icon={<Palette size={16} />}>
        <div className="grid grid-cols-2 gap-4">
          <div className="input-group">
            <label className="input-label">Foreground</label>
            <div className="flex gap-2">
              <input 
                type="color" 
                value={config.fgColor} 
                onChange={(e) => updateConfig({ fgColor: e.target.value })}
                className="w-10 h-10 rounded-lg cursor-pointer border-0 p-0 overflow-hidden"
              />
              <input 
                type="text" 
                value={config.fgColor} 
                onChange={(e) => updateConfig({ fgColor: e.target.value })}
                className="text-input flex-1 uppercase"
              />
            </div>
          </div>
          <div className="input-group">
            <label className="input-label">Background</label>
            <div className="flex gap-2">
              <input 
                type="color" 
                value={config.bgColor} 
                disabled={config.transparentBg}
                onChange={(e) => updateConfig({ bgColor: e.target.value })}
                className="w-10 h-10 rounded-lg cursor-pointer border-0 p-0 overflow-hidden disabled:opacity-50"
              />
              <input 
                type="text" 
                value={config.bgColor} 
                disabled={config.transparentBg}
                onChange={(e) => updateConfig({ bgColor: e.target.value })}
                className="text-input flex-1 uppercase disabled:opacity-50"
              />
            </div>
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <label className="text-sm text-slate-600 flex items-center gap-2 cursor-pointer">
            <input 
              type="checkbox" 
              checked={config.gradientEnabled} 
              onChange={(e) => updateConfig({ gradientEnabled: e.target.checked })}
              className="rounded border-slate-300 text-primary focus:ring-primary"
            />
            Enable Gradient
          </label>
          <label className="text-sm text-slate-600 flex items-center gap-2 cursor-pointer">
            <input 
              type="checkbox" 
              checked={config.transparentBg} 
              onChange={(e) => updateConfig({ transparentBg: e.target.checked })}
              className="rounded border-slate-300 text-primary focus:ring-primary"
            />
            Transparent
          </label>
        </div>

        {config.gradientEnabled && (
          <div className="input-group fade-in">
            <label className="input-label">Secondary Color</label>
            <div className="flex gap-2">
              <input 
                type="color" 
                value={config.fgColor2} 
                onChange={(e) => updateConfig({ fgColor2: e.target.value })}
                className="w-10 h-10 rounded-lg cursor-pointer border-0 p-0 overflow-hidden"
              />
              <input 
                type="text" 
                value={config.fgColor2} 
                onChange={(e) => updateConfig({ fgColor2: e.target.value })}
                className="text-input flex-1 uppercase"
              />
            </div>
          </div>
        )}
      </Section>

      {/* B. Body Shape */}
      <Section id="shapes" title="Body Shape" icon={<Shapes size={16} />}>
        <div className="shape-grid">
          {(['square', 'rounded', 'circle', 'diamond', 'star', 'heart', 'h-lines', 'v-lines'] as QRShape[]).map((shape) => (
            <div 
              key={shape}
              onClick={() => updateConfig({ bodyShape: shape })}
              className={`shape-option ${config.bodyShape === shape ? 'shape-option-active' : ''}`}
              title={shape}
            >
              {shape === 'square' && <Square size={20} />}
              {shape === 'rounded' && <div className="w-5 h-5 rounded-md border-2 border-current" />}
              {shape === 'circle' && <Circle size={20} />}
              {shape === 'diamond' && <Diamond size={20} />}
              {shape === 'star' && <Star size={20} />}
              {shape === 'heart' && <Heart size={20} />}
              {shape === 'h-lines' && <Minus size={20} />}
              {shape === 'v-lines' && <div className="w-5 h-5 flex items-center justify-center"><div className="w-0.5 h-full bg-current" /></div>}
            </div>
          ))}
        </div>
      </Section>

      {/* C. Eye Shape */}
      <Section id="eyes" title="Eye / Marker Shape" icon={<Eye size={16} />}>
        <div className="space-y-4">
          <div>
            <label className="input-label mb-2 block">Outer Frame</label>
            <div className="shape-grid">
              {(['square', 'rounded', 'circle', 'leaf'] as QREyeShape[]).map((shape) => (
                <div 
                  key={shape}
                  onClick={() => updateConfig({ eyeOuterShape: shape })}
                  className={`shape-option ${config.eyeOuterShape === shape ? 'shape-option-active' : ''}`}
                >
                  {shape === 'square' && <Square size={20} />}
                  {shape === 'rounded' && <div className="w-5 h-5 rounded-md border-2 border-current" />}
                  {shape === 'circle' && <Circle size={20} />}
                  {shape === 'leaf' && <div className="w-5 h-5 rounded-tr-xl rounded-bl-xl border-2 border-current" />}
                </div>
              ))}
            </div>
          </div>
          <div>
            <label className="input-label mb-2 block">Inner Dot</label>
            <div className="shape-grid">
              {(['square', 'rounded', 'circle'] as const).map((shape) => (
                <div 
                  key={shape}
                  onClick={() => updateConfig({ eyeInnerShape: shape })}
                  className={`shape-option ${config.eyeInnerShape === shape ? 'shape-option-active' : ''}`}
                >
                  {shape === 'square' && <div className="w-3 h-3 bg-current" />}
                  {shape === 'rounded' && <div className="w-3 h-3 rounded-sm bg-current" />}
                  {shape === 'circle' && <div className="w-3 h-3 rounded-full bg-current" />}
                </div>
              ))}
            </div>
          </div>
        </div>
      </Section>

      {/* D. Eye Color */}
      <Section id="eye-color" title="Eye Color" icon={<Palette size={16} />}>
        <div className="space-y-4">
          <label className="text-sm text-slate-600 flex items-center gap-2 cursor-pointer">
            <input 
              type="checkbox" 
              checked={!config.customEyeColor} 
              onChange={(e) => updateConfig({ customEyeColor: !e.target.checked })}
              className="rounded border-slate-300 text-primary focus:ring-primary"
            />
            Same as foreground color
          </label>
          {config.customEyeColor && (
            <div className="input-group fade-in">
              <div className="flex gap-2">
                <input 
                  type="color" 
                  value={config.eyeColor} 
                  onChange={(e) => updateConfig({ eyeColor: e.target.value })}
                  className="w-10 h-10 rounded-lg cursor-pointer border-0 p-0 overflow-hidden"
                />
                <input 
                  type="text" 
                  value={config.eyeColor} 
                  onChange={(e) => updateConfig({ eyeColor: e.target.value })}
                  className="text-input flex-1 uppercase"
                />
              </div>
            </div>
          )}
        </div>
      </Section>

      {/* E. Logo / Image Upload */}
      {(styleType === 'logo' || styleType === 'image') && (
        <Section id="upload" title={styleType === 'logo' ? 'Logo Settings' : 'Background Image'} icon={<ImageIcon size={16} />}>
          <div className="space-y-4">
            <div 
              className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center hover:border-primary transition-colors cursor-pointer"
              onClick={() => document.getElementById('file-upload')?.click()}
            >
              <input 
                id="file-upload"
                type="file" 
                className="hidden" 
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = (ev) => {
                      if (styleType === 'logo') updateConfig({ logoUrl: ev.target?.result as string });
                      else updateConfig({ bgImageUrl: ev.target?.result as string });
                    };
                    reader.readAsDataURL(file);
                  }
                }}
              />
              <div className="flex flex-col items-center gap-2">
                <ImageIcon className="text-slate-300" size={32} />
                <span className="text-xs font-medium text-slate-500">Click to upload PNG, JPG, or SVG</span>
              </div>
            </div>

            {styleType === 'logo' && config.logoUrl && (
              <div className="space-y-4 fade-in">
                <div className="grid grid-cols-2 gap-4">
                  <div className="input-group">
                    <div className="flex justify-between">
                      <label className="input-label">Logo Size</label>
                      <span className="text-xs font-bold text-primary">{config.logoSize}%</span>
                    </div>
                    <input 
                      type="range" min="10" max="40" step="1" 
                      value={config.logoSize} 
                      onChange={(e) => updateConfig({ logoSize: parseInt(e.target.value) })}
                      className="w-full accent-primary"
                    />
                  </div>
                  <div className="input-group">
                    <div className="flex justify-between">
                      <label className="input-label">Padding</label>
                      <span className="text-xs font-bold text-primary">{config.logoPadding}px</span>
                    </div>
                    <input 
                      type="range" min="0" max="40" step="1" 
                      value={config.logoPadding} 
                      onChange={(e) => updateConfig({ logoPadding: parseInt(e.target.value) })}
                      className="w-full accent-primary"
                    />
                  </div>
                </div>

                <div className="input-group">
                  <div className="flex justify-between">
                    <label className="input-label">Padding Radius</label>
                    <span className="text-xs font-bold text-primary">{config.logoPaddingRadius}px</span>
                  </div>
                  <input 
                    type="range" min="0" max="20" step="1" 
                    value={config.logoPaddingRadius} 
                    onChange={(e) => updateConfig({ logoPaddingRadius: parseInt(e.target.value) })}
                    className="w-full accent-primary"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="input-group">
                    <div className="flex justify-between">
                      <label className="input-label">X Position</label>
                      <span className="text-xs font-bold text-primary">{config.logoXOffset}%</span>
                    </div>
                    <input 
                      type="range" min="-40" max="40" step="1" 
                      value={config.logoXOffset} 
                      onChange={(e) => updateConfig({ logoXOffset: parseInt(e.target.value) })}
                      className="w-full accent-primary"
                    />
                  </div>
                  <div className="input-group">
                    <div className="flex justify-between">
                      <label className="input-label">Y Position</label>
                      <span className="text-xs font-bold text-primary">{config.logoYOffset}%</span>
                    </div>
                    <input 
                      type="range" min="-40" max="40" step="1" 
                      value={config.logoYOffset} 
                      onChange={(e) => updateConfig({ logoYOffset: parseInt(e.target.value) })}
                      className="w-full accent-primary"
                    />
                  </div>
                </div>
              </div>
            )}

            {styleType === 'image' && config.bgImageUrl && (
              <div className="input-group fade-in">
                <div className="flex justify-between">
                  <label className="input-label">Opacity</label>
                  <span className="text-xs font-bold text-primary">{Math.round(config.bgImageOpacity * 100)}%</span>
                </div>
                <input 
                  type="range" min="0.1" max="1" step="0.05" 
                  value={config.bgImageOpacity} 
                  onChange={(e) => updateConfig({ bgImageOpacity: parseFloat(e.target.value) })}
                  className="w-full accent-primary"
                />
              </div>
            )}
          </div>
        </Section>
      )}

      {/* F. Background & Frame */}
      <Section id="frame" title="Background & Frame" icon={<Layout size={16} />}>
        <div className="space-y-4">
          <div className="input-group">
            <div className="flex justify-between">
              <label className="input-label">Corner Radius</label>
              <span className="text-xs font-bold text-primary">{config.cornerRadius}px</span>
            </div>
            <input 
              type="range" min="0" max="20" step="1" 
              value={config.cornerRadius} 
              onChange={(e) => updateConfig({ cornerRadius: parseInt(e.target.value) })}
              className="w-full accent-primary"
            />
          </div>

          <div className="input-group">
            <div className="flex justify-between">
              <label className="input-label">Internal Padding</label>
              <span className="text-xs font-bold text-primary">{config.internalPadding}px</span>
            </div>
            <input 
              type="range" min="0" max="100" step="1" 
              value={config.internalPadding} 
              onChange={(e) => updateConfig({ internalPadding: parseInt(e.target.value) })}
              className="w-full accent-primary"
            />
          </div>

          <div className="pt-2 border-t border-slate-100">
            <label className="text-sm text-slate-600 flex items-center gap-2 cursor-pointer mb-4">
              <input 
                type="checkbox" 
                checked={config.frameEnabled} 
                onChange={(e) => updateConfig({ frameEnabled: e.target.checked })}
                className="rounded border-slate-300 text-primary focus:ring-primary"
              />
              Enable Outer Frame
            </label>

            {config.frameEnabled && (
              <div className="space-y-4 fade-in">
                <div className="input-group">
                  <label className="input-label">Frame Text</label>
                  <input 
                    type="text" 
                    value={config.frameText} 
                    onChange={(e) => updateConfig({ frameText: e.target.value })}
                    className="text-input"
                    placeholder="Scan Me!"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="input-group">
                    <label className="input-label">Frame Color</label>
                    <input 
                      type="color" 
                      value={config.frameColor} 
                      onChange={(e) => updateConfig({ frameColor: e.target.value })}
                      className="w-full h-10 rounded-lg cursor-pointer border-0 p-0 overflow-hidden"
                    />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Font Size</label>
                    <input 
                      type="number" 
                      value={config.frameFontSize} 
                      onChange={(e) => updateConfig({ frameFontSize: parseInt(e.target.value) })}
                      className="text-input"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </Section>

      {/* G. Size & Quiet Zone */}
      <Section id="size" title="Size & Quiet Zone" icon={<Maximize size={16} />}>
        <div className="space-y-4">
          <div className="input-group">
            <div className="flex justify-between">
              <label className="input-label">Output Size</label>
              <span className="text-xs font-bold text-primary">{config.size}px</span>
            </div>
            <input 
              type="range" min="128" max="1024" step="64" 
              value={config.size} 
              onChange={(e) => updateConfig({ size: parseInt(e.target.value) })}
              className="w-full accent-primary"
            />
          </div>
          <div className="input-group">
            <div className="flex justify-between">
              <label className="input-label">Quiet Zone</label>
              <span className="text-xs font-bold text-primary">{config.quietZone} modules</span>
            </div>
            <input 
              type="range" min="0" max="4" step="1" 
              value={config.quietZone} 
              onChange={(e) => updateConfig({ quietZone: parseInt(e.target.value) })}
              className="w-full accent-primary"
            />
          </div>
          <div className="input-group">
            <label className="input-label">Error Correction</label>
            <div className="flex gap-2">
              {(['L', 'M', 'Q', 'H'] as const).map((level) => (
                <button
                  key={level}
                  onClick={() => updateConfig({ errorCorrection: level })}
                  className={`flex-1 py-1.5 rounded-lg border text-xs font-bold transition-all ${
                    config.errorCorrection === level 
                    ? 'bg-primary border-primary text-white' 
                    : 'bg-slate-50 border-slate-200 text-slate-500 hover:border-slate-300'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
            <p className="text-[10px] text-slate-400 mt-1">
              H (High) allows up to 30% data recovery, best for logos.
            </p>
          </div>
        </div>
      </Section>
    </div>
  );
};

export default DesignPanel;
