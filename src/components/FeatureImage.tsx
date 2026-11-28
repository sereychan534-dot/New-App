import React, { useState } from 'react';
import { Wrench } from 'lucide-react';

interface FeatureImageProps {
  src: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
}

export const FeatureImage: React.FC<FeatureImageProps> = ({
  src,
  alt,
  fallbackTitle,
  className = '',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950 text-slate-300 p-4 text-center ${className}`}
      >
        <Wrench className="w-7 h-7 text-amber-400 mb-2" />
        <span className="text-xs font-medium text-slate-200">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
