import React, { useState } from 'react';
import { Download, Smartphone, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'icon' | 'card';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'card',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (variant === 'icon') {
    if (!isInstallable) return null;
    return (
      <button
        type="button"
        onClick={() => void install()}
        aria-label="Pasang aplikasi di HP"
        title="Pasang aplikasi di HP"
        className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full border border-[#C89D3C]/30 bg-[#231E17] hover:border-[#E5C158]/70 hover:bg-[#2B251B] active:scale-95 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C158]"
      >
        <Download className="w-[18px] h-[18px] text-[#E5C158]" />
      </button>
    );
  }

  return (
    <>
      <div className="pt-5">
        <p className="px-1 mb-2.5 text-[13px] font-semibold tracking-tight text-[#7A6F5A] dark:text-[#B5A88F]">
          Aplikasi di HP
        </p>

        <div className="rounded-2xl bg-[#FCFBF8] dark:bg-[#191611] border border-[#E6DEC8] dark:border-[#2C2519] px-5 py-4 flex items-center justify-between gap-4 shadow-2xs">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#221D16] to-[#120F0C] border border-[#C89D3C]/40 flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5 text-[#E5C158]" />
            </div>
            <div className="min-w-0">
              <div className="text-[15px] font-semibold text-[#1C1812] dark:text-[#F7F3E8] leading-snug">
                Pasang di Layar Utama
              </div>
              <p className="text-[12.5px] leading-relaxed text-[#675C4A] dark:text-[#AFA289] mt-0.5">
                {isInstallable
                  ? 'Akses cepat seperti aplikasi dan tetap bisa dipakai saat offline.'
                  : isIOS
                    ? 'Tambahkan ke layar utama iPhone atau iPad lewat Safari.'
                    : 'Pasang sebagai aplikasi PWA agar tampil layar penuh dan bisa offline.'}
              </p>
            </div>
          </div>

          {isInstallable ? (
            <button
              type="button"
              onClick={() => void install()}
              className="px-4 py-2 rounded-xl bg-gradient-to-b from-[#C99B2E] to-[#986B10] hover:brightness-105 active:scale-95 text-white text-xs font-semibold whitespace-nowrap shrink-0 shadow-xs transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8891E]"
            >
              Pasang
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowGuide(true)}
              className="px-3.5 py-2 rounded-xl border border-[#DFCFA8] dark:border-[#3D3321] bg-[#F7F1E3] dark:bg-[#221D14] hover:border-[#C89D3C] text-[#8C610B] dark:text-[#E5C158] text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8891E]"
            >
              Cara
            </button>
          )}
        </div>
      </div>

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Panduan pemasangan aplikasi"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55 backdrop-blur-[2px] p-4"
        >
          <div className="w-full max-w-sm rounded-2xl bg-[#FCFBF8] dark:bg-[#191611] border border-[#DFCFA8] dark:border-[#342C1E] p-5 shadow-2xl text-[#1C1812] dark:text-[#F7F3E8]">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-base font-semibold">
                {isIOS ? 'Pasang di iPhone / iPad' : 'Pasang di HP Android'}
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Tutup panduan"
                className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#7D725D] hover:bg-[#F5EEDC] dark:hover:bg-[#252018]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-3 space-y-2 text-sm text-[#5A5040] dark:text-[#D5C9B0] list-decimal list-inside leading-relaxed">
                <li>
                  Ketuk ikon{' '}
                  <span className="inline-flex items-center gap-1 font-semibold text-[#94680E] dark:text-[#E5C158]">
                    <Share className="w-3.5 h-3.5" /> Bagikan
                  </span>{' '}
                  di toolbar Safari.
                </li>
                <li>
                  Gulir ke bawah lalu pilih{' '}
                  <strong className="font-semibold text-[#1C1812] dark:text-[#F7F3E8]">
                    Tambahkan ke Layar Utama
                  </strong>
                  .
                </li>
                <li>
                  Ketuk <strong className="font-semibold">Tambah</strong> di pojok kanan atas.
                </li>
              </ol>
            ) : (
              <ol className="mt-3 space-y-2 text-sm text-[#5A5040] dark:text-[#D5C9B0] list-decimal list-inside leading-relaxed">
                <li>Buka tautan aplikasi ini di Google Chrome.</li>
                <li>
                  Ketuk menu titik tiga (<strong>⋮</strong>) di pojok kanan atas browser.
                </li>
                <li>
                  Pilih{' '}
                  <strong className="font-semibold text-[#1C1812] dark:text-[#F7F3E8]">
                    Instal aplikasi
                  </strong>{' '}
                  atau <strong>Tambahkan ke layar utama</strong>.
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full h-10 rounded-xl bg-gradient-to-b from-[#C99B2E] to-[#986B10] text-white text-sm font-semibold hover:brightness-105 transition-all cursor-pointer"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </>
  );
};
