'use client';

import Image from 'next/image';
import { useState } from 'react';
import { publicAssetUrl } from '@/lib/asset-url';
import styles from './ProfileAvatar.module.css';

interface ProfileAvatarProps {
  name: string;
  avatar?: string;
  size?: number;
  active?: boolean;
  className?: string;
}

export function ProfileAvatar({ name, avatar, size = 22, active = false, className }: ProfileAvatarProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase();
  const classes = [styles.avatar, active ? styles.active : '', className ?? ''].filter(Boolean).join(' ');

  return (
    <span className={classes} style={{ width: size, height: size }} aria-hidden="true">
      {avatar && !imageFailed ? (
        <Image
          src={publicAssetUrl(avatar)}
          alt=""
          fill
          sizes={`${size}px`}
          className={styles.image}
          onError={() => setImageFailed(true)}
        />
      ) : (
        <span>{initials}</span>
      )}
    </span>
  );
}
