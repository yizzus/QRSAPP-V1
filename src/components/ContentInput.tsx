import React from 'react';
import { QRContent, QRContentType } from '../types';
import { 
  Link, 
  Type, 
  Mail, 
  Phone, 
  MessageSquare, 
  Wifi, 
  UserCircle 
} from 'lucide-react';

interface ContentInputProps {
  content: QRContent;
  updateContent: (updates: Partial<QRContent>) => void;
}

const ContentInput: React.FC<ContentInputProps> = ({ content, updateContent }) => {
  const types: { id: QRContentType; label: string; icon: React.ReactNode }[] = [
    { id: 'url', label: 'URL', icon: <Link size={14} /> },
    { id: 'text', label: 'Text', icon: <Type size={14} /> },
    { id: 'email', label: 'Email', icon: <Mail size={14} /> },
    { id: 'phone', label: 'Phone', icon: <Phone size={14} /> },
    { id: 'sms', label: 'SMS', icon: <MessageSquare size={14} /> },
    { id: 'wifi', label: 'WiFi', icon: <Wifi size={14} /> },
    { id: 'vcard', label: 'vCard', icon: <UserCircle size={14} /> },
  ];

  const renderForm = () => {
    switch (content.type) {
      case 'url':
        return (
          <div className="input-group fade-in">
            <label className="input-label">Website URL</label>
            <input 
              type="url" 
              value={content.url} 
              onChange={(e) => updateContent({ url: e.target.value })}
              className="text-input" 
              placeholder="https://example.com" 
            />
          </div>
        );
      case 'text':
        return (
          <div className="input-group fade-in">
            <label className="input-label">Plain Text</label>
            <textarea 
              value={content.text} 
              onChange={(e) => updateContent({ text: e.target.value })}
              className="text-input min-h-[100px] resize-none" 
              placeholder="Type your message here..." 
            />
          </div>
        );
      case 'email':
        return (
          <div className="space-y-3 fade-in">
            <div className="input-group">
              <label className="input-label">To</label>
              <input 
                type="email" 
                value={content.email.to} 
                onChange={(e) => updateContent({ email: { ...content.email, to: e.target.value } })}
                className="text-input" 
                placeholder="hello@example.com" 
              />
            </div>
            <div className="input-group">
              <label className="input-label">Subject</label>
              <input 
                type="text" 
                value={content.email.subject} 
                onChange={(e) => updateContent({ email: { ...content.email, subject: e.target.value } })}
                className="text-input" 
                placeholder="Subject line" 
              />
            </div>
            <div className="input-group">
              <label className="input-label">Body</label>
              <textarea 
                value={content.email.body} 
                onChange={(e) => updateContent({ email: { ...content.email, body: e.target.value } })}
                className="text-input min-h-[80px] resize-none" 
                placeholder="Email content..." 
              />
            </div>
          </div>
        );
      case 'phone':
        return (
          <div className="input-group fade-in">
            <label className="input-label">Phone Number</label>
            <input 
              type="tel" 
              value={content.phone} 
              onChange={(e) => updateContent({ phone: e.target.value })}
              className="text-input" 
              placeholder="+1 234 567 890" 
            />
          </div>
        );
      case 'sms':
        return (
          <div className="space-y-3 fade-in">
            <div className="input-group">
              <label className="input-label">Phone Number</label>
              <input 
                type="tel" 
                value={content.sms.phone} 
                onChange={(e) => updateContent({ sms: { ...content.sms, phone: e.target.value } })}
                className="text-input" 
                placeholder="+1 234 567 890" 
              />
            </div>
            <div className="input-group">
              <label className="input-label">Message</label>
              <textarea 
                value={content.sms.message} 
                onChange={(e) => updateContent({ sms: { ...content.sms, message: e.target.value } })}
                className="text-input min-h-[80px] resize-none" 
                placeholder="SMS message..." 
              />
            </div>
          </div>
        );
      case 'wifi':
        return (
          <div className="space-y-3 fade-in">
            <div className="input-group">
              <label className="input-label">Network SSID</label>
              <input 
                type="text" 
                value={content.wifi.ssid} 
                onChange={(e) => updateContent({ wifi: { ...content.wifi, ssid: e.target.value } })}
                className="text-input" 
                placeholder="Home_WiFi" 
              />
            </div>
            <div className="input-group">
              <label className="input-label">Password</label>
              <input 
                type="password" 
                value={content.wifi.pass} 
                onChange={(e) => updateContent({ wifi: { ...content.wifi, pass: e.target.value } })}
                className="text-input" 
                placeholder="••••••••" 
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="input-group">
                <label className="input-label">Security</label>
                <select 
                  value={content.wifi.type} 
                  onChange={(e) => updateContent({ wifi: { ...content.wifi, type: e.target.value as any } })}
                  className="text-input"
                >
                  <option value="WPA">WPA/WPA2</option>
                  <option value="WEP">WEP</option>
                  <option value="None">None</option>
                </select>
              </div>
              <div className="flex items-center gap-2 pt-6">
                <input 
                  type="checkbox" 
                  id="wifi-hidden"
                  checked={content.wifi.hidden} 
                  onChange={(e) => updateContent({ wifi: { ...content.wifi, hidden: e.target.checked } })}
                  className="rounded border-slate-300 text-primary focus:ring-primary"
                />
                <label htmlFor="wifi-hidden" className="text-xs font-medium text-slate-600 cursor-pointer">Hidden</label>
              </div>
            </div>
          </div>
        );
      case 'vcard':
        return (
          <div className="grid grid-cols-2 gap-3 fade-in">
            <div className="input-group">
              <label className="input-label">First Name</label>
              <input 
                type="text" 
                value={content.vcard.firstName} 
                onChange={(e) => updateContent({ vcard: { ...content.vcard, firstName: e.target.value } })}
                className="text-input" 
              />
            </div>
            <div className="input-group">
              <label className="input-label">Last Name</label>
              <input 
                type="text" 
                value={content.vcard.lastName} 
                onChange={(e) => updateContent({ vcard: { ...content.vcard, lastName: e.target.value } })}
                className="text-input" 
              />
            </div>
            <div className="input-group">
              <label className="input-label">Phone</label>
              <input 
                type="tel" 
                value={content.vcard.phone} 
                onChange={(e) => updateContent({ vcard: { ...content.vcard, phone: e.target.value } })}
                className="text-input" 
              />
            </div>
            <div className="input-group">
              <label className="input-label">Email</label>
              <input 
                type="email" 
                value={content.vcard.email} 
                onChange={(e) => updateContent({ vcard: { ...content.vcard, email: e.target.value } })}
                className="text-input" 
              />
            </div>
            <div className="input-group col-span-2">
              <label className="input-label">Company</label>
              <input 
                type="text" 
                value={content.vcard.company} 
                onChange={(e) => updateContent({ vcard: { ...content.vcard, company: e.target.value } })}
                className="text-input" 
              />
            </div>
            <div className="input-group col-span-2">
              <label className="input-label">Address</label>
              <input 
                type="text" 
                value={content.vcard.address} 
                onChange={(e) => updateContent({ vcard: { ...content.vcard, address: e.target.value } })}
                className="text-input" 
              />
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="panel-card p-4 mb-6">
      <div className="flex gap-1 overflow-x-auto pb-4 no-scrollbar border-b border-slate-100 mb-4">
        {types.map((t) => (
          <button
            key={t.id}
            onClick={() => updateContent({ type: t.id })}
            className={`tab-pill flex items-center gap-1.5 ${content.type === t.id ? 'tab-pill-active' : 'tab-pill-inactive'}`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>
      {renderForm()}
    </div>
  );
};

export default ContentInput;
