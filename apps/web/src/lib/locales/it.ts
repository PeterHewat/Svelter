import { PRODUCT_NAME } from "@repo/config/product";
import type { TranslationDictionary } from "@repo/utils";

const it: TranslationDictionary = {
  common: {
    welcome: "Benvenuto",
    loading: "Caricamento...",
    error: "Si è verificato un errore",
    retry: "Riprova",
    save: "Salva",
    cancel: "Annulla",
    delete: "Elimina",
    edit: "Modifica",
    create: "Crea",
    search: "Cerca",
    noResults: "Nessun risultato trovato",
  },
  theme: {
    light: "Chiaro",
    dark: "Scuro",
    system: "Sistema",
    toggle: "Cambia tema",
    switchToLight: "Passa a tema chiaro",
    switchToDark: "Passa a tema scuro",
    switchToLightAria: "Passa a tema chiaro.",
    switchToDarkAria: "Passa a tema scuro.",
  },
  language: {
    select: "Seleziona lingua",
    current: "Lingua attuale: {{language}}",
  },
  nav: {
    main: "Navigazione principale",
    tasks: "Attività",
    user: "Utente",
    home: "Home",
    website: "Sito web",
  },
  auth: {
    openAuth: "Accedi",
    login: "Accedi",
    logout: "Esci",
    signUp: "Registrati",
    email: "Email",
    password: "Password",
    google: "Continua con Google",
    tabsLabel: "Accedi o registrati",
    signInTab: "Accedi",
    signUpTab: "Registrati",
    signInTitle: "Accedi",
    signUpTitle: "Crea account",
    or: "oppure",
    noAccount: "Non hai un account?",
    hasAccount: "Hai già un account?",
    errors: {
      invalidCredentials: "Email o password non validi.",
      accountNotFound: "Nessun account con questa email. Prova a registrarti.",
      accountExists:
        "Esiste già un account con questa email. Prova ad accedere.",
      generic: "Accesso non riuscito. Riprova.",
      serverNotConfigured:
        "L'autenticazione non è configurata. Esegui bun run setup per Clerk + Convex.",
    },
  },
  home: {
    title: PRODUCT_NAME,
    introBeforeSetup: "Questa è l'app web prodotto. Dopo ",
    introAfterSetup:
      ", Convex e Clerk dovrebbero essere connessi. Usala come esempio iniziale, poi sostituisci questa demo con il tuo progetto.",
    tasksNote:
      " verifica che il backend sia collegato correttamente. Funziona senza accesso (limite ospite: 3 attività). Accedi per unire le attività ospite al tuo account.",
    userNote: " mostra il tuo profilo Convex.",
    marketingLink: "Torna al sito marketing",
  },
  backend: {
    setupTitle: "Completa la configurazione cloud",
    setupBody:
      "Collega Convex e configura Clerk per la demo delle attività. Segui i passaggi qui sotto, poi avvia bun run dev:convex e bun run dev:web in terminali separati.",
    stepConvex:
      "Esegui bun run setup per collegare Convex e sincronizzare PUBLIC_CONVEX_URL",
    stepAuth:
      "Esegui bun run setup per configurare Clerk (chiave pubblica + issuer Convex)",
    stepEnv: "Vedi docs/getting-started.md in questo repository",
    setupGuide: "Guida completa: docs/getting-started.md in questo repository",
    backHome: "Torna alla home",
  },
  tasks: {
    title: "Attività",
    newPlaceholder: "Cosa c'è da fare?",
    add: "Aggiungi attività",
    empty: "Nessuna attività. Aggiungine una sopra.",
    listLabel: "Le tue attività",
    toggleComplete: "Segna «{{title}}» come completata",
    delete: "Elimina «{{title}}»",
    quotaGuest: "Quota: {{count}} / {{limit}} attività (ospite)",
    quotaSignedIn: "Quota: {{count}} / {{limit}} attività (connesso)",
    guestLimitReached:
      "Limite ospite raggiunto ({{limit}} attività). Crea un account per aggiungerne.",
    signedInLimitReached: "Limite attività raggiunto ({{limit}} attività).",
    signUpToContinue: "Registrati per continuare",
    accountConvexLabel: "Profilo salvato in Convex",
    anonymous: "Anonimo",
    guestSession: "Sessione ospite",
    noEmail: "Nessuna email sincronizzata",
  },
  user: {
    title: "Utente",
    exportData: "Scarica i miei dati",
    exportDataHint: "Salva il tuo profilo e le tue attività in un file JSON.",
    exportDataPending: "Preparazione dei dati…",
    exportDataFailed: "Impossibile esportare i dati. Riprova.",
  },
  footer: {
    copyright: "© {{year}} {{name}}",
  },
  errors: {
    notFound: "Pagina non trovata",
    notFoundHint: "La pagina richiesta non esiste.",
    unauthorized: "Non sei autorizzato a visualizzare questa pagina",
    serverError: "Errore del server. Riprova più tardi.",
    networkError: "Errore di rete. Controlla la connessione.",
  },
};

export default it;
