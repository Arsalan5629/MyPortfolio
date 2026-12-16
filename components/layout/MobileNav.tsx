'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import type { AppearanceChoice } from '@/lib/theme';
import { CATEGORIES, type MetaphorMark as MarkName } from '@/lib/categories';
import { portfolioConfig } from '@/config/portfolio.config';
import { useSwipeGesture } from '@/hooks/useSwipeGesture';
import { MobileTopBar } from './mobile/MobileTopBar';
import { MobileBottomBar } from './mobile/MobileBottomBar';
import { MobileDrawer } from './mobile/MobileDrawer';

interface MobileNavProps {
  onOpenSearch: () => void;
  profile: { name: string; avatar?: string };
  startupName?: string;
  appearance?: AppearanceChoice;
  githubUrl?: string;
}

export function MobileNav({ onOpenSearch, profile, startupName, appearance = 'system', githubUrl }: MobileNavProps) {
  const pathname = usePathname();
  const { sheetTranslateY, isDragging, isOpen, toggle, close, touchHandlers } = useSwipeGesture();
  const categoryFor = (id: string) => Object.values(CATEGORIES).find((category) => category.kind === id);
  const configuredCategories = (ids: string[]) =>
    ids.flatMap((id) => {
      const category = categoryFor(id);
      return category ? [category] : [];
    });

   
  useEffect(() => {
    close();
  }, [pathname, close]);

   







  const primaryDestinations = [
    { href: '/', label: 'About', mark: 'foundation' as MarkName },
    ...configuredCategories(portfolioConfig.navigation.primary.slice(0, 3)).map((category) => ({
      href: `/${category.kind}`,
      label: category.label,
      mark: category.mark,
    })),
  ];

  const coreSections = [
    ...configuredCategories([
      ...portfolioConfig.navigation.primary,
      ...portfolioConfig.navigation.secondary,
    ]).map((category) => ({
      href: `/${category.kind}`,
      label: category.label,
      desc: category.note,
      mark: category.mark,
    })),
    ...(startupName ? [{ href: '/startup', label: startupName, desc: 'The company being built now', mark: 'incubator' as MarkName }] : []),
    { href: '/future', label: 'Trajectory', desc: 'What happens next, by how certain it is', mark: 'trajectory' as MarkName },
  ];

  const toolSections = [
    { href: '/explore', label: 'Browse by question', desc: 'Start from what you want to know', mark: 'network' as MarkName },
    ...(portfolioConfig.features.editMode
      ? [
          { href: '/direct', label: 'Direct chat', desc: 'Host a direct conversation', mark: 'channel' as MarkName },
          { href: '/edit', label: 'Edit this portfolio', desc: 'Draft in your browser, then export', mark: 'instrument' as MarkName },
        ]
      : []),
  ];

  return (
    <>
      <MobileTopBar 
        profile={profile}
        onOpenSearch={onOpenSearch}
        onToggleDrawer={toggle}
        githubUrl={githubUrl}
      />
      
      <MobileBottomBar
        destinations={primaryDestinations}
        drawerOpen={isOpen}
        onToggleDrawer={toggle}
        profile={profile}
      />
      
      <MobileDrawer
        isOpen={isOpen}
        isDragging={isDragging}
        sheetTranslateY={sheetTranslateY}
        onClose={close}
        onOpenSearch={onOpenSearch}
        appearance={appearance}
        coreSections={coreSections}
        toolSections={toolSections}
        touchHandlers={touchHandlers}
      />
    </>
  );
}
