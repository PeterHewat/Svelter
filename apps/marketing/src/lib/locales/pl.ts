import type { TranslationDictionary } from "@repo/utils";

const pl: TranslationDictionary = {
  meta: {
    homeDescription:
      "Gotowy szablon monorepo do produktu i marketingu z SvelteKit, Better Auth, Convex i Tailwind.",
    pricingDescription:
      "Porównaj plany Free, Pro i Business. Zacznij za darmo z przejrzystymi limitami.",
  },
  nav: {
    main: "Nawigacja główna",
    menu: "Menu",
    features: "Funkcje",
    pricing: "Cennik",
    about: "O nas",
    blog: "Blog",
    faq: "FAQ",
    docs: "Docs",
    dashboard: "Panel",
    signIn: "Zaloguj się",
  },
  home: {
    heroTitle: "Buduj szybciej z {{name}}",
    heroTagline:
      "Gotowy szablon monorepo dla stron produktowych i marketingowych.",
    heroScreenshotAlt: "Zastępczy zrzut ekranu produktu",
    heroMicrocopy: "Wypróbuj za darmo — bez konta i karty kredytowej",
    customerLogosTitle: "Zaufany przez zespoły budujące na szablonie",
    ctaTitle: "Gotowy, by wdrożyć produkt?",
    ctaSubtitle: "Sklonuj szablon, dostosuj treści zastępcze i wdroż już dziś.",
    ctaDashboard: "Przejdź do panelu",
    howItWorksTitle: "Jak to działa",
    metricsTitle: "Zbudowany dla szybkości",
    testimonialTitle: "Co mówią zespoły",
    testimonialPrev: "Poprzednia opinia",
    testimonialNext: "Następna opinia",
    freeTierBadge: "Darmowy na zawsze",
    popularTierBadge: "Najpopularniejszy",
    faqTitle: "Często zadawane pytania",
    aboutTitle: "O nas",
  },
  pricing: {
    subtitle: "Wybierz plan dopasowany do zespołu.",
    billingToggle: "Okres rozliczeniowy",
    billingMonthly: "Miesięcznie",
    billingAnnual: "Rocznie",
    annualSave: "Oszczędź ~17% przy rozliczeniu rocznym",
    compareTitle: "Porównaj plany",
    featureColumn: "Funkcja",
    included: "W cenie",
    excluded: "Niedostępne",
  },
  blog: {
    title: "Blog",
    back: "← Wróć do bloga",
    changelogVersion: "v{{version}}",
    changelogLabel: "Changelog",
  },
  docs: {
    title: "Dokumentacja",
    intro:
      "Przewodniki instalacji, konfiguracji i wdrożenia. Treść po angielsku w szablonie.",
    back: "← Cała dokumentacja",
    sidebar: "Nawigacja dokumentacji",
  },
  legal: {
    lastUpdated: "Ostatnia aktualizacja:",
    englishOnly: "Ten dokument jest dostępny tylko w języku angielskim.",
    templateNotice:
      "Tekst szablonu: przed uruchomieniem zastąp tę stronę własną treścią sprawdzoną przez prawnika.",
  },
  footer: {
    copyright: "© {{year}} {{name}}",
    product: "Produkt",
    company: "Firma",
    resources: "Zasoby",
    legal: "Prawne",
    about: "O nas",
    testimonials: "Opinie",
    security: "Bezpieczeństwo",
    privacy: "Prywatność",
    terms: "Regulamin",
    imprint: "Nota prawna",
  },
  pages: {
    features: { title: "Funkcje" },
    pricing: { title: "Cennik" },
    legal: { title: "Informacje prawne" },
    security: { title: "Bezpieczeństwo" },
    about: { title: "O nas" },
    docs: { title: "Dokumentacja" },
    privacy: { title: "Polityka prywatności" },
    terms: { title: "Regulamin usługi" },
    imprint: { title: "Nota prawna" },
  },
  language: {
    select: "Wybierz język",
    hubTitle: "Wybierz język",
  },
  theme: {
    toggle: "Przełącz motyw",
    light: "Jasny",
    dark: "Ciemny",
    switchToLight: "Przełącz na jasny motyw",
    switchToDark: "Przełącz na ciemny motyw",
    switchToLightAria: "Przełącz na jasny motyw.",
    switchToDarkAria: "Przełącz na ciemny motyw.",
  },
};

export default pl;
