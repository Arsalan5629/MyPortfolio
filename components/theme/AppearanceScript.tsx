 















import { appearanceScript, type Appearance, type AppearanceChoice } from '@/lib/theme';

export function AppearanceScript({ fallback, defaultChoice = 'system' }: { fallback: Appearance; defaultChoice?: AppearanceChoice }) {
  return (
    <script
       
       
      dangerouslySetInnerHTML={{ __html: appearanceScript(fallback, defaultChoice) }}
    />
  );
}
