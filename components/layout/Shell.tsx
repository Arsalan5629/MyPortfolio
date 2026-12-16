'use client';

 

















import { useCallback, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import dynamic from 'next/dynamic';
import type { AppearanceChoice } from '@/lib/theme';
import { portfolioConfig } from '@/config/portfolio.config';
import { useAppearance } from '@/components/theme/AppearanceProvider';
import { Rail } from './Rail';
import { GitHubBadge } from './GitHubBadge';

const CommandMenu = dynamic(
  () => import('@/components/search/CommandMenu').then((mod) => mod.CommandMenu),
  { ssr: false },
);

 
 
 
 
 
 
const AgentWidget = dynamic(
  () => import('@/components/agent/AgentWidget').then((mod) => mod.AgentWidget),
  { ssr: false },
);

interface ShellProps {
  children: React.ReactNode;
   
  footer?: React.ReactNode;
  profile: { name: string; avatar?: string };
  startupName?: string;
  githubUrl?: string;
   






  appearance?: AppearanceChoice;
}

export function Shell({ children, footer, profile, startupName, appearance: propAppearance, githubUrl }: ShellProps) {
  const { choice, appearance: activeAppearance } = useAppearance();
  const currentAppearance = propAppearance || choice;
  const pathname = usePathname();
  const isDirectPage = pathname === '/direct' || pathname.startsWith('/direct');

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchMounted, setSearchMounted] = useState(false);
  const [agentOpen, setAgentOpen] = useState(false);

  const openSearch = useCallback(() => {
    setSearchMounted(true);
    setSearchOpen(true);
  }, []);

  const openAgent = useCallback(() => setAgentOpen(true), []);

   
  useEffect(() => {
    setAgentOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!portfolioConfig.features.search) return;
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchMounted(true);
        setSearchOpen((value) => !value);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="shell" data-appearance={activeAppearance}>
      <a className="skip-link" href="#main">Skip to content</a>
      <GitHubBadge githubUrl={githubUrl} />
      <Rail onOpenSearch={openSearch} profile={profile} startupName={startupName} appearance={currentAppearance} githubUrl={githubUrl} />
      <div className="shell__main">
        <main id="main">{children}</main>
        {!isDirectPage && footer}
      </div>
      {portfolioConfig.features.search && searchMounted ? (
        <CommandMenu open={searchOpen} onClose={() => setSearchOpen(false)} />
      ) : null}
      {portfolioConfig.features.agent && !isDirectPage ? (
        <AgentWidget
          open={agentOpen}
          onOpen={openAgent}
          onClose={() => setAgentOpen(false)}
        />
      ) : null}
    </div>
  );
}
