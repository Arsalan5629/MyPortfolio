import type { Metadata } from 'next';
import { getGraph } from '@/lib/source';
import { getStarterJson, getStarterConfig } from '@/lib/starter';
import { Ruler } from '@/components/layout/Ruler';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { CopyHub } from '@/components/copy/CopyHub';
import { BreadcrumbJsonLd } from '@/components/seo/JsonLd';
import { staticPage } from '@/lib/seo';

export const metadata: Metadata = staticPage({
  path: '/copy',
  title: 'Portfolio data and setup',
  description: 'Review the content and setup details for Arsalan Abro’s portfolio.',
});

export default async function CopyPage() {
  const { bundle } = await getGraph();
  const rawJson = JSON.stringify(bundle.data, null, 2);
  const starterJson = getStarterJson();
  const starterConfig = getStarterConfig();
  const repoUrl = bundle.data.profile?.links?.find((link) => /^portfolio (source|repository)$/i.test(link.label))?.url;

  return (
    <div className="page">
      <BreadcrumbJsonLd trail={[{ label: 'Home', href: '/' }, { label: 'Portfolio data and setup' }]} />
      <Breadcrumbs trail={[{ label: 'Home', href: '/' }, { label: 'Portfolio data and setup' }]} />
      <Ruler depth={1} label="Portfolio details" />

      <header style={{ marginTop: 'var(--space)', marginBottom: 'var(--space-snug)' }}>
        <h1 className="heading">Portfolio data and setup</h1>
        <p className="lead" style={{ marginTop: 'var(--space-snug)' }}>
          This portfolio is maintained from verified profile data. Review its content and local setup details below.
        </p>
      </header>

      <CopyHub rawJson={rawJson} starterJson={starterJson} starterConfig={starterConfig} repoUrl={repoUrl} />
    </div>
  );
}
