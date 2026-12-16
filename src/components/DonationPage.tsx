import React, { useState, useMemo } from 'react';
import { Heart, Landmark, Copy, Check, QrCode, ArrowLeft, CheckCircle2, Wallet, Users } from 'lucide-react';
import { BankAccount, DonationRecord, PortalSettings } from '../types';
import PortalPageHeader from './PortalPageHeader';

interface DonationPageProps {
  settings: PortalSettings;
  donations: DonationRecord[];
  onAddDonation: (record: DonationRecord) => Promise<void> | void;
  onBackHome: () => void;
}

const PRESET_AMOUNTS = [50000, 100000, 250000, 500000, 1000000];

const PROGRAM_OPTIONS = [
  'Infaq Pembangunan Masjid & Asrama',
  'Beasiswa Santri Yatim & Dhuafa',
  'Operasional & Kitab Kuning Pesantren',
  'Shadaqah Jariyah Umum',
];

export default function DonationPage({
  settings,
  donations = [],
  onAddDonation,
  onBackHome,
}: DonationPageProps) {
  const activeAccounts = useMemo<BankAccount[]>(() => {
    const list = Array.isArray(settings.rekeningList) ? settings.rekeningList : [];
    const selectedIds = Array.isArray(settings.donationBankIds) ? settings.donationBankIds : [];
    const filtered = selectedIds.length > 0 ? list.filter((b) => selectedIds.includes(b.id)) : list;
    if (filtered.length > 0) return filtered;
    if (settings.pesantrenBankAccountNumber) {
      return [
        {
          id: 'default-donasi',
          bankName: settings.pesantrenBankName || 'Bank Syariah Indonesia (BSI)',
          accountNumber: settings.pesantrenBankAccountNumber,
          accountName: settings.pesantrenBankAccountName || settings.schoolName,
          isMain: true,
        },
      ];
    }
    return [];
  }, [settings]);

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [donorName, setDonorName] = useState('');
  const [amountInput, setAmountInput] = useState('100000');
  const [program, setProgram] = useState(PROGRAM_OPTIONS[0]);
  const [selectedBankId, setSelectedBankId] = useState<string>(activeAccounts[0]?.id || '');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [submitError, setSubmitError] = useState('');

  const effectiveBank = useMemo(() => {
    return activeAccounts.find((b) => b.id === selectedBankId) || activeAccounts[0];
  }, [activeAccounts, selectedBankId]);

  const numericAmount = Math.max(0, Number(String(amountInput).replace(/[^0-9]/g, '')) || 0);

  const handleCopyAccount = (id: string, accountNumber: string) => {
    if (navigator.clipboard && accountNumber) {
      navigator.clipboard.writeText(accountNumber).catch(() => {});
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2200);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setSubmitSuccess('');

    if (!donorName.trim()) {
      setSubmitError('Mohon isi Nama Donatur terlebih dahulu (boleh diisi Hamba Allah).');
      return;
    }
    if (numericAmount < 1000) {
      setSubmitError('Nominal donasi minimal Rp 1.000.');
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
        program,
        paymentMethod: effectiveBank ? `Transfer / QRIS ${effectiveBank.bankName}` : 'Transfer Bank',
        bankName: effectiveBank?.bankName || settings.pesantrenBankName || 'BSI',
        accountNumber: effectiveBank?.accountNumber || settings.pesantrenBankAccountNumber || '',
        notes: notes.trim(),
        status: 'Menunggu',
        createdAt: new Date().toISOString(),
      };
      await onAddDonation(newDonation);
      setSubmitSuccess(
        `Jazakumullahu Khairan Katsiran, data donasi atas nama ${newDonation.donorName} sebesar Rp ${numericAmount.toLocaleString('id-ID')} telah dicatat dan diteruskan ke Bendahara Pesantren.`
      );
      setDonorName('');
      setNotes('');
    } catch {
      setSubmitError('Gagal mencatat donasi. Silakan coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmedDonations = useMemo(() => {
    return (Array.isArray(donations) ? donations : []).slice().sort((a, b) => {
      const da = a.createdAt || a.date || '';
      const db = b.createdAt || b.date || '';
      return db.localeCompare(da);
    });
  }, [donations]);

  const totalTerkumpul = useMemo(() => {
    return confirmedDonations
      .filter((d) => d.status === 'Terkonfirmasi')
      .reduce((acc, d) => acc + (Number(d.amount) || 0), 0);
  }, [confirmedDonations]);

  const qrPayloadText = `DONASI ${settings.schoolName} | ${effectiveBank?.bankName || 'BSI'} ${effectiveBank?.accountNumber || ''} | Nominal Rp ${numericAmount.toLocaleString('id-ID')}`;
  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(
    effectiveBank?.qrisString || qrPayloadText
  )}`;

  return (
    <div className="min-h-full bg-emerald-950 py-6 sm:py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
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
          yearLabel="Layanan Shadaqah Jariyah"
          title="Salurkan Donasi Terbaik Anda"
          subtitle={`Pondok Pesantren Al-Asy'ariyah • Mancengan Barat, Modung, Bangkalan`}
          imageUrl={settings.heroImages?.[0] || settings.heroImageUrl || '/assets/aistudio/IMG_20260826_054619_658_fe99f9ad.jpg'}
        />

        {/* Ringkasan & Rekening Donasi + Form Konfirmasi */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* KIRI: Rekening Donasi Resmi & QRIS */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white rounded-3xl shadow-xl border border-emerald-100 p-5 sm:p-6 space-y-4 text-left">
              <div className="flex items-center gap-2.5 border-b border-emerald-100 pb-3">
                <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <Landmark className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-black text-emerald-950">Rekening Donasi Resmi</h2>
                  <p className="text-[11px] text-slate-500">Salurkan melalui rekening resmi pesantren di bawah ini</p>
                </div>
              </div>

              {activeAccounts.length > 0 ? (
                <div className="space-y-3">
                  {activeAccounts.map((acc) => {
                    const isSelected = effectiveBank?.id === acc.id;
                    return (
                      <div
                        key={acc.id}
                        onClick={() => setSelectedBankId(acc.id)}
                        className={`p-4 rounded-2xl border transition cursor-pointer ${
                          isSelected
                            ? 'bg-emerald-50/90 border-emerald-600 shadow-sm'
                            : 'bg-slate-50 border-slate-200 hover:border-emerald-300'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-black text-emerald-900 uppercase tracking-wide">
                            {acc.bankName}
                          </span>
                          {acc.isMain && (
                            <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-md border border-amber-200">
                              Utama
                            </span>
                          )}
                        </div>
                        <div className="mt-2 flex items-center justify-between gap-2 bg-white px-3 py-2 rounded-xl border border-emerald-100">
                          <span className="font-mono font-black text-sm sm:text-base text-slate-900 tracking-wider">
                            {acc.accountNumber}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCopyAccount(acc.id, acc.accountNumber);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-bold transition cursor-pointer shrink-0"
                          >
                            {copiedId === acc.id ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-amber-300" />
                                <span>Disalin</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                <span>Salin</span>
                              </>
                            )}
                          </button>
                        </div>
                        <p className="text-[11px] text-slate-600 font-semibold mt-2">
                          a.n. {acc.accountName}
                        </p>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 font-medium">
                  Rekening donasi belum diatur oleh admin. Silakan hubungi sekretariat pesantren.
                </div>
              )}

              {/* QRIS Donasi */}
              <div className="pt-3 border-t border-emerald-100 text-center space-y-2.5">
                <div className="flex items-center justify-center gap-1.5 text-xs font-extrabold text-emerald-900">
                  <QrCode className="h-4 w-4 text-emerald-700" />
                  <span>Scan QRIS Infaq & Donasi</span>
                </div>
                <div className="inline-block p-3 bg-white rounded-2xl border-2 border-emerald-200 shadow-sm">
                  <img
                    src={qrImageUrl}
                    alt="QRIS Donasi Pesantren"
                    className="w-40 h-40 object-contain mx-auto"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <p className="text-[11px] text-slate-500">
                  Nominal pratinjau QR: <strong className="text-emerald-800">Rp {numericAmount.toLocaleString('id-ID')}</strong>
                </p>
              </div>
            </div>

            <div className="bg-emerald-900/50 border border-emerald-700/60 rounded-2xl p-4 text-white flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-amber-400 text-emerald-950">
                  <Wallet className="h-5 w-5" />
                </div>
                <div className="text-left">
                  <p className="text-[11px] text-emerald-200 font-semibold">Total Donasi Terkonfirmasi</p>
                  <p className="text-lg font-black text-amber-300">
                    Rp {totalTerkumpul.toLocaleString('id-ID')}
                  </p>
                </div>
              </div>
              <div className="text-right text-[11px] text-emerald-200 font-semibold">
                {confirmedDonations.filter((d) => d.status === 'Terkonfirmasi').length} Donatur
              </div>
            </div>
          </div>

          {/* KANAN: Formulir Konfirmasi Donasi */}
          <div className="lg:col-span-7 bg-white rounded-3xl shadow-xl border border-emerald-100 p-5 sm:p-7 text-left space-y-5">
            <div className="flex items-center gap-2.5 border-b border-emerald-100 pb-3">
              <div className="p-2 rounded-xl bg-amber-50 text-amber-600 border border-amber-200">
                <Heart className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-black text-emerald-950">
                  Formulir Konfirmasi Donasi
                </h2>
                <p className="text-xs text-slate-500">
                  Isi nama dan nominal transfer Anda agar tercatat rapi di pembukuan pesantren.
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
                  Nama Donatur / Dermawan <span className="text-rose-600">*</span>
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
                  Nominal Donasi (Rp) <span className="text-rose-600">*</span>
                </label>
                <div className="flex flex-wrap gap-2 mb-2">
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-extrabold text-slate-700 mb-1.5">
                    Peruntukan / Program Donasi
                  </label>
                  <select
                    value={program}
                    onChange={(e) => setProgram(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 outline-none text-xs font-bold text-slate-800"
                  >
                    {PROGRAM_OPTIONS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-700 mb-1.5">
                    Rekening Tujuan Transfer
                  </label>
                  <select
                    value={effectiveBank?.id || ''}
                    onChange={(e) => setSelectedBankId(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 outline-none text-xs font-bold text-slate-800"
                  >
                    {activeAccounts.map((acc) => (
                      <option key={acc.id} value={acc.id}>
                        {acc.bankName} - {acc.accountNumber}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1.5">
                  Doa / Catatan (Opsional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Tuliskan doa khusus atau keterangan transfer (mis. transfer dari BSI atas nama...)"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 outline-none text-xs text-slate-800"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 text-white rounded-xl font-extrabold text-xs sm:text-sm shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <Heart className="h-4 w-4 text-amber-300" />
                <span>{isSubmitting ? 'Menyimpan Data Donasi...' : 'Catat & Konfirmasi Donasi'}</span>
              </button>
            </form>
          </div>
        </div>

        {/* Daftar Donatur Tercatat */}
        <div className="bg-white rounded-3xl shadow-xl border border-emerald-100 p-5 sm:p-7 text-left space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-100 pb-3">
            <div className="flex items-center gap-2.5">
              <Users className="h-5 w-5 text-emerald-700" />
              <h3 className="text-sm sm:text-base font-black text-emerald-950">
                Daftar Donatur & Infaq Pesantren
              </h3>
            </div>
            <span className="text-xs font-bold text-emerald-700">
              {confirmedDonations.length} Catatan Donasi
            </span>
          </div>

          {confirmedDonations.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-emerald-50 text-emerald-900 font-extrabold border-b border-emerald-100">
                  <tr>
                    <th className="py-2.5 px-3">Tanggal</th>
                    <th className="py-2.5 px-3">Nama Donatur</th>
                    <th className="py-2.5 px-3">Program / Tujuan</th>
                    <th className="py-2.5 px-3 text-right">Nominal</th>
                    <th className="py-2.5 px-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {confirmedDonations.map((don) => (
                    <tr key={don.id} className="hover:bg-emerald-50/40">
                      <td className="py-2.5 px-3 font-mono text-slate-500 whitespace-nowrap">{don.date}</td>
                      <td className="py-2.5 px-3 font-bold text-slate-900">{don.donorName}</td>
                      <td className="py-2.5 px-3 text-slate-600">{don.program || 'Infaq Pesantren'}</td>
                      <td className="py-2.5 px-3 text-right font-black text-emerald-800 whitespace-nowrap">
                        Rp {(Number(don.amount) || 0).toLocaleString('id-ID')}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold ${
                            don.status === 'Terkonfirmasi'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {don.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-xs text-slate-500 py-4 text-center">
              Belum ada catatan donasi. Jadilah donatur pertama hari ini.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
