import React, { useEffect, useState } from 'react';
import { Bike, Car, Tractor, Wheat, Wrench, Zap } from 'lucide-react';
import { VehicleCategory } from '../types/showroom';

interface VehicleImageProps {
  src: string;
  alt: string;
  category: VehicleCategory;
  className?: string;
  imgClassName?: string;
}

export const VehicleImage: React.FC<VehicleImageProps> = ({
  src,
  alt,
  category,
  className = '',
  imgClassName = 'w-full h-full object-contain',
}) => {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  const Icon =
    category === 'Tractor'
      ? Tractor
      : category === 'Harvester'
        ? Wheat
        : category === 'Parts' || category === 'Equipment'
          ? Wrench
          : category === 'ElectricScooter'
            ? Zap
            : category === 'ThreeWheel'
              ? Car
              : Bike;

  if (!src || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#eff6ff] via-white to-[#dbeafe] text-[#1e3a8a] p-4 text-center select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="w-12 h-12 rounded-full bg-white border border-blue-200 flex items-center justify-center mb-2 text-[#0052cc]">
          <Icon className="w-6 h-6" strokeWidth={1.75} />
        </div>
        <span className="font-display text-sm font-bold tracking-wide text-[#0b2545] uppercase line-clamp-1">
          {alt}
        </span>
        <span className="text-[11px] text-[#3b669c] mt-0.5">{category}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={imgClassName}
      loading="lazy"
    />
  );
};
