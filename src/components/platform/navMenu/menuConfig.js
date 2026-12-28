const EXTERNAL_OBJECTIVES_URL =
  "https://docs.google.com/spreadsheets/u/1/d/1a5cmeVaEFhiLUGiA2afVFQy9llyjy4QQJfrvNTTTbQk/edit?gid=776597408&pli=1&authuser=1";

export const menuByUserType = {
  ADMIN: {
    groups: [
      {
        icon: "mdi-folder-multiple-outline",
        label: "Cadastros",
        items: [
          { icon: "mdi-domain", label: "Empresas", url: "companies" },
          {
            icon: "mdi-file-tree",
            label: "Segmentos",
            url: "segments",
          },
          {
            icon: "mdi-sitemap",
            label: "Subsegmentos",
            url: "subsegments",
          },
          {
            icon: "mdi-account-multiple-plus-outline",
            label: "Usuários",
            url: "users",
          },
          {
            icon: "mdi-account-multiple",
            label: "Funcionários",
            url: "companies/employees",
          },
          {
            icon: "mdi-file-document-edit-outline",
            label: "Planos de Assinaturas",
            url: "subscriptionPlans",
          },
          {
            icon: "mdi-account-check",
            label: "Especialistas",
            url: "specialists",
          },
          { icon: "mdi-briefcase", label: "Produtos", url: "products" },
          {
            icon: "mdi-comment-question-outline",
            label: "Perguntas Qualitativas",
            url: "surveyQuestions",
          },
        ],
      },
      {
        icon: "mdi-monitor-dashboard",
        label: "Simulador",
        items: [
          {
            icon: "mdi-file-video-outline",
            label: "Grupos de Videos do Simulador",
            url: "simulatorVideosGroups",
          },
          {
            icon: "mdi-video-account",
            label: "Videos do Simulador",
            url: "simulatorVideos",
          },
        ],
      },
      {
        icon: "mdi-cog-outline",
        label: "Operações",
        items: [
          {
            icon: "mdi-account-edit",
            label: "Adicionar Produto para Usuário",
            url: "addProductToUser",
          },
          {
            icon: "laptop_mac",
            label: "Mentorias Coletivas",
            url: "mentoring",
          },
          {
            icon: "category",
            label: "Materiais Gratuitos",
            url: "materials",
          },
          {
            icon: "mdi-cookie",
            label: "Frases do Biscoito",
            url: "fortune-cookie-phrases",
          },
          {
            icon: "mdi-shape-outline",
            label: "Categorias de Canal de Denúncias",
            url: "whistleblowing-categories",
          },
          {
            icon: "mdi-alert-octagon-outline",
            label: "Registro de Canal de Denúncias",
            url: "whistleblowing-reports",
          },
          {
            icon: "mdi-database-lock",
            label: "Backup do Banco",
            url: "admin/db-backups",
          },
        ],
      },
      {
        icon: "mdi-chart-box-outline",
        label: "Consultas",
        items: [
          {
            icon: "mdi-eye",
            label: "Ver Produtos do Usuário",
            url: "viewProductsUser",
          },
          {
            icon: "open_in_new",
            label: "Ver Objetivos dos Clientes",
            url: EXTERNAL_OBJECTIVES_URL,
          },
        ],
      },
    ],
  },
  USER: {
    items: [
      {
        icon: "mdi-home-outline",
        label: "Início",
        url: "platform",
      },
      {
        icon: "mdi-star-outline",
        label: "Avaliar Empresa",
        url: "survey",
      },
      {
        icon: "mdi-account-group-outline",
        label: "Banco de Talentos",
        comingSoon: true,
      },
      {
        icon: "mdi-calendar-account",
        label: "Agendar Mentoria Individual",
        url: "passos/agendar-mentoria",
      },
      {
        icon: "mdi-account-multiple-outline",
        label: "Mentorias Coletivas",
        url: "passos/mentorias-coletivas",
      },
      {
        icon: "mdi-calendar-check-outline",
        label: "Minhas Mentorias",
        url: "passos/minhas-mentorias",
      },
      {
        icon: "mdi-monitor",
        label: "Simulação de Entrevista",
        url: "interviewSimulatorPresentation",
      },
      {
        icon: "mdi-folder-download-outline",
        label: "Materiais Extras",
        url: "passos/materiais-extras",
      },
      {
        icon: "mdi-message-question-outline",
        label: "Dúvidas sobre a Rescisão",
        url: "passos/duvidas-rescisao",
      },
      {
        icon: "mdi-briefcase-outline",
        label: "Autogestão da Carreira",
        comingSoon: true,
      },
      {
        icon: "mdi-alert-octagon-outline",
        label: "Canal de Denúncia",
        url: "canal-denuncia",
      },
      {
        icon: "mdi-briefcase-search-outline",
        label: "Indicação de Vagas",
        comingSoon: true,
      },
      {
        icon: "mdi-book-open-variant",
        label: "Dicas de Livros",
        comingSoon: true,
      },
      {
        icon: "mdi-debug-step-over",
        label: "Meu Próximo Passo",
        comingSoon: true,
      },
      {
        icon: "mdi-account",
        label: "Meu Perfil",
        url: "profile",
      },
      {
        icon: "mdi-cart",
        label: "Meus Pedidos",
        url: "orders",
      },
      {
        icon: "mdi-logout-variant",
        label: "Sair",
        action: "logout",
      },
    ],
  },
  SPECIALIST: {
    items: [
      {
        icon: "mdi-calendar-plus",
        label: "Disponibilizar Horários",
        url: "providesTimetables",
      },
      {
        icon: "mdi-eye",
        label: "Ver Produtos do Usuário",
        url: "viewProductsUser",
      },
      {
        icon: "open_in_new",
        label: "Ver Objetivos dos Clientes",
        url: EXTERNAL_OBJECTIVES_URL,
      },
    ],
  },
  COMPANY_ADMIN: {
    items: [
      {
        icon: "mdi-view-dashboard-outline",
        label: "Painel Executivo de Riscos e Impactos",
        url: "platform",
      },
      {
        icon: "mdi-alert-outline",
        label: "Indicadores de riscos",
        children: [
          {
            icon: "mdi-chart-bar",
            label: "Pesquisa quantitativa",
            url: "rh/indicadores/quantitativa",
          },
          {
            icon: "mdi-comment-text-outline",
            label: "Pesquisa qualitativa",
            url: "rh/indicadores/qualitativa",
          },
        ],
      },
      {
        icon: "mdi-file-document-outline",
        label: "Relatórios NR1",
        comingSoon: true,
      },
      {
        icon: "mdi-account-group-outline",
        label: "Gestão de Conflitos",
        url: "rh/canal-denuncias",
      },
      {
        icon: "mdi-shield-alert-outline",
        label: "Canal de Denúncias",
        url: "rh/canal-denuncias",
      },
      {
        icon: "mdi-briefcase-outline",
        label: "Contrate Open to Work",
        url: "open-to-work",
      },
      {
        icon: "mdi-account-check-outline",
        label: "Ver Pessoas do Programa",
        url: "program-people",
      },
      {
        icon: "mdi-account-plus-outline",
        label: "Adicionar Pessoas ao Programa",
        comingSoon: true,
      },
    ],
  },
};
