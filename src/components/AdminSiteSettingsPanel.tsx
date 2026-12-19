import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Bell,
  Building2,
  CheckCircle2,
  Eye,
  Image as ImageIcon,
  KeyRound,
  LayoutGrid,
  Loader2,
  MapPin,
  MessageSquareHeart,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { DEFAULT_SITE_SETTINGS, mergeSiteSettings } from '../data/defaultSiteSettings';
import { ADMIN_EMAIL } from '../firebase';
import {
  resetSiteSettingsToCloud,
  saveShowroomContactToCloud,
  saveSiteSettingsToCloud,
} from '../services/firestoreService';
import type { HeroSlideConfig, ShowroomCategoryRecord, SiteSettings } from '../types/showroom';
import { compressImageFileToDataUrl } from '../utils/imageUpload';
import {
  changeVaultPassword,
  isJsonResponse,
  isStaticSessionToken,
  resetLocalSiteSettings,
  saveLocalSiteSettings,
} from '../utils/vaultAuth';

type SettingsSubTab = 'brand' | 'layout' | 'hero' | 'sections' | 'security';

interface AdminSiteSettingsPanelProps {
  siteSettings: SiteSettings;
  categories: ShowroomCategoryRecord[];
  adminSessionToken: string | null;
  isAdmin: boolean;
  vaultMode: 'unclaimed' | 'claimed' | 'env';
  onRefreshSiteSettings: () => Promise<void>;
  onAdminAuthenticated: (token: string) => void;
  onFeedback: (msg: { type: 'success' | 'error'; text: string } | null) => void;
}

export const AdminSiteSettingsPanel: React.FC<AdminSiteSettingsPanelProps> = ({
  siteSettings,
  categories,
  adminSessionToken,
  isAdmin,
  vaultMode,
  onRefreshSiteSettings,
  onAdminAuthenticated,
  onFeedback,
}) => {
  const [subTab, setSubTab] = useState<SettingsSubTab>('brand');
  const [draft, setDraft] = useState<SiteSettings>(() => mergeSiteSettings(siteSettings));
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [uploadingFeatureImg, setUploadingFeatureImg] = useState(false);
  const [uploadingSlideIdx, setUploadingSlideIdx] = useState<number | null>(null);
  const [dirty, setDirty] = useState(false);

  // Admin password change state
  const [currPwd, setCurrPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmNewPwd, setConfirmNewPwd] = useState('');
  const [pwdBusy, setPwdBusy] = useState(false);
  const [pwdError, setPwdError] = useState('');
  const [pwdMessage, setPwdMessage] = useState('');

  useEffect(() => {
    if (!dirty) {
      setDraft(mergeSiteSettings(siteSettings));
    }
  }, [siteSettings, dirty]);

  const updateDraft = (updater: (prev: SiteSettings) => SiteSettings) => {
    setDirty(true);
    setDraft((prev) => updater(prev));
  };

  const handleSaveAll = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!adminSessionToken) {
      onFeedback({ type: 'error', text: 'Admin session expired. Please unlock again.' });
      return;
    }

    setSaving(true);
    onFeedback(null);
    try {
      let savedSettings: SiteSettings | null = null;
      let syncedToCloud = false;

      if (isAdmin) {
        savedSettings = await saveSiteSettingsToCloud(draft);
        syncedToCloud = true;
        try {
          await saveShowroomContactToCloud({
            p1: draft.contact.p1,
            p2: draft.contact.p2,
            wa: draft.contact.wa,
          });
        } catch {
          // Contact fallback is secondary
        }
      }

      if (!isStaticSessionToken(adminSessionToken)) {
        try {
          const res = await fetch('/api/site-settings', {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${adminSessionToken}`,
            },
            body: JSON.stringify({ settings: draft }),
          });
          if (isJsonResponse(res) && res.ok) {
            const data = (await res.json()) as { settings?: SiteSettings };
            if (!savedSettings) savedSettings = data.settings || draft;
          }
        } catch {
          // Express server unavailable on static hosting
        }
      }

      if (!savedSettings) {
        savedSettings = saveLocalSiteSettings(draft);
      }

      setDraft(mergeSiteSettings(savedSettings));
      setDirty(false);
      await onRefreshSiteSettings();

      if (syncedToCloud) {
        onFeedback({
          type: 'success',
          text: 'සියලුම වෙනස්කම් සජීවීව සුරැකුණා — දැන් සියලුම ෆෝන් වල එකවර වෙනස් වී ඇත! (Live Cloud Sync Active)',
        });
      } else {
        onFeedback({
          type: 'error',
          text: 'මෙම දුරකථනයේ පමණක් තාවකාලිකව සුරැකුණා! අනිත් ෆෝන් වලත් ලයිව් වෙනස් වීමට ඉහළින් ඇති "Connect Google Cloud Sync" බටන් එකෙන් Sign In වී Save කරන්න.',
        });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('Missing or insufficient permissions') || msg.includes('PERMISSION_DENIED')) {
        onFeedback({
          type: 'error',
          text: 'Cloud database නීති (Firestore Rules) තවම deploy වී නොමැති නිසා හෝ අවසර නැති නිසා Cloud වෙත save නොවීය.',
        });
      } else {
        onFeedback({
          type: 'error',
          text: msg || 'Could not save website settings.',
        });
      }
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = async () => {
    if (!adminSessionToken) return;
    setResetting(true);
    onFeedback(null);
    try {
      let resetSettings: SiteSettings | null = null;
      let syncedToCloud = false;

      if (isAdmin) {
        resetSettings = await resetSiteSettingsToCloud();
        syncedToCloud = true;
      }

      if (!isStaticSessionToken(adminSessionToken)) {
        try {
          const res = await fetch('/api/site-settings/reset', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${adminSessionToken}`,
            },
          });
          if (isJsonResponse(res) && res.ok) {
            const data = (await res.json()) as { settings?: SiteSettings };
            if (!resetSettings) resetSettings = data.settings || DEFAULT_SITE_SETTINGS;
          }
        } catch {
          // Static fallback below
        }
      }

      if (!resetSettings) {
        resetSettings = resetLocalSiteSettings();
      }
      setDraft(mergeSiteSettings(resetSettings));
      setDirty(false);
      setConfirmReset(false);
      await onRefreshSiteSettings();
      onFeedback(
        syncedToCloud
          ? { type: 'success', text: 'Website settings restored to defaults across all devices.' }
          : {
              type: 'error',
              text: 'Reset locally only. Sign in with Google Cloud Sync at the top to reset across all phones.',
            },
      );
    } catch {
      onFeedback({ type: 'error', text: 'Could not reset settings.' });
    } finally {
      setResetting(false);
    }
  };

  const handleFeatureImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingFeatureImg(true);
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      updateDraft((prev) => ({
        ...prev,
        servicesSection: { ...prev.servicesSection, featureImage: dataUrl },
      }));
    } catch (err) {
      onFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not load dealership image.',
      });
    } finally {
      setUploadingFeatureImg(false);
    }
  };

  const handleHeroSlideUpload = async (idx: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingSlideIdx(idx);
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      updateDraft((prev) => ({
        ...prev,
        hero: {
          ...prev.hero,
          slides: prev.hero.slides.map((s, i) => (i === idx ? { ...s, src: dataUrl } : s)),
        },
      }));
    } catch (err) {
      onFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not load hero slide image.',
      });
    } finally {
      setUploadingSlideIdx(null);
    }
  };

  const handleAddHeroSlide = () => {
    const newSlide: HeroSlideConfig = {
      id: `hero-${Date.now()}`,
      src: '/src/assets/images/hero_tvs_showroom_1797511058105.jpg',
      alt: `${draft.brand.fullName} Showcase`,
      label: 'New Showcase Model',
      category: 'All',
    };
    updateDraft((prev) => ({
      ...prev,
      hero: {
        ...prev.hero,
        slides: [...prev.hero.slides, newSlide],
      },
    }));
  };

  const handleMoveHeroSlide = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= draft.hero.slides.length) return;
    updateDraft((prev) => {
      const next = [...prev.hero.slides];
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item);
      return { ...prev, hero: { ...prev.hero, slides: next } };
    });
  };

  const handleDeleteHeroSlide = (idx: number) => {
    if (draft.hero.slides.length <= 1) {
      onFeedback({ type: 'error', text: 'At least one hero slide is required.' });
      return;
    }
    updateDraft((prev) => ({
      ...prev,
      hero: {
        ...prev.hero,
        slides: prev.hero.slides.filter((_, i) => i !== idx),
      },
    }));
  };

  const handleChangeAdminPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdError('');
    setPwdMessage('');
    if (!adminSessionToken) return;
    if (newPwd.length < 8) {
      setPwdError('New password must be at least 8 characters.');
      return;
    }
    if (newPwd !== confirmNewPwd) {
      setPwdError('New passwords do not match.');
      return;
    }

    setPwdBusy(true);
    try {
      const result = await changeVaultPassword(adminSessionToken, currPwd, newPwd, confirmNewPwd);
      if (!result.ok || !result.token) {
        setPwdError(result.error || 'Could not update password.');
        return;
      }
      onAdminAuthenticated(result.token);
      setCurrPwd('');
      setNewPwd('');
      setConfirmNewPwd('');
      setPwdMessage('Admin password updated successfully.');
    } finally {
      setPwdBusy(false);
    }
  };

  const tabs: { id: SettingsSubTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'brand', label: 'Brand, Hours & Contacts', icon: Building2 },
    { id: 'layout', label: 'Banner, Delivery & Sections', icon: LayoutGrid },
    { id: 'hero', label: 'Hero Text & Slideshow', icon: Sparkles },
    { id: 'sections', label: 'Services, Map & Headings', icon: MessageSquareHeart },
    { id: 'security', label: 'Vault Password', icon: KeyRound },
  ];

  const inputClass =
    'w-full h-10 px-3 bg-[#f8fbff] border border-blue-200 rounded-lg text-xs sm:text-sm text-[#0b2545] focus:outline-none focus:border-[#0052cc]';
  const labelClass = 'block text-[11px] font-bold text-[#33557a] mb-1';

  return (
    <div className="space-y-5">
      {/* Top Action Header */}
      <div className="bg-white border border-blue-100 rounded-2xl p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-sans text-lg font-bold text-[#0b2545]">
            Complete Website &amp; Showroom Settings
          </h2>
          <p className="text-xs text-[#47688c] mt-0.5">
            Customize branding, contacts, hero banners, announcement bar, service cards, map location, delivery fees, and section text across the entire storefront.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {confirmReset ? (
            <div className="flex items-center gap-1.5 bg-blue-50 border border-blue-200 rounded-full px-3 py-1.5">
              <span className="text-[11px] font-bold text-[#0b2545]">Reset all to default?</span>
              <button
                type="button"
                onClick={handleResetDefaults}
                disabled={resetting}
                className="bg-[#003d99] text-white text-[11px] font-bold px-3 py-1 rounded-full cursor-pointer"
              >
                {resetting ? 'Resetting...' : 'Yes'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="text-[11px] font-bold text-[#47688c] px-2 cursor-pointer"
              >
                No
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 bg-[#f3f7fc] hover:bg-blue-100 border border-blue-200 text-[#33557a] px-4 py-2.5 text-xs font-bold rounded-full cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Defaults
            </button>
          )}

          <button
            type="button"
            onClick={() => void handleSaveAll()}
            disabled={saving}
            className="inline-flex items-center gap-2 bg-[#0052cc] hover:bg-[#003d99] disabled:opacity-60 text-white px-5 py-2.5 text-xs font-bold rounded-full shadow-sm cursor-pointer"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {dirty ? 'Save Website Changes *' : 'Save All Settings'}
          </button>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl border transition-colors cursor-pointer ${
                active
                  ? 'bg-[#0052cc] border-[#0052cc] text-white shadow-xs'
                  : 'bg-white border-blue-100 text-[#33557a] hover:border-blue-300 hover:text-[#0b2545]'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: BRAND, HOURS & CONTACTS */}
      {subTab === 'brand' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 bg-white border border-blue-100 rounded-2xl p-6 space-y-5 shadow-xs">
            <h3 className="font-sans text-sm font-bold text-[#0b2545] uppercase tracking-wider">
              Showroom Identity &amp; Footer Branding
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className={labelClass}>Logo Letter</label>
                <input
                  type="text"
                  maxLength={3}
                  value={draft.brand.badgeLetter}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      brand: { ...p.brand, badgeLetter: e.target.value },
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Header Brand Part 1</label>
                <input
                  type="text"
                  value={draft.brand.wordmarkPrimary}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      brand: { ...p.brand, wordmarkPrimary: e.target.value },
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Header Brand Accent</label>
                <input
                  type="text"
                  value={draft.brand.wordmarkAccent}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      brand: { ...p.brand, wordmarkAccent: e.target.value },
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Full Business Name</label>
                <input
                  type="text"
                  value={draft.brand.fullName}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      brand: { ...p.brand, fullName: e.target.value },
                    }))
                  }
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Showroom Address (English)</label>
                <input
                  type="text"
                  value={draft.brand.addressEn}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      brand: { ...p.brand, addressEn: e.target.value },
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Showroom Address (සිංහල)</label>
                <input
                  type="text"
                  value={draft.brand.addressSi}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      brand: { ...p.brand, addressSi: e.target.value },
                    }))
                  }
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Weekday Hours (English)</label>
                <input
                  type="text"
                  value={draft.brand.weekdaysEn}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      brand: { ...p.brand, weekdaysEn: e.target.value },
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Weekday Hours (සිංහල)</label>
                <input
                  type="text"
                  value={draft.brand.weekdaysSi}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      brand: { ...p.brand, weekdaysSi: e.target.value },
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Sunday Hours (English)</label>
                <input
                  type="text"
                  value={draft.brand.sundayEn}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      brand: { ...p.brand, sundayEn: e.target.value },
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Sunday Hours (සිංහල)</label>
                <input
                  type="text"
                  value={draft.brand.sundaySi}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      brand: { ...p.brand, sundaySi: e.target.value },
                    }))
                  }
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Footer Description (English)</label>
                <textarea
                  rows={2}
                  value={draft.brand.footerTaglineEn}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      brand: { ...p.brand, footerTaglineEn: e.target.value },
                    }))
                  }
                  className="w-full p-3 bg-[#f8fbff] border border-blue-200 rounded-lg text-xs text-[#0b2545]"
                />
              </div>
              <div>
                <label className={labelClass}>Footer Description (සිංහල)</label>
                <textarea
                  rows={2}
                  value={draft.brand.footerTaglineSi}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      brand: { ...p.brand, footerTaglineSi: e.target.value },
                    }))
                  }
                  className="w-full p-3 bg-[#f8fbff] border border-blue-200 rounded-lg text-xs text-[#0b2545]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className={labelClass}>Footer Copyright Line</label>
                <input
                  type="text"
                  value={draft.brand.copyrightText}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      brand: { ...p.brand, copyrightText: e.target.value },
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Footer Country Badge (EN)</label>
                <input
                  type="text"
                  value={draft.brand.footerCountryEn}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      brand: { ...p.brand, footerCountryEn: e.target.value },
                    }))
                  }
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-blue-100 rounded-2xl p-6 space-y-4 shadow-xs">
            <h3 className="font-sans text-sm font-bold text-[#0b2545] uppercase tracking-wider">
              Contact Numbers &amp; WhatsApp Desk
            </h3>

            <div>
              <label className={labelClass}>Primary Phone Number</label>
              <input
                type="text"
                value={draft.contact.p1}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    contact: { ...p.contact, p1: e.target.value },
                  }))
                }
                className={`${inputClass} tabular-nums`}
              />
            </div>

            <div>
              <label className={labelClass}>Secondary Phone Number (Optional)</label>
              <input
                type="text"
                value={draft.contact.p2}
                placeholder="+94 7X XXX XXXX"
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    contact: { ...p.contact, p2: e.target.value },
                  }))
                }
                className={`${inputClass} tabular-nums`}
              />
            </div>

            <div>
              <label className={labelClass}>WhatsApp Number (with 94, digits only)</label>
              <input
                type="text"
                value={draft.contact.wa}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    contact: { ...p.contact, wa: e.target.value },
                  }))
                }
                className={`${inputClass} tabular-nums`}
              />
            </div>

            <div>
              <label className={labelClass}>Showroom Email (Optional)</label>
              <input
                type="email"
                value={draft.contact.email || ''}
                placeholder="sales@tharangamotors.lk"
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    contact: { ...p.contact, email: e.target.value },
                  }))
                }
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Default Floating WhatsApp Greeting</label>
              <textarea
                rows={2}
                value={draft.contact.whatsappGreeting}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    contact: { ...p.contact, whatsappGreeting: e.target.value },
                  }))
                }
                className="w-full p-3 bg-[#f8fbff] border border-blue-200 rounded-lg text-xs text-[#0b2545]"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ANNOUNCEMENT BANNER, DELIVERY & SECTION VISIBILITY */}
      {subTab === 'layout' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 bg-white border border-blue-100 rounded-2xl p-6 space-y-4 shadow-xs">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#0052cc]" />
                <h3 className="font-sans text-sm font-bold text-[#0b2545] uppercase tracking-wider">
                  Top Announcement / Offer Banner
                </h3>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-bold text-[#0b2545] cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.announcement.enabled}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      announcement: { ...p.announcement, enabled: e.target.checked },
                    }))
                  }
                  className="w-4 h-4 accent-[#0052cc]"
                />
                Show Banner on Website
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Banner Text (English)</label>
                <input
                  type="text"
                  value={draft.announcement.textEn}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      announcement: { ...p.announcement, textEn: e.target.value },
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Banner Text (සිංහල)</label>
                <input
                  type="text"
                  value={draft.announcement.textSi}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      announcement: { ...p.announcement, textSi: e.target.value },
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Button Label (English)</label>
                <input
                  type="text"
                  value={draft.announcement.ctaLabelEn}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      announcement: { ...p.announcement, ctaLabelEn: e.target.value },
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Button Label (සිංහල)</label>
                <input
                  type="text"
                  value={draft.announcement.ctaLabelSi}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      announcement: { ...p.announcement, ctaLabelSi: e.target.value },
                    }))
                  }
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>Button Click Action</label>
              <select
                value={draft.announcement.targetSection}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    announcement: {
                      ...p.announcement,
                      targetSection: e.target.value as SiteSettings['announcement']['targetSection'],
                    },
                  }))
                }
                className={inputClass}
              >
                <option value="leasing">Open Leasing &amp; Quotations Page</option>
                <option value="service">Open Service Booking Page</option>
                <option value="catalog">Open All Vehicles Catalog</option>
                <option value="map">Scroll to Kantale Showroom Map</option>
              </select>
            </div>

            <div className="pt-4 border-t border-blue-100">
              <h3 className="font-sans text-sm font-bold text-[#0b2545] uppercase tracking-wider mb-3">
                Delivery &amp; Leasing Calculator Rates
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className={labelClass}>Free Delivery Over (LKR)</label>
                  <input
                    type="number"
                    min={0}
                    value={draft.commerce.freeDeliveryThreshold}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        commerce: {
                          ...p.commerce,
                          freeDeliveryThreshold: Number(e.target.value) || 0,
                        },
                      }))
                    }
                    className={`${inputClass} tabular-nums`}
                  />
                </div>
                <div>
                  <label className={labelClass}>Standard Courier Fee (LKR)</label>
                  <input
                    type="number"
                    min={0}
                    value={draft.commerce.courierFee}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        commerce: {
                          ...p.commerce,
                          courierFee: Number(e.target.value) || 0,
                        },
                      }))
                    }
                    className={`${inputClass} tabular-nums`}
                  />
                </div>
                <div>
                  <label className={labelClass}>Leasing Indicative Rate (% p.a.)</label>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    step="0.5"
                    value={draft.commerce.leasingAnnualRatePercent}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        commerce: {
                          ...p.commerce,
                          leasingAnnualRatePercent: Number(e.target.value) || 14,
                        },
                      }))
                    }
                    className={`${inputClass} tabular-nums`}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-blue-100 rounded-2xl p-6 space-y-3 shadow-xs">
            <div className="flex items-center gap-2 mb-1">
              <Eye className="w-4 h-4 text-[#0052cc]" />
              <h3 className="font-sans text-sm font-bold text-[#0b2545] uppercase tracking-wider">
                Section Visibility Switches
              </h3>
            </div>
            <p className="text-xs text-[#47688c] mb-2">
              Quickly turn homepage sections and buttons on or off.
            </p>

            {(
              [
                ['showSnowfall', 'Enable Winter / Christmas Snowfall Effect'],
                ['showCategoryStrip', 'Show Category Strip Showcase'],
                ['showServicesSection', 'Show Dealership Photo & 4 Service Cards'],
                ['showMapSection', 'Show Kantale Google Map & Route Estimator'],
                ['showReviewsSection', 'Show Customer Delivery Slideshow & Reviews'],
                ['showFloatingDock', 'Show Floating Call & WhatsApp Buttons'],
                ['showHeroLeasingBtn', 'Show Leasing Calculator Button in Hero'],
                ['showHeroServiceBtn', 'Show Book Service Button in Hero'],
              ] as const
            ).map(([key, label]) => (
              <label
                key={key}
                className="flex items-center justify-between gap-3 p-3 bg-[#f8fbff] border border-blue-100 rounded-xl cursor-pointer hover:border-blue-300"
              >
                <span className="text-xs font-semibold text-[#0b2545]">{label}</span>
                <input
                  type="checkbox"
                  checked={draft.visibility[key]}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      visibility: { ...p.visibility, [key]: e.target.checked },
                    }))
                  }
                  className="w-4 h-4 accent-[#0052cc]"
                />
              </label>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: HERO TEXT & SLIDESHOW */}
      {subTab === 'hero' && (
        <div className="space-y-5">
          <div className="bg-white border border-blue-100 rounded-2xl p-6 space-y-4 shadow-xs">
            <h3 className="font-sans text-sm font-bold text-[#0b2545] uppercase tracking-wider">
              Hero Headline &amp; Call-to-Action Buttons
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div>
                <label className={labelClass}>Hero Tagline (English)</label>
                <input
                  type="text"
                  value={draft.hero.kickerEn}
                  onChange={(e) =>
                    updateDraft((p) => ({ ...p, hero: { ...p.hero, kickerEn: e.target.value } }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Hero Tagline (සිංහල)</label>
                <input
                  type="text"
                  value={draft.hero.kickerSi}
                  onChange={(e) =>
                    updateDraft((p) => ({ ...p, hero: { ...p.hero, kickerSi: e.target.value } }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Slide Speed (Milliseconds)</label>
                <select
                  value={draft.hero.slideIntervalMs}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      hero: { ...p.hero, slideIntervalMs: Number(e.target.value) },
                    }))
                  }
                  className={inputClass}
                >
                  <option value={3000}>3 seconds</option>
                  <option value={4500}>4.5 seconds (Default)</option>
                  <option value={6000}>6 seconds</option>
                  <option value={8000}>8 seconds</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Main Heading Line 1 (English)</label>
                <input
                  type="text"
                  value={draft.hero.titleLeadEn}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      hero: { ...p.hero, titleLeadEn: e.target.value },
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Main Heading Line 2 Accent (EN)</label>
                <input
                  type="text"
                  value={draft.hero.titleBrandEn}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      hero: { ...p.hero, titleBrandEn: e.target.value },
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Main Heading Line 1 (සිංහල)</label>
                <input
                  type="text"
                  value={draft.hero.titleLeadSi}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      hero: { ...p.hero, titleLeadSi: e.target.value },
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Main Heading Line 2 Accent (සිංහල)</label>
                <input
                  type="text"
                  value={draft.hero.titleBrandSi}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      hero: { ...p.hero, titleBrandSi: e.target.value },
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Primary Button (EN / සිං)</label>
                <div className="grid grid-cols-2 gap-1.5">
                  <input
                    type="text"
                    value={draft.hero.exploreBtnEn}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        hero: { ...p.hero, exploreBtnEn: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                  <input
                    type="text"
                    value={draft.hero.exploreBtnSi}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        hero: { ...p.hero, exploreBtnSi: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>
              <div>
                <label className={labelClass}>Leasing / Service Buttons (EN)</label>
                <div className="grid grid-cols-2 gap-1.5">
                  <input
                    type="text"
                    value={draft.hero.leasingBtnEn}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        hero: { ...p.hero, leasingBtnEn: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                  <input
                    type="text"
                    value={draft.hero.serviceBtnEn}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        hero: { ...p.hero, serviceBtnEn: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Hero Subtitle (English)</label>
                <textarea
                  rows={2}
                  value={draft.hero.subtitleEn}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      hero: { ...p.hero, subtitleEn: e.target.value },
                    }))
                  }
                  className="w-full p-3 bg-[#f8fbff] border border-blue-200 rounded-lg text-xs text-[#0b2545]"
                />
              </div>
              <div>
                <label className={labelClass}>Hero Subtitle (සිංහල)</label>
                <textarea
                  rows={2}
                  value={draft.hero.subtitleSi}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      hero: { ...p.hero, subtitleSi: e.target.value },
                    }))
                  }
                  className="w-full p-3 bg-[#f8fbff] border border-blue-200 rounded-lg text-xs text-[#0b2545]"
                />
              </div>
            </div>
          </div>

          <div className="bg-white border border-blue-100 rounded-2xl p-6 space-y-4 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-sans text-sm font-bold text-[#0b2545] uppercase tracking-wider">
                  Hero Background Slideshow ({draft.hero.slides.length} slides)
                </h3>
                <p className="text-xs text-[#47688c]">
                  Upload your own showroom or bike banners, change labels, or reorder slides.
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddHeroSlide}
                className="inline-flex items-center gap-1.5 bg-[#0052cc] hover:bg-[#003d99] text-white px-4 py-2 text-xs font-bold rounded-full cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Hero Slide
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {draft.hero.slides.map((slide, idx) => (
                <div
                  key={slide.id}
                  className="bg-[#f8fbff] border border-blue-200 rounded-xl p-4 space-y-3"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-24 h-16 rounded-lg overflow-hidden bg-[#071f47] border border-blue-200 shrink-0">
                      <img
                        src={slide.src}
                        alt={slide.alt}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0 space-y-2">
                      <input
                        type="text"
                        value={slide.label}
                        placeholder="Featured label"
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            hero: {
                              ...p.hero,
                              slides: p.hero.slides.map((s, i) =>
                                i === idx ? { ...s, label: e.target.value } : s,
                              ),
                            },
                          }))
                        }
                        className="w-full h-8 px-2.5 bg-white border border-blue-200 rounded-lg text-xs font-semibold text-[#0b2545]"
                      />
                      <select
                        value={slide.category}
                        onChange={(e) =>
                          updateDraft((p) => ({
                            ...p,
                            hero: {
                              ...p.hero,
                              slides: p.hero.slides.map((s, i) =>
                                i === idx ? { ...s, category: e.target.value } : s,
                              ),
                            },
                          }))
                        }
                        className="w-full h-8 px-2 bg-white border border-blue-200 rounded-lg text-xs text-[#0b2545]"
                      >
                        <option value="All">All Vehicles</option>
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.titleEn}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={slide.src.startsWith('data:') ? '(Uploaded Image)' : slide.src}
                      readOnly={slide.src.startsWith('data:')}
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          hero: {
                            ...p.hero,
                            slides: p.hero.slides.map((s, i) =>
                              i === idx ? { ...s, src: e.target.value } : s,
                            ),
                          },
                        }))
                      }
                      className="flex-1 h-8 px-2.5 bg-white border border-blue-200 rounded-lg text-[11px] text-[#33557a]"
                    />
                    <label className="inline-flex items-center gap-1 bg-white hover:bg-blue-50 border border-blue-200 text-[#0052cc] px-2.5 h-8 rounded-lg text-[11px] font-bold cursor-pointer shrink-0">
                      {uploadingSlideIdx === idx ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Upload className="w-3.5 h-3.5" />
                      )}
                      Photo
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => void handleHeroSlideUpload(idx, e)}
                        className="sr-only"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => handleMoveHeroSlide(idx, -1)}
                      disabled={idx === 0}
                      title="Move up"
                      className="w-8 h-8 rounded-lg bg-white border border-blue-200 text-[#33557a] disabled:opacity-40 grid place-items-center cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMoveHeroSlide(idx, 1)}
                      disabled={idx === draft.hero.slides.length - 1}
                      title="Move down"
                      className="w-8 h-8 rounded-lg bg-white border border-blue-200 text-[#33557a] disabled:opacity-40 grid place-items-center cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteHeroSlide(idx)}
                      title="Remove slide"
                      className="w-8 h-8 rounded-lg bg-white border border-blue-200 text-[#003d99] hover:bg-blue-50 grid place-items-center cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: SERVICES, MAP & SECTION HEADINGS */}
      {subTab === 'sections' && (
        <div className="space-y-5">
          {/* Dealership Services Section */}
          <div className="bg-white border border-blue-100 rounded-2xl p-6 space-y-4 shadow-xs">
            <h3 className="font-sans text-sm font-bold text-[#0b2545] uppercase tracking-wider">
              Dealership Showcase &amp; 4 Service Cards
            </h3>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center bg-[#f8fbff] border border-blue-100 rounded-xl p-4">
              <div className="lg:col-span-3 h-28 rounded-lg overflow-hidden bg-white border border-blue-200">
                <img
                  src={draft.servicesSection.featureImage}
                  alt="Showroom Feature"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="lg:col-span-9 space-y-2">
                <label className={labelClass}>Dealership Feature Photo (URL or Upload)</label>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={
                      draft.servicesSection.featureImage.startsWith('data:')
                        ? '(Uploaded Custom Showroom Photo)'
                        : draft.servicesSection.featureImage
                    }
                    readOnly={draft.servicesSection.featureImage.startsWith('data:')}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        servicesSection: { ...p.servicesSection, featureImage: e.target.value },
                      }))
                    }
                    className="flex-1 min-w-0 w-full sm:w-auto sm:min-w-[200px] h-9 px-3 bg-white border border-blue-200 rounded-lg text-xs text-[#0b2545]"
                  />
                  <label className="inline-flex items-center gap-1.5 bg-[#0052cc] hover:bg-[#003d99] text-white px-4 h-9 rounded-full text-xs font-bold cursor-pointer">
                    {uploadingFeatureImg ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    Upload Showroom Photo
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFeatureImageUpload}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Section Heading (English)</label>
                <input
                  type="text"
                  value={draft.servicesSection.headingEn}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      servicesSection: { ...p.servicesSection, headingEn: e.target.value },
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Section Heading (සිංහල)</label>
                <input
                  type="text"
                  value={draft.servicesSection.headingSi}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      servicesSection: { ...p.servicesSection, headingSi: e.target.value },
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Description (English)</label>
                <textarea
                  rows={2}
                  value={draft.servicesSection.bodyEn}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      servicesSection: { ...p.servicesSection, bodyEn: e.target.value },
                    }))
                  }
                  className="w-full p-3 bg-[#f8fbff] border border-blue-200 rounded-lg text-xs text-[#0b2545]"
                />
              </div>
              <div>
                <label className={labelClass}>Description (සිංහල)</label>
                <textarea
                  rows={2}
                  value={draft.servicesSection.bodySi}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      servicesSection: { ...p.servicesSection, bodySi: e.target.value },
                    }))
                  }
                  className="w-full p-3 bg-[#f8fbff] border border-blue-200 rounded-lg text-xs text-[#0b2545]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {draft.servicesSection.cards.map((card, idx) => (
                <div
                  key={card.index}
                  className="bg-[#f8fbff] border border-blue-200 rounded-xl p-4 space-y-2.5"
                >
                  <p className="text-xs font-extrabold text-[#0052cc]">Service Card {card.index}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={card.titleEn}
                      placeholder="Title (EN)"
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          servicesSection: {
                            ...p.servicesSection,
                            cards: p.servicesSection.cards.map((c, i) =>
                              i === idx ? { ...c, titleEn: e.target.value } : c,
                            ),
                          },
                        }))
                      }
                      className="h-9 px-2.5 bg-white border border-blue-200 rounded-lg text-xs font-semibold text-[#0b2545]"
                    />
                    <input
                      type="text"
                      value={card.titleSi}
                      placeholder="Title (SI)"
                      onChange={(e) =>
                        updateDraft((p) => ({
                          ...p,
                          servicesSection: {
                            ...p.servicesSection,
                            cards: p.servicesSection.cards.map((c, i) =>
                              i === idx ? { ...c, titleSi: e.target.value } : c,
                            ),
                          },
                        }))
                      }
                      className="h-9 px-2.5 bg-white border border-blue-200 rounded-lg text-xs font-semibold text-[#0b2545]"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={card.descriptionEn}
                    placeholder="Description (EN)"
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        servicesSection: {
                          ...p.servicesSection,
                          cards: p.servicesSection.cards.map((c, i) =>
                            i === idx ? { ...c, descriptionEn: e.target.value } : c,
                          ),
                        },
                      }))
                    }
                    className="w-full p-2 bg-white border border-blue-200 rounded-lg text-xs text-[#33557a]"
                  />
                  <textarea
                    rows={2}
                    value={card.descriptionSi}
                    placeholder="Description (SI)"
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        servicesSection: {
                          ...p.servicesSection,
                          cards: p.servicesSection.cards.map((c, i) =>
                            i === idx ? { ...c, descriptionSi: e.target.value } : c,
                          ),
                        },
                      }))
                    }
                    className="w-full p-2 bg-white border border-blue-200 rounded-lg text-xs text-[#33557a]"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Categories, Map & Customer Slideshow Headings */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="bg-white border border-blue-100 rounded-2xl p-6 space-y-3 shadow-xs">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#0052cc]" />
                <h3 className="font-sans text-sm font-bold text-[#0b2545] uppercase tracking-wider">
                  Showroom Google Map &amp; Category Headings
                </h3>
              </div>

              <div>
                <label className={labelClass}>Google Maps Search / Pin Query</label>
                <input
                  type="text"
                  value={draft.mapSection.mapQuery}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      mapSection: { ...p.mapSection, mapQuery: e.target.value },
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className={labelClass}>Map Title (English)</label>
                  <input
                    type="text"
                    value={draft.mapSection.titleEn}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        mapSection: { ...p.mapSection, titleEn: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Map Title (සිංහල)</label>
                  <input
                    type="text"
                    value={draft.mapSection.titleSi}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        mapSection: { ...p.mapSection, titleSi: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Category Section Heading (EN)</label>
                  <input
                    type="text"
                    value={draft.categoriesSection.headingEn}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        categoriesSection: { ...p.categoriesSection, headingEn: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Category Section Heading (SI)</label>
                  <input
                    type="text"
                    value={draft.categoriesSection.headingSi}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        categoriesSection: { ...p.categoriesSection, headingSi: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            <div className="bg-white border border-blue-100 rounded-2xl p-6 space-y-3 shadow-xs">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-[#0052cc]" />
                <h3 className="font-sans text-sm font-bold text-[#0b2545] uppercase tracking-wider">
                  Customer Feedback &amp; Slideshow Box
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className={labelClass}>Reviews Heading (English)</label>
                  <input
                    type="text"
                    value={draft.reviewsSection.titleEn}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        reviewsSection: { ...p.reviewsSection, titleEn: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Reviews Heading (සිංහල)</label>
                  <input
                    type="text"
                    value={draft.reviewsSection.titleSi}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        reviewsSection: { ...p.reviewsSection, titleSi: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Slideshow Badge (English)</label>
                  <input
                    type="text"
                    value={draft.reviewsSection.slideshowBadgeEn}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        reviewsSection: { ...p.reviewsSection, slideshowBadgeEn: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Slideshow Badge (සිංහල)</label>
                  <input
                    type="text"
                    value={draft.reviewsSection.slideshowBadgeSi}
                    onChange={(e) =>
                      updateDraft((p) => ({
                        ...p,
                        reviewsSection: { ...p.reviewsSection, slideshowBadgeSi: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Customer Slideshow Speed</label>
                <select
                  value={draft.reviewsSection.slideshowIntervalMs}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      reviewsSection: {
                        ...p.reviewsSection,
                        slideshowIntervalMs: Number(e.target.value),
                      },
                    }))
                  }
                  className={inputClass}
                >
                  <option value={2000}>2 seconds</option>
                  <option value={3000}>3 seconds (Default)</option>
                  <option value={4500}>4.5 seconds</option>
                  <option value={6000}>6 seconds</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: SECURITY & INFO */}
      {subTab === 'security' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 bg-white border border-blue-100 rounded-2xl p-6 space-y-4 shadow-xs">
            <div className="flex items-center gap-2 text-[#0052cc] font-bold text-xs">
              <KeyRound className="w-4 h-4" />
              <span>Admin Vault Password Security</span>
            </div>
            {vaultMode === 'env' ? (
              <p className="text-xs text-[#33557a] leading-relaxed">
                Admin password is currently managed via the server{' '}
                <code className="font-mono text-[#0b2545]">ADMIN_PASSCODE</code> secret.
              </p>
            ) : (
              <form onSubmit={handleChangeAdminPassword} className="space-y-3">
                <input
                  type="password"
                  value={currPwd}
                  onChange={(e) => setCurrPwd(e.target.value)}
                  autoComplete="current-password"
                  placeholder="Current password"
                  className={inputClass}
                />
                <input
                  type="password"
                  value={newPwd}
                  onChange={(e) => setNewPwd(e.target.value)}
                  autoComplete="new-password"
                  placeholder="New password (min. 8 chars)"
                  className={inputClass}
                />
                <input
                  type="password"
                  value={confirmNewPwd}
                  onChange={(e) => setConfirmNewPwd(e.target.value)}
                  autoComplete="new-password"
                  placeholder="Confirm new password"
                  className={inputClass}
                />
                {pwdError && (
                  <p className="text-[11px] font-semibold text-[#003d99] bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
                    {pwdError}
                  </p>
                )}
                {pwdMessage && (
                  <p className="text-[11px] font-semibold text-[#0052cc] bg-[#eff6ff] border border-blue-200 rounded-lg px-3 py-2">
                    {pwdMessage}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={pwdBusy}
                  className="inline-flex items-center gap-2 bg-[#0b2545] hover:bg-[#0052cc] disabled:opacity-60 text-white px-4 py-2.5 text-xs font-bold rounded-full cursor-pointer"
                >
                  {pwdBusy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Update Admin Password
                </button>
              </form>
            )}
          </div>

          <div className="lg:col-span-6 bg-white border border-blue-100 rounded-2xl p-6 space-y-3 text-xs shadow-xs">
            <div className="flex items-center gap-2 text-[#0052cc] font-bold">
              <CheckCircle2 className="w-4 h-4" />
              <span>Live Showroom Summary</span>
            </div>
            <div className="space-y-2 text-[#33557a]">
              <p>
                <strong className="text-[#0b2545]">Showroom:</strong> {draft.brand.fullName}
              </p>
              <p>
                <strong className="text-[#0b2545]">Address:</strong> {draft.brand.addressEn}
              </p>
              <p>
                <strong className="text-[#0b2545]">Hours:</strong> {draft.brand.weekdaysEn}
              </p>
              <p>
                <strong className="text-[#0b2545]">Cloud Admin Email:</strong> {ADMIN_EMAIL}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
