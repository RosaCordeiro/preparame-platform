import UserChannelPage from "../../components/platform/whistleblowing/UserChannelPage.vue";
import AdminCategoriesPage from "../../components/platform/whistleblowing/AdminCategoriesPage.vue";
import AdminReportsPage from "../../components/platform/whistleblowing/AdminReportsPage.vue";
import CompanyReportPage from "../../components/platform/whistleblowing/CompanyReportPage.vue";
import Platform from "../../layouts/Platform.vue";

const whistleblowingRoutes = [
  {
    path: "/canal-denuncia",
    components: {
      site: Platform,
    },
    children: [
      {
        path: "/",
        components: {
          content: UserChannelPage,
        },
      },
    ],
    props: {
      userTypes: ["USER"],
    },
  },
  {
    path: "/whistleblowing-categories",
    components: {
      site: Platform,
    },
    children: [
      {
        path: "/",
        components: {
          content: AdminCategoriesPage,
        },
      },
    ],
    props: {
      userTypes: ["ADMIN"],
    },
  },
  {
    path: "/whistleblowing-reports",
    components: {
      site: Platform,
    },
    children: [
      {
        path: "/",
        components: {
          content: AdminReportsPage,
        },
      },
    ],
    props: {
      userTypes: ["ADMIN"],
    },
  },
  {
    path: "/rh/canal-denuncias",
    components: {
      site: Platform,
    },
    children: [
      {
        path: "/",
        components: {
          content: CompanyReportPage,
        },
      },
    ],
    props: {
      userTypes: ["COMPANY_ADMIN"],
    },
  },
];

export { whistleblowingRoutes };
