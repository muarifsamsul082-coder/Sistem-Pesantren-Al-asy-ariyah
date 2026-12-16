import React, { useState, useMemo, useEffect } from 'react';
import { Heart, QrCode, ArrowLeft, CheckCircle2 } from 'lucide-react';
import QRCode from 'qrcode';
import { BankAccount, DonationRecord, PortalSettings } from '../types';
import { generateDynamicQrisString, generateQrisQrCodeWithLogo } from '../lib/qris';
import PortalPageHeader from './PortalPageHeader';

interface DonationPageProps {
  settings: PortalSettings;
  donations?: DonationRecord[];
  onAddDonation: (record: DonationRecord) => Promise<void> | void;
  onBackHome: () => void;
}

const PRESET_AMOUNTS = [50000, 100000, 250000, 500000, 1000000];

export default function DonationPage({
  settings,
  onAddDonation,
  onBackHome,
}: DonationPageProps) {
  const effectiveBank = useMemo<BankAccount | undefined>(() => {
    const list = Array.isArray(settings.rekeningList) ? settings.rekeningList : [];
    const selectedIds = Array.isArray(settings.donationBankIds) ? settings.donationBankIds : [];
    const filtered = selectedIds.length > 0 ? list.filter((b) => selectedIds.includes(b.id)) : list;
    const picked = filtered.find((b) => b.isMain) || filtered[0] || list.find((b) => b.isMain) || list[0];
    if (picked) return picked;
    if (settings.pesantrenBankAccountNumber || settings.qrisString) {
      return {
        id: 'default-donasi',
        bankName: settings.pesantrenBankName || 'QRIS Pesantren',
        accountNumber: settings.pesantrenBankAccountNumber || '',
        accountName: settings.pesantrenBankAccountName || settings.schoolName,
        isMain: true,
        qrisString: settings.qrisString,
      };
    }
    return undefined;
  }, [settings]);

  const [donorName, setDonorName] = useState('');
  const [amountInput, setAmountInput] = useState('100000');
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [submitError, setSubmitError] = useState('');

  const numericAmount = Math.max(0, Number(String(amountInput).replace(/[^0-9]/g, '')) || 0);

  useEffect(() => {
    let cancelled = false;
    const payload = generateDynamicQrisString({
      merchantName: effectiveBank?.accountName || settings.schoolName || "PONPES AL-ASY'ARIYAH",
      accountName: effectiveBank?.accountName || settings.schoolName,
      merchantCity: 'BANGKALAN',
      amount: numericAmount,
      billId: 'DONASI-PESANTREN',
      bankName: effectiveBank?.bankName || 'QRIS Pesantren',
      accountNumber: effectiveBank?.accountNumber || '',
      rawStaticQris: effectiveBank?.qrisString || settings.qrisString,
    });

    generateQrisQrCodeWithLogo(payload, settings.logoUrl || '/pesantren_logo.jpg', {
      width: 280,
      margin: 2,
      color: { dark: '#064e3b', light: '#ffffff' },
    })
      .then((url) => {
        if (!cancelled) setQrCodeDataUrl(url);
      })
      .catch(() => {
        QRCode.toDataURL(payload, { width: 260, margin: 2, errorCorrectionLevel: 'H' })
          .then((url) => {
            if (!cancelled) setQrCodeDataUrl(url);
          })
          .catch(() => {});
      });

    return () => {
      cancelled = true;
    };
  }, [effectiveBank, numericAmount, settings.schoolName, settings.qrisString, settings.logoUrl]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setSubmitSuccess('');

    if (!donorName.trim()) {
      setSubmitError('Mohon isi Nama Donatur terlebih dahulu.');
      return;
    }
    if (numericAmount < 1000) {
      setSubmitError('Jumlah donasi minimal Rp 1.000.');
      return;
    }

    setIsSubmitting(true);
    try {
      const today = new Date().toISOString().split('T')[0];
      const newDonation: DonationRecord = {
        id: `don_${Date.now()}_${Math.floor(100 + Math.random() * 900)}`,
        donorName: donorName.trim(),
        amount: numericAmount,
        date: today,
        program: 'Infaq & Donasi Pesantren',
        paymentMethod: 'QRIS Pesantren',
        bankName: effectiveBank?.bankName || 'QRIS Pesantren',
        accountNumber: effectiveBank?.accountNumber || '',
        notes: '',
        status: 'Menunggu',
        createdAt: new Date().toISOString(),
      };
      await onAddDonation(newDonation);
      setSubmitSuccess(
        `Jazakumullahu Khairan Katsiran, donasi atas nama ${newDonation.donorName} sejumlah Rp ${numericAmount.toLocaleString('id-ID')} telah dicatat.`
      );
      setDonorName('');
    } catch {
      setSubmitError('Gagal mencatat donasi. Silakan coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-full bg-emerald-950 py-6 sm:py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-900/70 hover:bg-emerald-800 text-emerald-100 border border-emerald-700/60 text-xs font-bold transition cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4 text-amber-300" />
            <span>Kembali ke Beranda</span>
          </button>
        </div>

        <PortalPageHeader
          badge="DONASI & INFAQ PESANTREN"
          yearLabel="Scan QRIS Resmi"
          title="Salurkan Donasi Terbaik Anda"
          subtitle="Pondok Pesantren Al-Asy'ariyah • Mancengan Barat, Modung, Bangkalan"
          imageUrl={settings.heroImages?.[0] || settings.heroImageUrl || '/assets/aistudio/IMG_20260826_054619_658_fe99f9ad.jpg'}
        />

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* KIRI: Scan QRIS Donasi */}
          <div className="md:col-span-5 bg-white rounded-3xl shadow-xl border border-emerald-100 p-6 text-center space-y-4">
            <div className="inline-flex items-center justify-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-black">
              <QrCode className="h-4 w-4 text-emerald-700" />
              <span>Scan QRIS Donasi</span>
            </div>

            <div className="inline-block p-3 bg-white rounded-2xl border-2 border-emerald-200 shadow-sm">
              {qrCodeDataUrl ? (
                <img
                  src={qrCodeDataUrl}
                  alt="QRIS Donasi Pesantren"
                  className="w-48 h-48 object-contain mx-auto"
                />
              ) : (
                <div className="w-48 h-48 bg-slate-100 animate-pulse rounded-xl flex items-center justify-center text-xs text-slate-400">
                  Memuat QRIS...
                </div>
              )}
            </div>

            <div className="space-y-1">
              <p className="text-xs font-bold text-slate-700">
                Pindai QRIS melalui aplikasi bank atau e-wallet Anda
              </p>
              <p className="text-xs text-emerald-800 font-black">
                Nominal: Rp {numericAmount.toLocaleString('id-ID')}
              </p>
            </div>
          </div>

          {/* KANAN: Formulir Donasi (Hanya Nama & Jumlah) */}
          <div className="md:col-span-7 bg-white rounded-3xl shadow-xl border border-emerald-100 p-6 sm:p-7 text-left space-y-5">
            <div className="flex items-center gap-2.5 border-b border-emerald-100 pb-3">
              <div className="p-2 rounded-xl bg-amber-50 text-amber-600 border border-amber-200">
                <Heart className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-black text-emerald-950">
                  Data Donasi
                </h2>
                <p className="text-xs text-slate-500">
                  Masukkan nama dan jumlah donasi yang telah Anda salurkan melalui QRIS.
                </p>
              </div>
            </div>

            {submitSuccess && (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{submitSuccess}</span>
              </div>
            )}

            {submitError && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold">
                {submitError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1.5">
                  Nama Donatur <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={donorName}
                  onChange={(e) => setDonorName(e.target.value)}
                  placeholder="Contoh: H. Ahmad Fauzi / Hamba Allah"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 outline-none text-sm font-semibold text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1.5">
                  Jumlah Donasi (Rp) <span className="text-rose-600">*</span>
                </label>
                <div className="flex flex-wrap gap-2 mb-2.5">
                  {PRESET_AMOUNTS.map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setAmountInput(String(amt))}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                        numericAmount === amt
                          ? 'bg-emerald-800 text-white border-emerald-800'
                          : 'bg-emerald-50 text-emerald-900 border-emerald-200 hover:bg-emerald-100'
                      }`}
                    >
                      Rp {amt.toLocaleString('id-ID')}
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  min={1000}
                  step={1000}
                  required
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 outline-none text-sm font-black text-emerald-900"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 text-white rounded-xl font-extrabold text-xs sm:text-sm shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <Heart className="h-4 w-4 text-amber-300" />
                <span>{isSubmitting ? 'Menyimpan...' : 'Kirim Konfirmasi Donasi'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
