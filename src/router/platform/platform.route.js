import Platform from "../../layouts/Platform.vue";
import HomeDynamicTemplate from "../../components/platform/home/HomeDynamicTemplate.vue";
import NPSSurvey from "../../components/platform/NPSSurvey/NPSSurvey.vue";
import interviewSimulatorPresentation from "../../components/platform/interviewSimulator/InterviewSimulatorPresentation.vue";
import interviewSimulator from "../../components/platform/interviewSimulator/InterviewSimulator.vue";
import ReplacementsReport from "../../components/platform/replacementsReport/ReplacementsReport.vue";
import CollectiveMentoringPage from "../../components/platform/userSteps/CollectiveMentoringPage.vue";
import MyMentoringsPage from "../../components/platform/userSteps/MyMentoringsPage.vue";
import ScheduleIndividualPage from "../../components/platform/userSteps/ScheduleIndividualPage.vue";
import LaborRiskContactPage from "../../components/platform/userSteps/LaborRiskContactPage.vue";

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
      },
    ],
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
];

export { platformRoutes };
