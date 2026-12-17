import { PRODUCT_NAME } from "@repo/config/product";
import type { TranslationDictionary } from "@repo/utils";

const pt: TranslationDictionary = {
  common: {
    welcome: "Bem-vindo",
    loading: "A carregar...",
    error: "Ocorreu um erro",
    retry: "Tentar novamente",
    save: "Guardar",
    cancel: "Cancelar",
    delete: "Eliminar",
    edit: "Editar",
    create: "Criar",
    search: "Pesquisar",
    noResults: "Nenhum resultado encontrado",
  },
  theme: {
    light: "Claro",
    dark: "Escuro",
    system: "Sistema",
    toggle: "Alternar tema",
    switchToLight: "Mudar para tema claro",
    switchToDark: "Mudar para tema escuro",
    switchToLightAria: "Mudar para tema claro.",
    switchToDarkAria: "Mudar para tema escuro.",
  },
  language: {
    select: "Selecionar idioma",
    current: "Idioma atual: {{language}}",
  },
  nav: {
    main: "Navegação principal",
    tasks: "Tarefas",
    user: "Utilizador",
    home: "Início",
    website: "Site",
  },
  auth: {
    openAuth: "Iniciar sessão",
    login: "Iniciar sessão",
    logout: "Terminar sessão",
    signUp: "Registar",
    email: "E-mail",
    password: "Palavra-passe",
    google: "Continuar com Google",
    tabsLabel: "Iniciar sessão ou registar",
    signInTab: "Iniciar sessão",
    signUpTab: "Registar",
    signInTitle: "Iniciar sessão",
    signUpTitle: "Criar conta",
    or: "ou",
    noAccount: "Não tem conta?",
    hasAccount: "Já tem conta?",
    errors: {
      invalidCredentials: "E-mail ou palavra-passe inválidos.",
      accountNotFound: "Não existe conta com este e-mail. Tente registar-se.",
      accountExists:
        "Já existe uma conta com este e-mail. Tente iniciar sessão.",
      generic: "Falha ao iniciar sessão. Tente novamente.",
      serverNotConfigured:
        "A autenticação não está configurada. Execute bun run setup para Clerk + Convex.",
    },
  },
  home: {
    title: PRODUCT_NAME,
    introBeforeSetup: "Esta é a app web de produto. Após concluir ",
    introAfterSetup:
      ", Convex e Clerk devem estar ligados. Use-a como exemplo inicial e substitua esta demo pelo seu próprio projeto.",
    tasksNote:
      " permite verificar se o backend está ligado corretamente. Funciona sem sessão (limite convidado: 3 tarefas). Inicie sessão para fundir tarefas convidado na sua conta.",
    userNote: " mostra o seu perfil Convex.",
    marketingLink: "Voltar ao site de marketing",
  },
  backend: {
    setupTitle: "Concluir configuração na nuvem",
    setupBody:
      "Ligue o Convex e configure o Clerk para a demo de tarefas. Siga os passos abaixo e depois execute bun run dev:convex e bun run dev:web em terminais separados.",
    stepConvex:
      "Execute bun run setup para ligar o Convex e sincronizar PUBLIC_CONVEX_URL",
    stepAuth:
      "Execute bun run setup para configurar o Clerk (chave pública + emissor Convex)",
    stepEnv: "Consulte docs/getting-started.md neste repositório",
    setupGuide: "Guia completo: docs/getting-started.md neste repositório",
    backHome: "Voltar ao início",
  },
  tasks: {
    title: "Tarefas",
    newPlaceholder: "O que precisa de ser feito?",
    add: "Adicionar tarefa",
    empty: "Ainda não há tarefas. Adicione uma acima.",
    listLabel: "As suas tarefas",
    toggleComplete: "Marcar «{{title}}» como concluída",
    delete: "Eliminar «{{title}}»",
    quotaGuest: "Quota: {{count}} / {{limit}} tarefas (convidado)",
    quotaSignedIn: "Quota: {{count}} / {{limit}} tarefas (sessão iniciada)",
    guestLimitReached:
      "Limite de convidado atingido ({{limit}} tarefas). Crie uma conta para adicionar mais.",
    signedInLimitReached: "Limite de tarefas atingido ({{limit}} tarefas).",
    signUpToContinue: "Registar para continuar",
    accountConvexLabel: "Perfil guardado no Convex",
    anonymous: "Anónimo",
    guestSession: "Sessão de convidado",
    noEmail: "Sem e-mail sincronizado",
  },
  user: {
    title: "Utilizador",
    exportData: "Baixar meus dados",
    exportDataHint: "Salva seu perfil e suas tarefas em um arquivo JSON.",
    exportDataPending: "Preparando seus dados…",
    exportDataFailed: "Não foi possível exportar seus dados. Tente novamente.",
  },
  footer: {
    copyright: "© {{year}} {{name}}",
  },
  errors: {
    notFound: "Página não encontrada",
    notFoundHint: "A página que solicitou não existe.",
    unauthorized: "Não está autorizado a ver esta página",
    serverError: "Erro do servidor. Tente novamente mais tarde.",
    networkError: "Erro de rede. Verifique a sua ligação.",
  },
};

export default pt;
