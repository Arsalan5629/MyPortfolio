 


















export const APPEARANCES = ['dark', 'light', 'contrast', 'sepia'] as const;
export type Appearance = (typeof APPEARANCES)[number];

 
export const APPEARANCE_CHOICES = ['system', ...APPEARANCES] as const;
export type AppearanceChoice = (typeof APPEARANCE_CHOICES)[number];

export const APPEARANCE_STORAGE_KEY = 'portfolio-os.appearance';
export const APPEARANCE_COOKIE = 'portfolio-appearance';
 
export const APPEARANCE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export interface AppearanceMeta {
   
  label: string;
   
  hint: string;
   
  themeColor: string;
}

export const APPEARANCE_META: Record<AppearanceChoice, AppearanceMeta> = {
  system: { label: 'System', hint: 'Follow this device', themeColor: '#090a0d' },
  dark: { label: 'Obsidian', hint: 'Dark, low light', themeColor: '#090a0d' },
  light: { label: 'Paper', hint: 'Light, high legibility', themeColor: '#f8fafc' },
  contrast: { label: 'High contrast', hint: 'Pure black and white', themeColor: '#000000' },
  sepia: { label: 'Sepia', hint: 'Warm, for long reading', themeColor: '#f4ece0' },
};

export function isAppearanceChoice(value: unknown): value is AppearanceChoice {
  return typeof value === 'string' && (APPEARANCE_CHOICES as readonly string[]).includes(value);
}

 




export function resolveAppearance(
  choice: AppearanceChoice | null | undefined,
  prefersDark = true,
  prefersMoreContrast = false,
): Appearance {
  if (choice === 'light' || choice === 'dark' || choice === 'contrast' || choice === 'sepia') return choice;
  if (prefersMoreContrast) return 'contrast';
  return prefersDark ? 'dark' : 'light';
}

 





export function configuredAppearance(value: unknown): Appearance {
  return value === 'light' || value === 'contrast' || value === 'sepia' ? value : 'dark';
}

 











export function appearanceScript(fallback: Appearance, defaultChoice: AppearanceChoice = 'system'): string {
  const metaQuery = 'meta[name="theme-color"]';
  const colors = JSON.stringify(THEME_COLORS);
  return (
    `(function(){\n` +
    `var choice=${JSON.stringify(defaultChoice)};\n` +
    ` 










\n` +
    `try{\n` +
    `var stored=localStorage.getItem('${APPEARANCE_STORAGE_KEY}');\n` +
    `if(typeof stored==='string'&&${JSON.stringify(APPEARANCE_CHOICES)}.indexOf(stored)>=0)choice=stored;\n` +
    `}catch(e){}\n` +
    `try{\n` +
    `var dark=window.matchMedia('(prefers-color-scheme: dark)').matches;\n` +
    `var more=window.matchMedia('(prefers-contrast: more)').matches;\n` +
    `var resolved=choice==='light'||choice==='dark'||choice==='contrast'||choice==='sepia'?choice:(more?'contrast':(dark?'dark':'light'));\n` +
    `var root=document.documentElement;\n` +
    `root.setAttribute('data-appearance',resolved);\n` +
    `root.setAttribute('data-appearance-choice',choice);\n` +
    `root.setAttribute('data-appearance-applied','');\n` +
    `var meta=document.querySelector('${metaQuery}');\n` +
    `if(meta)meta.setAttribute('content',${colors}[resolved]||'${APPEARANCE_META[fallback].themeColor}');\n` +
    `}catch(e){}})();`
  );
}

const THEME_COLORS: Record<Appearance, string> = {
  dark: APPEARANCE_META.dark.themeColor,
  light: APPEARANCE_META.light.themeColor,
  contrast: APPEARANCE_META.contrast.themeColor,
  sepia: APPEARANCE_META.sepia.themeColor,
};

export { THEME_COLORS };



export function appearanceFromCookieValue(raw: string | undefined | null): Appearance | undefined {
  if (!isAppearanceChoice(raw) || raw === 'system') return undefined;
  return raw;
}
