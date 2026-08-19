export const clerkAppearance = {
  variables: {
    colorPrimary: "var(--primary)",
    colorBackground: "var(--card)",
    colorInputBackground: "var(--background)",
    colorText: "var(--foreground)",
    colorTextSecondary: "var(--muted-foreground)",
    colorNeutral: "var(--foreground)",
    borderRadius: "0.75rem",
    fontFamily:
      '"Be Vietnam Pro", "Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif',
  },
  elements: {
    cardBox: "shadow-none",
    card: "bg-card text-card-foreground shadow-none ring-1 ring-foreground/8",
    headerTitle: "font-heading tracking-tight",
    formButtonPrimary:
      "bg-primary text-primary-foreground shadow-none hover:bg-primary/90",
    footerActionLink: "text-primary",
  },
};
