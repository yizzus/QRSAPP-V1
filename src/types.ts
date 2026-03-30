export type QRContentType = 'url' | 'text' | 'email' | 'phone' | 'sms' | 'wifi' | 'vcard';

export type QRStyleType = 'custom' | 'logo' | 'image';

export type QRErrorCorrection = 'L' | 'M' | 'Q' | 'H';

export type QRShape = 'square' | 'rounded' | 'circle' | 'diamond' | 'star' | 'heart' | 'h-lines' | 'v-lines';

export type QREyeShape = 'square' | 'rounded' | 'circle' | 'leaf';

export interface QRDesignConfig {
  fgColor: string;
  bgColor: string;
  gradientEnabled: boolean;
  fgColor2: string;
  transparentBg: boolean;
  bodyShape: QRShape;
  eyeOuterShape: QREyeShape;
  eyeInnerShape: 'square' | 'circle' | 'rounded';
  customEyeColor: boolean;
  eyeColor: string;
  logoUrl: string | null;
  logoSize: number; // 10-40
  logoPadding: number;
  logoPaddingRadius: number;
  logoXOffset: number; // -50 to 50
  logoYOffset: number; // -50 to 50
  bgImageUrl: string | null;
  bgImageOpacity: number;
  cornerRadius: number;
  internalPadding: number; // 0-100
  frameEnabled: boolean;
  frameColor: string;
  frameText: string;
  frameFontSize: number;
  size: number;
  quietZone: number;
  errorCorrection: QRErrorCorrection;
}

export interface QRContent {
  type: QRContentType;
  url: string;
  text: string;
  email: { to: string; subject: string; body: string };
  phone: string;
  sms: { phone: string; message: string };
  wifi: { ssid: string; pass: string; type: 'WPA' | 'WEP' | 'None'; hidden: boolean };
  vcard: {
    firstName: string;
    lastName: string;
    phone: string;
    email: string;
    company: string;
    website: string;
    address: string;
  };
}
