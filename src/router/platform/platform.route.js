import Platform from "../../layouts/Platform.vue";

const HomeDynamicTemplate = () =>
  import("../../components/platform/home/HomeDynamicTemplate.vue");
const NPSSurvey = () =>
  import("../../components/platform/NPSSurvey/NPSSurvey.vue");
const interviewSimulatorPresentation = () =>
  import("../../components/platform/interviewSimulator/InterviewSimulatorPresentation.vue");
const interviewSimulator = () =>
  import("../../components/platform/interviewSimulator/InterviewSimulator.vue");
const ReplacementsReport = () =>
  import("../../components/platform/replacementsReport/ReplacementsReport.vue");
const OpenToWorkReport = () =>
  import("../../components/platform/openToWork/OpenToWorkReport.vue");
const HomeCompany = () =>
  import("../../components/platform/home/HomeCompany.vue");
const CollectiveMentoringPage = () =>
  import("../../components/platform/userSteps/CollectiveMentoringPage.vue");
const MyMentoringsPage = () =>
  import("../../components/platform/userSteps/MyMentoringsPage.vue");
const ScheduleIndividualPage = () =>
  import("../../components/platform/userSteps/ScheduleIndividualPage.vue");
const LaborRiskContactPage = () =>
  import("../../components/platform/userSteps/LaborRiskContactPage.vue");
const ExtraMaterialsPage = () =>
  import("../../components/platform/userSteps/ExtraMaterialsPage.vue");

const platformRoutes = [
  {
    path: "/platform",
    components: {
      site: Platform,
    },
    children: [
      {
        path: "/",
        components: {
          content: HomeDynamicTemplate,
        },
        meta: {
          rhSection: "metrics",
        },
      },
    ],
  },
  {
    path: "/rh/indicadores/quantitativa",
    components: {
      site: Platform,
    },
    children: [
      {
        path: "/",
        components: {
          content: HomeCompany,
        },
        meta: {
          rhSection: "quantitative",
        },
      },
    ],
    props: {
      userTypes: ["COMPANY_ADMIN"],
    },
  },
  {
    path: "/rh/indicadores/qualitativa",
    components: {
      site: Platform,
    },
    children: [
      {
        path: "/",
        components: {
          content: HomeCompany,
        },
        meta: {
          rhSection: "qualitative",
        },
      },
    ],
    props: {
      userTypes: ["COMPANY_ADMIN"],
    },
  },
  {
    path: "/survey",
    components: {
      site: Platform,
    },
    children: [
      {
        path: "/",
        components: {
          content: NPSSurvey,
        },
      },
    ],
  },
  {
    path: "/interviewSimulatorPresentation",
    components: {
      site: Platform,
    },
    children: [
      {
        path: "/",
        components: {
          content: interviewSimulatorPresentation,
        },
      },
    ],
  },
  {
    path: "/interviewSimulator",
    components: {
      site: Platform,
    },
    children: [
      {
        path: "/",
        components: {
          content: interviewSimulator,
        },
      },
    ],
  },
  {
    path: "/replacementsReport",
    components: {
      site: Platform,
    },
    children: [
      {
        path: "/",
        name: "replacementsReport",
        components: {
          content: ReplacementsReport,
        },
      },
    ],
  },
  {
    path: "/passos/mentorias-coletivas",
    components: {
      site: Platform,
    },
    children: [
      {
        path: "/",
        components: {
          content: CollectiveMentoringPage,
        },
      },
    ],
    props: {
      userTypes: ["USER"],
    },
  },
  {
    path: "/passos/minhas-mentorias",
    components: {
      site: Platform,
    },
    children: [
      {
        path: "/",
        components: {
          content: MyMentoringsPage,
        },
      },
    ],
    props: {
      userTypes: ["USER"],
    },
  },
  {
    path: "/passos/agendar-mentoria",
    components: {
      site: Platform,
    },
    children: [
      {
        path: "/",
        components: {
          content: ScheduleIndividualPage,
        },
      },
    ],
    props: {
      userTypes: ["USER"],
    },
  },
  {
    path: "/passos/duvidas-rescisao",
    components: {
      site: Platform,
    },
    children: [
      {
        path: "/",
        components: {
          content: LaborRiskContactPage,
        },
      },
    ],
    props: {
      userTypes: ["USER"],
    },
  },
  {
    path: "/passos/materiais-extras",
    components: {
      site: Platform,
    },
    children: [
      {
        path: "/",
        components: {
          content: ExtraMaterialsPage,
        },
      },
    ],
    props: {
      userTypes: ["USER"],
    },
  },
  {
    path: "/open-to-work",
    components: {
      site: Platform,
    },
    children: [
      {
        path: "/",
        name: "openToWork",
        components: {
          content: OpenToWorkReport,
        },
      },
    ],
  },
];

export { platformRoutes };
