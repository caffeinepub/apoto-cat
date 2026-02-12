import { useState } from 'react';
import { Badge } from './ui/badge';

interface OnlyUpLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function OnlyUpLogo({ className = '', size = 'md' }: OnlyUpLogoProps) {
  const [imageError, setImageError] = useState(false);

  const sizeClasses = {
    sm: 'h-8 w-8',
    md: 'h-10 w-10',
    lg: 'h-56 w-56 md:h-72 md:w-72',
  };

  const badgeSizeClasses = {
    sm: 'text-xs px-2 py-1',
    md: 'text-sm px-3 py-1.5',
    lg: 'text-2xl px-8 py-4',
  };

  if (imageError) {
    return (
      <Badge 
        variant="default" 
        className={`${badgeSizeClasses[size]} font-bold ${className}`}
      >
        Only Up
      </Badge>
    );
  }

  return (
    <img
      src="/assets/generated/onlyup-logo.dim_256x256.png"
      alt="Only Up Logo"
      className={`${sizeClasses[size]} object-contain ${className}`}
      onError={() => setImageError(true)}
    />
  );
}
