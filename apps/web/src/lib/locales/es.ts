import { PRODUCT_NAME } from "@repo/config/product";
import type { TranslationDictionary } from "@repo/utils";

const es: TranslationDictionary = {
  common: {
    welcome: "Bienvenido",
    loading: "Cargando...",
    error: "Ocurrió un error",
    retry: "Reintentar",
    save: "Guardar",
    cancel: "Cancelar",
    delete: "Eliminar",
    edit: "Editar",
    create: "Crear",
    search: "Buscar",
    noResults: "No se encontraron resultados",
  },
  theme: {
    light: "Claro",
    dark: "Oscuro",
    system: "Sistema",
    toggle: "Cambiar tema",
    switchToLight: "Cambiar a modo claro",
    switchToDark: "Cambiar a modo oscuro",
    switchToLightAria: "Cambiar a tema claro.",
    switchToDarkAria: "Cambiar a tema oscuro.",
  },
  language: {
    select: "Seleccionar idioma",
    current: "Idioma actual: {{language}}",
  },
  nav: {
    main: "Navegación principal",
    tasks: "Tareas",
    user: "Usuario",
    home: "Inicio",
    website: "Sitio web",
  },
  auth: {
    openAuth: "Iniciar sesión",
    login: "Iniciar sesión",
    logout: "Cerrar sesión",
    signUp: "Registrarse",
    email: "Correo electrónico",
    password: "Contraseña",
    google: "Continuar con Google",
    signInTitle: "Iniciar sesión",
    signUpTitle: "Crear cuenta",
    or: "o",
    noAccount: "¿No tienes cuenta?",
    hasAccount: "¿Ya tienes cuenta?",
    name: "Nombre",
    newPassword: "Nueva contraseña",
    code: "Código",
    verifyTitle: "Revisa tu correo",
    verifyBody: "Introduce el código que enviamos a {{email}}.",
    verifySubmit: "Verificar correo",
    resendCode: "Enviar un código nuevo",
    codeSent: "Te hemos enviado un código nuevo.",
    forgotPassword: "¿Has olvidado la contraseña?",
    forgotTitle: "Restablecer contraseña",
    forgotBody:
      "Te enviaremos un código por correo para restablecer tu contraseña.",
    sendCode: "Enviar código",
    resetTitle: "Elige una contraseña nueva",
    resetBody:
      "Introduce el código que enviamos a {{email}} y una contraseña nueva.",
    resetSubmit: "Restablecer contraseña",
    backToSignIn: "Volver a iniciar sesión",
    passwordHint: "Al menos 8 caracteres.",
    pending: "Espera…",
    account: "Cuenta",
    accountMenu: "Menú de la cuenta",
    errors: {
      invalidCode: "El código es incorrecto o ha caducado.",
      tooManyRequests:
        "Demasiados intentos. Espera un minuto y vuelve a intentarlo.",
      weakPassword: "Usa al menos 8 caracteres.",
      invalidCredentials: "Correo o contraseña incorrectos.",
      accountExists:
        "Ya existe una cuenta con este correo. Prueba iniciar sesión.",
      generic: "Error al iniciar sesión. Inténtalo de nuevo.",
    },
  },
  home: {
    title: PRODUCT_NAME,
    introBeforeSetup: "Esta es la app web del producto. Tras completar ",
    introAfterSetup:
      ", Convex y Better Auth deberían estar conectados. Úsala como ejemplo inicial y sustituye esta demo por tu propio proyecto.",
    tasksNote:
      " comprueba que el backend está conectado correctamente. Funciona sin iniciar sesión (límite invitado: 3 tareas). Inicia sesión para fusionar las tareas invitado en tu cuenta.",
    userNote: " muestra tu perfil de Convex.",
    marketingLink: "Volver al sitio de marketing",
  },
  backend: {
    setupTitle: "Completar configuración en la nube",
    setupBody:
      "Vincula Convex y configura Better Auth para la demo de tareas. Sigue los pasos y luego inicia bun run dev:convex y bun run dev:web en terminales separadas.",
    stepConvex:
      "Ejecuta bun run setup para vincular Convex y sincronizar PUBLIC_CONVEX_URL",
    stepAuth:
      "Ejecuta bun run setup para configurar Better Auth (secreto, URL del sitio y correo)",
    stepEnv: "Ver docs/getting-started.md en este repositorio",
    setupGuide: "Guía completa: docs/getting-started.md en este repositorio",
    backHome: "Volver al inicio",
  },
  tasks: {
    title: "Tareas",
    newPlaceholder: "¿Qué hay que hacer?",
    add: "Añadir tarea",
    empty: "Aún no hay tareas. Añade una arriba.",
    listLabel: "Tus tareas",
    toggleComplete: "Marcar «{{title}}» como completada",
    delete: "Eliminar «{{title}}»",
    quotaGuest: "Cuota: {{count}} / {{limit}} tareas (invitado)",
    quotaSignedIn: "Cuota: {{count}} / {{limit}} tareas (sesión iniciada)",
    guestLimitReached:
      "Límite de invitado alcanzado ({{limit}} tareas). Crea una cuenta para añadir más.",
    signedInLimitReached: "Límite de tareas alcanzado ({{limit}} tareas).",
    signUpToContinue: "Regístrate para continuar",
    accountConvexLabel: "Perfil guardado en Convex",
    anonymous: "Anónimo",
    guestSession: "Sesión de invitado",
    noEmail: "Sin correo sincronizado",
  },
  user: {
    title: "Usuario",
    exportData: "Descargar mis datos",
    exportDataHint: "Guarda tu perfil y tus tareas en un archivo JSON.",
    exportDataPending: "Preparando tus datos…",
    exportDataFailed: "No se pudieron exportar tus datos. Inténtalo de nuevo.",
    profileTitle: "Perfil",
    saved: "Guardado.",
    currentPassword: "Contraseña actual",
    changePassword: "Cambiar contraseña",
    passwordChanged:
      "Contraseña cambiada. Se cerró la sesión en los demás dispositivos.",
    sessionTitle: "Sesión",
    deleteTitle: "Eliminar cuenta",
    deleteHint: "Elimina tu cuenta y todas tus tareas. No se puede deshacer.",
    deleteButton: "Eliminar cuenta…",
    deleteConfirm: "Sí, eliminar mi cuenta",
    deleteFailed:
      "No se pudo eliminar tu cuenta. Cierra sesión, vuelve a entrar e inténtalo de nuevo.",
    actionFailed: "Algo salió mal. Inténtalo de nuevo.",
  },
  footer: {
    copyright: "© {{year}} {{name}}",
  },
  errors: {
    notFound: "Página no encontrada",
    notFoundHint: "La página que solicitaste no existe.",
    unauthorized: "No tienes autorización para ver esta página",
    serverError: "Error del servidor. Por favor, inténtalo más tarde.",
    networkError: "Error de red. Por favor, verifica tu conexión.",
  },
};

export default es;
