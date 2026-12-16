import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, GraduationCap, Play, X, Landmark, CheckCircle } from 'lucide-react';
import { isPpdbCurrentlyActive } from '../lib/dateUtils';
import ModalPortal from './ModalPortal';
import masjidStudyImg from '../assets/images/pesantren_masjid_study_1797409116585.jpg';
import campusEveningImg from '../assets/images/pesantren_campus_evening_1797409115493.jpg';

interface HeroProps {
  onJoinPCSB: () => void;
  schoolName?: string;
  tagline?: string;
  heroImageUrl?: string;
  heroImages?: string[];
  profileVideoUrl?: string;
  ppdbOpen?: boolean;
  ppdbStartDate?: string;
  ppdbEndDate?: string;
}

const DEFAULT_HERO_SLIDES = [
  '/assets/aistudio/IMG_20260826_054619_658_fe99f9ad.jpg',
  '/pesantren_hero.jpg',
  masjidStudyImg,
  campusEveningImg,
];

export default function Hero({
  onJoinPCSB,
  schoolName = "Pondok Pesantren Al-Asy'ariyah",
  tagline = "Mencetak Generasi Qur'ani, Berakhlakul Karimah, Unggul, dan Mandiri",
  heroImageUrl = '/pesantren_hero.jpg',
  heroImages,
  profileVideoUrl,
  ppdbOpen,
  ppdbStartDate,
  ppdbEndDate,
}: HeroProps) {
  const ppdbStatus = isPpdbCurrentlyActive({ ppdbOpen, ppdbStartDate, ppdbEndDate });
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);

  const slides = useMemo(() => {
    const customList = Array.isArray(heroImages)
      ? heroImages.map((u) => String(u || '').trim()).filter(Boolean)
      : [];
    if (customList.length > 0) {
      return customList;
    }
    if (heroImageUrl && heroImageUrl.trim() && heroImageUrl.trim() !== '/pesantren_hero.jpg') {
      return [heroImageUrl.trim(), ...DEFAULT_HERO_SLIDES];
    }
    return DEFAULT_HERO_SLIDES;
  }, [heroImages, heroImageUrl]);

  useEffect(() => {
    setSlideIdx(0);
  }, [slides.length]);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const activeSlideUrl = slides[slideIdx % slides.length] || '/pesantren_hero.jpg';

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.14,
        delayChildren: 0.08,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 18 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] as const },
    },
  };

  const resolvedVideoUrl =
    profileVideoUrl && profileVideoUrl.trim()
      ? profileVideoUrl.trim()
      : 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=0&rel=0';

  return (
    <div className="relative bg-emerald-950 text-white overflow-hidden py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8 shadow-inner border-b border-emerald-800/40">
      {/* Full-bleed rotating background slideshow (5 seconds interval) */}
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
        <AnimatePresence mode="sync">
          <motion.img
            key={`${slideIdx}-${activeSlideUrl.slice(0, 64)}`}
            src={activeSlideUrl}
            alt={schoolName}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 0.42, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.0, ease: 'easeInOut' }}
            onError={(e) => {
              const img = e.currentTarget;
              if (img.dataset.fallbackApplied !== '1') {
                img.dataset.fallbackApplied = '1';
                img.src = '/pesantren_hero.jpg';
              }
            }}
            className="absolute inset-0 w-full h-full object-cover object-center"
            referrerPolicy="no-referrer"
          />
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-950/85 via-emerald-950/75 to-teal-950/85" />
      </div>

      <div className="max-w-4xl mx-auto relative z-10 text-center">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: false, amount: 0.2 }}
          className="space-y-5"
        >
          {ppdbStatus.isActive && (
            <motion.div
              variants={itemVariants}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-amber-400 text-emerald-950 rounded-xl text-xs sm:text-sm font-extrabold tracking-wide shadow-md uppercase cursor-default"
            >
              <GraduationCap className="h-4 w-4 shrink-0 text-emerald-950" />
              <span>{ppdbStatus.unifiedNoticeText}</span>
            </motion.div>
          )}

          <motion.h1
            variants={itemVariants}
            className="text-2xl sm:text-4xl lg:text-[44px] font-black tracking-tight leading-tight drop-shadow-sm"
          >
            Selamat Datang di Portal Resmi <br className="hidden sm:inline" />
            <span className="text-amber-300 inline-block mt-1 font-black">
              Pondok Pesantren <span className="whitespace-nowrap">Al-Asy'ariyah</span>
            </span>
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="text-emerald-100/95 text-xs sm:text-base leading-relaxed font-medium max-w-2xl mx-auto"
          >
            {tagline}
          </motion.p>

          {/* TWO BUTTONS: Pendaftaran Santri Baru & Video Profil */}
          <motion.div
            variants={itemVariants}
            className="flex flex-col sm:flex-row gap-3.5 justify-center items-center pt-2"
          >
            {/* Tombol 1: Pendaftaran Santri Baru */}
            {ppdbStatus.isActive ? (
              <motion.button
                whileHover={{ scale: 1.03, boxShadow: '0 10px 25px -5px rgba(251, 191, 36, 0.4)' }}
                whileTap={{ scale: 0.97 }}
                onClick={onJoinPCSB}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3.5 bg-amber-400 hover:bg-amber-300 text-emerald-950 rounded-xl font-extrabold text-xs sm:text-sm shadow-md transition-all cursor-pointer"
              >
                <span>Pendaftaran Santri Baru (PCSB)</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </motion.button>
            ) : (
              <button
                disabled
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3.5 bg-slate-800/90 border border-slate-700 text-slate-400 rounded-xl font-bold text-xs sm:text-sm cursor-not-allowed opacity-90 select-none shadow-sm"
              >
                <span>{ppdbStatus.badgeText}</span>
              </button>
            )}

            {/* Tombol 2: Video Profil */}
            <motion.button
              whileHover={{ scale: 1.03, backgroundColor: 'rgba(6, 78, 59, 0.9)' }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setIsVideoModalOpen(true)}
              className="w-full sm:w-auto flex items-center justify-center gap-2.5 px-6 py-3.5 bg-emerald-800/80 hover:bg-emerald-800 border border-emerald-500/50 text-white rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer shadow-md"
            >
              <div className="h-5 w-5 rounded-full bg-amber-400 text-emerald-950 flex items-center justify-center shrink-0">
                <Play className="h-3 w-3 fill-current ml-0.5" />
              </div>
              <span>Video Profil</span>
            </motion.button>
          </motion.div>

          {/* Subtle slide indicator */}
          {slides.length > 1 && (
            <div className="flex items-center justify-center gap-1.5 pt-2">
              {slides.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSlideIdx(idx)}
                  aria-label={`Foto latar ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === slideIdx ? 'w-6 bg-amber-400' : 'w-1.5 bg-white/40 hover:bg-white/70'
                  }`}
                />
              ))}
            </div>
          )}
        </motion.div>
      </div>

      {/* POPUP MODAL: VIDEO PROFIL PESANTREN (PORTAL CENTERED IN ACTIVE VIEWPORT) */}
      <AnimatePresence>
        {isVideoModalOpen && (
          <ModalPortal>
            <div className="fixed inset-0 z-[9990] flex items-center justify-center p-3 sm:p-4 h-[100dvh] w-screen overflow-y-auto bg-black/80 backdrop-blur-sm">
              <motion.div
                initial={{ opacity: 0, scale: 0.92, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.92, y: 15 }}
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                className="m-auto w-full max-w-2xl bg-slate-900 border border-emerald-700/60 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[88dvh] text-left"
              >
                {/* Header */}
                <div className="bg-gradient-to-r from-emerald-900 to-teal-950 p-4 sm:p-5 flex items-center justify-between border-b border-emerald-800/60 shrink-0">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="h-8 w-8 rounded-lg bg-amber-400/20 text-amber-300 flex items-center justify-center shrink-0 border border-amber-400/30">
                      <Play className="h-4 w-4 fill-current ml-0.5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-extrabold text-sm sm:text-base text-white tracking-wide truncate">
                        Video Profil Pondok Pesantren
                      </h3>
                      <p className="text-[11px] text-emerald-200 truncate">
                        Pondok Pesantren <span className="font-bold whitespace-nowrap">Al-Asy'ariyah</span> Mancengan Barat
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setIsVideoModalOpen(false)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer shrink-0"
                    title="Tutup"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {/* Video Player Frame */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
                  <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-black border border-emerald-900 shadow-inner flex items-center justify-center">
                    <iframe
                      className="w-full h-full"
                      src={resolvedVideoUrl}
                      title="Video Profil Pondok Pesantren Al-Asy'ariyah"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>

                  {/* Information Snippets */}
                  <div className="space-y-3 bg-emerald-950/40 border border-emerald-800/40 rounded-xl p-4 text-xs text-emerald-100">
                    <h4 className="font-bold text-amber-300 text-sm flex items-center gap-1.5">
                      <Landmark className="h-4 w-4" /> Mengenal Pondok Pesantren <span className="whitespace-nowrap">Al-Asy'ariyah</span>
                    </h4>
                    <p className="leading-relaxed text-slate-200">
                      Pondok Pesantren <span className="whitespace-nowrap">Al-Asy'ariyah</span> berlokasi di Mancengan Barat, Modung, Bangkalan. Memadukan tradisi keilmuan salaf berbasis kitab kuning dengan pendidikan formal madrasah terakreditasi, mencetak generasi santri yang berakhlak mulia, mandiri, dan berwawasan luas.
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-emerald-800/40 text-[11px]">
                      <div className="flex items-center gap-1.5 text-slate-300">
                        <CheckCircle className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                        <span>Tahfidz Qur'an</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-300">
                        <CheckCircle className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                        <span>Kitab Salaf</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-300">
                        <CheckCircle className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                        <span>Madrasah Formal</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-300">
                        <CheckCircle className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                        <span>Kajian Fiqih</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Modal Footer */}
                <div className="p-3.5 sm:p-4 bg-slate-950/80 border-t border-emerald-900/60 flex items-center justify-between shrink-0">
                  <span className="text-[11px] text-slate-400 truncate">
                    Sekretariat: Mancengan Barat, Modung, Bangkalan
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsVideoModalOpen(false)}
                    className="px-4 py-1.5 bg-emerald-800 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition cursor-pointer shrink-0"
                  >
                    Tutup Video
                  </button>
                </div>
              </motion.div>
            </div>
          </ModalPortal>
        )}
      </AnimatePresence>
    </div>
  );
}
