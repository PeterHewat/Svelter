import { PRODUCT_NAME } from "@repo/config/product";
import type { TranslationDictionary } from "@repo/utils";

const de: TranslationDictionary = {
  common: {
    welcome: "Willkommen",
    loading: "Laden...",
    error: "Ein Fehler ist aufgetreten",
    retry: "Erneut versuchen",
    save: "Speichern",
    cancel: "Abbrechen",
    delete: "Löschen",
    edit: "Bearbeiten",
    create: "Erstellen",
    search: "Suchen",
    noResults: "Keine Ergebnisse gefunden",
  },
  theme: {
    light: "Hell",
    dark: "Dunkel",
    system: "System",
    toggle: "Thema wechseln",
    switchToLight: "Zu Hell wechseln",
    switchToDark: "Zu Dunkel wechseln",
    switchToLightAria: "Zu hellem Theme wechseln.",
    switchToDarkAria: "Zu dunklem Theme wechseln.",
  },
  language: {
    select: "Sprache auswählen",
    current: "Aktuelle Sprache: {{language}}",
  },
  nav: {
    main: "Hauptnavigation",
    tasks: "Aufgaben",
    user: "Benutzer",
    home: "Startseite",
    website: "Website",
  },
  auth: {
    openAuth: "Anmelden",
    login: "Anmelden",
    logout: "Abmelden",
    signUp: "Registrieren",
    email: "E-Mail",
    password: "Passwort",
    google: "Mit Google fortfahren",
    signInTitle: "Anmelden",
    signUpTitle: "Konto erstellen",
    or: "oder",
    noAccount: "Noch kein Konto?",
    hasAccount: "Bereits ein Konto?",
    name: "Name",
    newPassword: "Neues Passwort",
    code: "Code",
    verifyTitle: "E-Mail prüfen",
    verifyBody: "Geben Sie den Code ein, den wir an {{email}} gesendet haben.",
    verifySubmit: "E-Mail bestätigen",
    resendCode: "Neuen Code senden",
    codeSent: "Ein neuer Code ist unterwegs.",
    forgotPassword: "Passwort vergessen?",
    forgotTitle: "Passwort zurücksetzen",
    forgotBody: "Wir senden Ihnen einen Code zum Zurücksetzen Ihres Passworts.",
    sendCode: "Code senden",
    resetTitle: "Neues Passwort wählen",
    resetBody:
      "Geben Sie den an {{email}} gesendeten Code und ein neues Passwort ein.",
    resetSubmit: "Passwort zurücksetzen",
    backToSignIn: "Zurück zur Anmeldung",
    passwordHint: "Mindestens 8 Zeichen.",
    pending: "Bitte warten…",
    account: "Konto",
    accountMenu: "Kontomenü",
    errors: {
      invalidCode: "Der Code ist falsch oder abgelaufen.",
      tooManyRequests: "Zu viele Versuche. Bitte warten Sie eine Minute.",
      weakPassword: "Verwenden Sie mindestens 8 Zeichen.",
      invalidCredentials: "Ungültige E-Mail oder Passwort.",
      accountExists:
        "Ein Konto mit dieser E-Mail existiert bereits. Versuchen Sie die Anmeldung.",
      generic: "Anmeldung fehlgeschlagen. Bitte erneut versuchen.",
    },
  },
  home: {
    title: PRODUCT_NAME,
    introBeforeSetup: "Dies ist die Produkt-Web-App. Nach ",
    introAfterSetup:
      " sollten Convex und Better Auth verbunden sein. Nutzen Sie sie als Ausgangspunkt und ersetzen Sie die Demo durch Ihr eigenes Projekt.",
    tasksNote:
      " prüft, ob das Backend korrekt angebunden ist. Funktioniert ohne Anmeldung (Gastlimit: 3 Aufgaben). Melden Sie sich an, um Gastaufgaben in Ihr Konto zu übernehmen.",
    userNote: " zeigt Ihr Convex-Profil.",
    marketingLink: "Zurück zur Marketing-Website",
  },
  backend: {
    setupTitle: "Cloud-Setup abschließen",
    setupBody:
      "Convex verknüpfen und Better Auth für die Aufgaben-Demo einrichten. Schritte unten, dann bun run dev:convex und bun run dev:web in getrennten Terminals starten.",
    stepConvex:
      "bun run setup ausführen — verknüpft Convex und synchronisiert PUBLIC_CONVEX_URL",
    stepAuth:
      "bun run setup ausführen — Better Auth (Secret, Site-URL und E-Mail)",
    stepEnv: "Siehe docs/getting-started.md in diesem Repository",
    setupGuide:
      "Vollständige Anleitung: docs/getting-started.md in diesem Repository",
    backHome: "Zur Startseite",
  },
  tasks: {
    title: "Aufgaben",
    newPlaceholder: "Was ist zu erledigen?",
    add: "Aufgabe hinzufügen",
    empty: "Noch keine Aufgaben. Oben eine hinzufügen.",
    listLabel: "Ihre Aufgaben",
    toggleComplete: "„{{title}}“ als erledigt markieren",
    delete: "„{{title}}“ löschen",
    quotaGuest: "Kontingent: {{count}} / {{limit}} Aufgaben (Gast)",
    quotaSignedIn: "Kontingent: {{count}} / {{limit}} Aufgaben (angemeldet)",
    guestLimitReached:
      "Gastlimit erreicht ({{limit}} Aufgaben). Konto erstellen, um mehr hinzuzufügen.",
    signedInLimitReached: "Aufgabenlimit erreicht ({{limit}} Aufgaben).",
    signUpToContinue: "Registrieren, um fortzufahren",
    accountConvexLabel: "Profil in Convex gespeichert",
    anonymous: "Anonym",
    guestSession: "Gastsitzung",
    noEmail: "Keine E-Mail synchronisiert",
  },
  user: {
    title: "Benutzer",
    exportData: "Meine Daten herunterladen",
    exportDataHint:
      "Speichert dein Profil und deine Aufgaben als eine JSON-Datei.",
    exportDataPending: "Daten werden vorbereitet…",
    exportDataFailed: "Export fehlgeschlagen. Bitte erneut versuchen.",
    profileTitle: "Profil",
    saved: "Gespeichert.",
    currentPassword: "Aktuelles Passwort",
    changePassword: "Passwort ändern",
    passwordChanged: "Passwort geändert. Andere Geräte wurden abgemeldet.",
    sessionTitle: "Sitzung",
    deleteTitle: "Konto löschen",
    deleteHint:
      "Löscht Ihr Konto und alle Ihre Aufgaben. Das lässt sich nicht rückgängig machen.",
    deleteButton: "Konto löschen…",
    deleteConfirm: "Ja, mein Konto löschen",
    deleteFailed:
      "Konto konnte nicht gelöscht werden. Melden Sie sich ab, wieder an und versuchen Sie es erneut.",
    actionFailed: "Etwas ist schiefgelaufen. Bitte erneut versuchen.",
  },
  footer: {
    copyright: "© {{year}} {{name}}",
  },
  errors: {
    notFound: "Seite nicht gefunden",
    notFoundHint: "Die angeforderte Seite existiert nicht.",
    unauthorized: "Sie sind nicht berechtigt, diese Seite anzuzeigen",
    serverError: "Serverfehler. Bitte versuchen Sie es später erneut.",
    networkError: "Netzwerkfehler. Bitte überprüfen Sie Ihre Verbindung.",
  },
};

export default de;
