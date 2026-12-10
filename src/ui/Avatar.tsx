import React from 'react';

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg';

export interface AvatarProps {
  emoji: string;
  color: string;
  size?: AvatarSize;
  muted?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<AvatarSize, string> = {
  xs: 'w-5 h-5 text-xs',
  sm: 'w-8 h-8 text-base',
  md: 'w-10 h-10 text-xl',
  lg: 'w-16 h-16 text-3xl',
};

export const Avatar: React.FC<AvatarProps> = ({
  emoji,
  color,
  size = 'sm',
  muted = false,
  className = '',
}) => {
  return (
    <span
      className={`rounded-full inline-flex items-center justify-center shrink-0 select-none ${SIZE_CLASSES[size]} ${muted ? 'grayscale opacity-70' : ''} ${className}`}
      style={{
        backgroundColor: `${color}22`,
        border: `${size === 'xs' ? '1px' : size === 'lg' ? '2px' : '1.5px'} solid ${color}`,
      }}
    >
      {emoji}
    </span>
  );
};
