 












import type { Metadata } from 'next';
import { getGraph } from '@/lib/source';
import { EditorProvider } from '@/components/editor/store';
import { EditBar } from '@/components/editor/EditBar';

export const metadata: Metadata = {
  title: 'Editor',
   







  robots: { index: false, follow: false },
};

export default async function EditLayout({ children }: { children: React.ReactNode }) {
   





  const { bundle } = await getGraph();

  return (
    <EditorProvider canonical={bundle.data}>
      {children}
      <EditBar />
    </EditorProvider>
  );
}
