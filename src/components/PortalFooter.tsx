import React from 'react';
import { MapPin, Phone, Mail } from 'lucide-react';
import { PortalSettings } from '../types';

interface PortalFooterProps {
  settings: PortalSettings;
  setView?: (view: string) => void;
}

export default function PortalFooter({ settings, setView }: PortalFooterProps) {
  return (
    <footer className="bg-gradient-to-r from-emerald-900 via-teal-950 to-emerald-950 text-white pt-10 pb-6 px-4 shadow-inner mt-auto w-full border-t border-emerald-800/60">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 text-xs font-sans text-left">
        <div className="space-y-3">
          <span className="font-sans font-bold text-sm tracking-widest uppercase text-amber-400 block">
            {settings.schoolName}
          </span>
          <p className="text-emerald-100/90 leading-relaxed font-sans">
            Menghubungkan khidmat kepesantrenan berasaskan nilai-nilai luhur dan tantangan peradaban modern.
          </p>
        </div>

        <div className="space-y-3">
          <span className="font-serif font-semibold text-xs tracking-widest uppercase text-amber-200 block">
            Kontak Kantor Sekretariat
          </span>
          <div className="space-y-2 text-emerald-100 font-sans">
            <p className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-amber-400 shrink-0" />
              <span>{settings.address}</span>
            </p>
            <p className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-amber-400 shrink-0" />
              <span>{settings.phone}</span>
            </p>
            <p className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-amber-400 shrink-0" />
              <span>{settings.email}</span>
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <span className="font-serif font-semibold text-xs tracking-widest uppercase text-amber-200 block">
            Layanan Portal & Administrasi
          </span>
          <div className="space-y-2 text-emerald-100 font-sans">
            {setView ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setView('profile');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="block text-left hover:text-amber-300 transition cursor-pointer"
                >
                  • Visi & Misi Pesantren
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setView('ppdb');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="block text-left hover:text-amber-300 transition cursor-pointer"
                >
                  • Pendaftaran Santri Baru (Online PCSB)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setView('donasi');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="block text-left hover:text-amber-300 transition cursor-pointer"
                >
                  • Donasi & Infaq Pembangunan Pesantren
                </button>
              </>
            ) : (
              <>
                <p>• Pendaftaran Santri Baru (Online PCSB)</p>
                <p>• Layanan Tagihan Madrasah & Buku</p>
                <p>• Donasi & Infaq Pembangunan Pesantren</p>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-emerald-800/80 mt-8 pt-4 text-center text-emerald-300 text-[10px] pb-1">
        © 2026 {settings.schoolName}. Hak Cipta Dilindungi.
      </div>
    </footer>
  );
}
