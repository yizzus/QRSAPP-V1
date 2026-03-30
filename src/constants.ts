import { QRDesignConfig, QRContent } from './types';

export const DEFAULT_DESIGN: QRDesignConfig = {
  fgColor: '#000000',
  bgColor: '#ffffff',
  gradientEnabled: false,
  fgColor2: '#6366f1',
  transparentBg: false,
  bodyShape: 'square',
  eyeOuterShape: 'square',
  eyeInnerShape: 'square',
  customEyeColor: false,
  eyeColor: '#000000',
  logoUrl: null,
  logoSize: 20,
  logoPadding: 5,
  logoPaddingRadius: 4,
  logoXOffset: 0,
  logoYOffset: 0,
  bgImageUrl: null,
  bgImageOpacity: 0.5,
  cornerRadius: 0,
  internalPadding: 20,
  frameEnabled: false,
  frameColor: '#000000',
  frameText: 'SCAN ME',
  frameFontSize: 16,
  size: 512,
  quietZone: 1,
  errorCorrection: 'M',
};

export const DEFAULT_CONTENT: QRContent = {
  type: 'url',
  url: 'https://google.com',
  text: '',
  email: { to: '', subject: '', body: '' },
  phone: '',
  sms: { phone: '', message: '' },
  wifi: { ssid: '', pass: '', type: 'WPA', hidden: false },
  vcard: {
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    company: '',
    website: '',
    address: '',
  },
};

export const PRESETS: { name: string; config: Partial<QRDesignConfig> }[] = [
  {
    name: 'Classic Black',
    config: { fgColor: '#000000', bgColor: '#ffffff', bodyShape: 'square', eyeOuterShape: 'square' },
  },
  {
    name: 'Ocean Blue',
    config: { fgColor: '#0ea5e9', bgColor: '#ffffff', bodyShape: 'rounded', eyeOuterShape: 'rounded', eyeInnerShape: 'rounded' },
  },
  {
    name: 'Sunset Gradient',
    config: { fgColor: '#f43f5e', fgColor2: '#fb923c', gradientEnabled: true, bodyShape: 'circle', eyeOuterShape: 'circle' },
  },
  {
    name: 'Neon Dark',
    config: { fgColor: '#22c55e', bgColor: '#0f172a', bodyShape: 'diamond', eyeOuterShape: 'leaf' },
  },
  {
    name: 'Minimal White',
    config: { fgColor: '#475569', bgColor: '#f8fafc', bodyShape: 'rounded', cornerRadius: 12 },
  },
  {
    name: 'Forest Green',
    config: { fgColor: '#15803d', bgColor: '#f0fdf4', bodyShape: 'star', eyeOuterShape: 'leaf' },
  },
];
