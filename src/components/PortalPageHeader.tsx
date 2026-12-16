import React, { useState } from 'react';
import { GraduationCap } from 'lucide-react';

interface PortalPageHeaderProps {
  badge: string;
  yearLabel?: string;
  title: string;
  subtitle?: string;
  imageUrl?: string;
}

export default function PortalPageHeader({
  badge,
  yearLabel = 'Pondok Pesantren',
  title,
  subtitle = "Pondok Pesantren Al-Asy'ariyah • Mancengan Barat, Modung, Bangkalan",
  imageUrl = '/assets/aistudio/IMG_20260826_054619_658_fe99f9ad.jpg',
}: PortalPageHeaderProps) {
  const [imgSrc, setImgSrc] = useState(imageUrl);

  return (
    <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-emerald-100 text-left">
      <div className="relative h-44 sm:h-52 w-full bg-emerald-950 overflow-hidden">
        <img
          src={imgSrc}
          alt={title}
          onError={() => setImgSrc('/pesantren_hero.jpg')}
          className="w-full h-full object-cover object-center opacity-75"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-emerald-950 via-emerald-950/50 to-transparent" />
        <div className="absolute bottom-5 left-6 right-6 text-white">
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-amber-400 text-emerald-950 text-[10px] font-black rounded-md uppercase tracking-wider shadow-sm">
              <GraduationCap className="h-3 w-3 shrink-0" />
              <span>{badge}</span>
            </span>
            {yearLabel && (
              <span className="text-emerald-200 text-xs font-bold tracking-wide">
                {yearLabel}
              </span>
            )}
          </div>
          <h1 className="text-xl sm:text-3xl font-black tracking-tight text-white drop-shadow-md">
            {title}
          </h1>
          <p className="text-emerald-200 text-xs sm:text-sm font-medium mt-0.5">
            {subtitle.includes("Al-Asy'ariyah") ? (
              <>
                {subtitle.split("Al-Asy'ariyah")[0]}
                <span className="whitespace-nowrap">Al-Asy'ariyah</span>
                {subtitle.split("Al-Asy'ariyah")[1]}
              </>
            ) : (
              subtitle
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
