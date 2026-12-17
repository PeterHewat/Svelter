import { PRODUCT_NAME } from "@repo/config/product";
import type { TranslationDictionary } from "@repo/utils";

const fr: TranslationDictionary = {
  common: {
    welcome: "Bienvenue",
    loading: "Chargement...",
    error: "Une erreur s'est produite",
    retry: "Réessayer",
    save: "Enregistrer",
    cancel: "Annuler",
    delete: "Supprimer",
    edit: "Modifier",
    create: "Créer",
    search: "Rechercher",
    noResults: "Aucun résultat trouvé",
  },
  theme: {
    light: "Clair",
    dark: "Sombre",
    system: "Système",
    toggle: "Changer le thème",
    switchToLight: "Passer au thème clair",
    switchToDark: "Passer au thème sombre",
    switchToLightAria: "Passer au thème clair.",
    switchToDarkAria: "Passer au thème sombre.",
  },
  language: {
    select: "Choisir la langue",
    current: "Langue actuelle : {{language}}",
  },
  nav: {
    main: "Navigation principale",
    tasks: "Tâches",
    user: "Utilisateur",
    home: "Accueil",
    website: "Site web",
  },
  auth: {
    openAuth: "Se connecter",
    login: "Se connecter",
    logout: "Se déconnecter",
    signUp: "S'inscrire",
    email: "E-mail",
    password: "Mot de passe",
    google: "Continuer avec Google",
    signInTitle: "Connexion",
    signUpTitle: "Créer un compte",
    or: "ou",
    noAccount: "Pas de compte ?",
    hasAccount: "Déjà un compte ?",
    name: "Nom",
    newPassword: "Nouveau mot de passe",
    code: "Code",
    verifyTitle: "Vérifiez vos e-mails",
    verifyBody: "Saisissez le code envoyé à {{email}}.",
    verifySubmit: "Vérifier l’e-mail",
    resendCode: "Envoyer un nouveau code",
    codeSent: "Un nouveau code est en route.",
    forgotPassword: "Mot de passe oublié ?",
    forgotTitle: "Réinitialiser le mot de passe",
    forgotBody:
      "Nous vous enverrons un code par e-mail pour réinitialiser votre mot de passe.",
    sendCode: "Envoyer le code",
    resetTitle: "Choisir un nouveau mot de passe",
    resetBody:
      "Saisissez le code envoyé à {{email}} et un nouveau mot de passe.",
    resetSubmit: "Réinitialiser le mot de passe",
    backToSignIn: "Retour à la connexion",
    passwordHint: "Au moins 8 caractères.",
    pending: "Veuillez patienter…",
    account: "Compte",
    accountMenu: "Menu du compte",
    errors: {
      invalidCode: "Ce code est incorrect ou a expiré.",
      tooManyRequests:
        "Trop de tentatives. Patientez une minute puis réessayez.",
      weakPassword: "Utilisez au moins 8 caractères.",
      invalidCredentials: "E-mail ou mot de passe incorrect.",
      accountExists:
        "Un compte avec cet e-mail existe déjà. Essayez de vous connecter.",
      generic: "Échec de la connexion. Veuillez réessayer.",
    },
  },
  home: {
    title: PRODUCT_NAME,
    introBeforeSetup: "Ceci est l'application web produit. Après ",
    introAfterSetup:
      ", Convex et Better Auth devraient être connectés. Utilisez-la comme exemple de départ, puis remplacez cette démo par votre propre projet.",
    tasksNote:
      " permet de vérifier que le backend est bien connecté. Fonctionne sans connexion (limite invité : 3 tâches). Connectez-vous pour fusionner les tâches invité dans votre compte.",
    userNote: " affiche votre profil Convex.",
    marketingLink: "Retour au site marketing",
  },
  backend: {
    setupTitle: "Terminer la configuration cloud",
    setupBody:
      "Liez Convex et configurez Better Auth pour la démo tâches. Suivez les étapes puis lancez bun run dev:convex et bun run dev:web dans des terminaux séparés.",
    stepConvex:
      "Lancez bun run setup pour lier Convex et synchroniser PUBLIC_CONVEX_URL",
    stepAuth:
      "Exécutez bun run setup pour configurer Better Auth (secret, URL du site et e-mail)",
    stepEnv: "Voir docs/getting-started.md dans ce dépôt",
    setupGuide: "Guide complet : docs/getting-started.md dans ce dépôt",
    backHome: "Retour à l'accueil",
  },
  tasks: {
    title: "Tâches",
    newPlaceholder: "Que faut-il faire ?",
    add: "Ajouter une tâche",
    empty: "Pas encore de tâches. Ajoutez-en une ci-dessus.",
    listLabel: "Vos tâches",
    toggleComplete: "Marquer « {{title}} » comme terminée",
    delete: "Supprimer « {{title}} »",
    quotaGuest: "Quota : {{count}} / {{limit}} tâches (invité)",
    quotaSignedIn: "Quota : {{count}} / {{limit}} tâches (connecté)",
    guestLimitReached:
      "Limite invité atteinte ({{limit}} tâches). Créez un compte pour en ajouter.",
    signedInLimitReached: "Limite de tâches atteinte ({{limit}} tâches).",
    signUpToContinue: "S'inscrire pour continuer",
    accountConvexLabel: "Profil stocké dans Convex",
    anonymous: "Anonyme",
    guestSession: "Session invité",
    noEmail: "Aucun e-mail synchronisé",
  },
  user: {
    title: "Utilisateur",
    exportData: "Télécharger mes données",
    exportDataHint:
      "Enregistre votre profil et vos tâches dans un fichier JSON.",
    exportDataPending: "Préparation de vos données…",
    exportDataFailed: "Impossible d’exporter vos données. Réessayez.",
    profileTitle: "Profil",
    saved: "Enregistré.",
    currentPassword: "Mot de passe actuel",
    changePassword: "Changer le mot de passe",
    passwordChanged:
      "Mot de passe changé. Les autres appareils ont été déconnectés.",
    sessionTitle: "Session",
    deleteTitle: "Supprimer le compte",
    deleteHint:
      "Supprime votre compte et toutes vos tâches. Cette action est irréversible.",
    deleteButton: "Supprimer le compte…",
    deleteConfirm: "Oui, supprimer mon compte",
    deleteFailed:
      "Impossible de supprimer votre compte. Déconnectez-vous, reconnectez-vous puis réessayez.",
    actionFailed: "Une erreur s’est produite. Réessayez.",
  },
  footer: {
    copyright: "© {{year}} {{name}}",
  },
  errors: {
    notFound: "Page introuvable",
    notFoundHint: "La page demandée n'existe pas.",
    unauthorized: "Vous n'êtes pas autorisé à voir cette page",
    serverError: "Erreur serveur. Veuillez réessayer plus tard.",
    networkError: "Erreur réseau. Vérifiez votre connexion.",
  },
};

export default fr;
