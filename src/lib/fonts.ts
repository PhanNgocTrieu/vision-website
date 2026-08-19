export const PLATFORM_SANS_STACK =
  '"Be Vietnam Pro", "Segoe UI", -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", ui-sans-serif, system-ui, sans-serif';

export const PLATFORM_HEADING_STACK =
  '"Fraunces", "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif';

export const PLATFORM_MONO_STACK =
  'ui-monospace, "Cascadia Code", "Segoe UI Mono", "SF Mono", Menlo, Consolas, monospace';

export const platformFontStack = () => ({
  sans: PLATFORM_SANS_STACK,
  heading: PLATFORM_HEADING_STACK,
  mono: PLATFORM_MONO_STACK,
});
