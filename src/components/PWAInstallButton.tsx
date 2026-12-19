import React, { useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import type { Language } from '../types/showroom';

interface PWAInstallButtonProps {
  language: Language;
  variant?: 'drawer' | 'footer';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  language,
  variant = 'drawer',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const label =
    language === 'si' ? 'App එක Install කරන්න' : 'Install Showroom App';

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowIOSGuide(true);
  };

  const buttonClass =
    variant === 'footer'
      ? 'inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/25 text-white px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap'
      : 'w-full inline-flex items-center justify-center gap-2 bg-[#eff6ff] hover:bg-blue-100 border border-blue-200 text-[#0052cc] px-4 py-2.5 rounded-full text-xs font-bold transition-colors cursor-pointer';

  // Hide only if already installed; otherwise allow native prompt on Android/Desktop
  // or clear instructions on iOS Safari / browsers without beforeinstallprompt
  return (
    <>
      <button type="button" onClick={() => void handleClick()} className={buttonClass}>
        {isInstallable ? (
          <Download className="w-3.5 h-3.5 shrink-0" />
        ) : (
          <Smartphone className="w-3.5 h-3.5 shrink-0" />
        )}
        <span>{label}</span>
      </button>

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-[#071f47]/60 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-label={label}
          onClick={() => setShowIOSGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white border border-blue-100 p-6 shadow-2xl text-[#0b2545]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#0052cc] text-white grid place-items-center shrink-0">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#0b2545]">
                    {language === 'si' ? 'Home Screen එකට දාගන්න' : 'Add to Home Screen'}
                  </h3>
                  <p className="text-[11px] text-[#47688c]">THARANGA TVS MOTORS App</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                aria-label="Close"
                className="w-8 h-8 rounded-full hover:bg-blue-50 grid place-items-center text-[#47688c] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-4 space-y-2.5 text-xs text-[#33557a] leading-relaxed">
                <li className="flex items-start gap-2">
                  <span className="font-bold text-[#0052cc] shrink-0">1.</span>
                  <span>
                    {language === 'si' ? (
                      <>
                        Safari බ්‍රව්සරයේ යට තියෙන <Share className="inline w-3.5 h-3.5 mx-0.5 text-[#0052cc]" />{' '}
                        <strong>Share</strong> බටන් එක ඔබන්න.
                      </>
                    ) : (
                      <>
                        Tap the <Share className="inline w-3.5 h-3.5 mx-0.5 text-[#0052cc]" />{' '}
                        <strong>Share</strong> button in Safari.
                      </>
                    )}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-[#0052cc] shrink-0">2.</span>
                  <span>
                    {language === 'si' ? (
                      <>
                        පහළට ගිහින් <strong>&ldquo;Add to Home Screen&rdquo;</strong> තෝරන්න.
                      </>
                    ) : (
                      <>
                        Scroll down and tap <strong>&ldquo;Add to Home Screen&rdquo;</strong>.
                      </>
                    )}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-[#0052cc] shrink-0">3.</span>
                  <span>
                    {language === 'si' ? (
                      <>
                        <strong>Add</strong> ඔබපුවම Phone එකේ App එකක් වගේ open වෙයි!
                      </>
                    ) : (
                      <>
                        Tap <strong>Add</strong> to launch Tharanga TVS like a native app.
                      </>
                    )}
                  </span>
                </li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-2.5 text-xs text-[#33557a] leading-relaxed">
                <li className="flex items-start gap-2">
                  <span className="font-bold text-[#0052cc] shrink-0">1.</span>
                  <span>
                    {language === 'si'
                      ? 'Chrome හෝ Edge බ්‍රව්සරයේ ඉහළ දකුණේ තියෙන ⋮ මෙනුව ඔබන්න.'
                      : 'Open your browser menu (⋮) in Chrome or Edge.'}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-[#0052cc] shrink-0">2.</span>
                  <span>
                    {language === 'si' ? (
                      <>
                        <strong>&ldquo;Install app&rdquo;</strong> හෝ{' '}
                        <strong>&ldquo;Add to Home screen&rdquo;</strong> තෝරන්න.
                      </>
                    ) : (
                      <>
                        Select <strong>&ldquo;Install app&rdquo;</strong> or{' '}
                        <strong>&ldquo;Add to Home screen&rdquo;</strong>.
                      </>
                    )}
                  </span>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="mt-5 w-full bg-[#0052cc] hover:bg-[#003d99] text-white py-2.5 rounded-full text-xs font-bold transition-colors cursor-pointer"
            >
              {language === 'si' ? 'හරි, තේරුණා' : 'Got it'}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
