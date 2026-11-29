import FortuneCookiePhrasesQueryCrud from "../../components/platform/fortuneCookiePhrases/FortuneCookiePhrasesQueryCrud.vue";
import FortuneCookiePhrasesRegisterCrud from "../../components/platform/fortuneCookiePhrases/FortuneCookiePhrasesRegisterCrud.vue";
import Platform from "../../layouts/Platform.vue";

const fortuneCookiePhrasesRoutes = [
  {
    path: "/fortune-cookie-phrases",
    components: {
      site: Platform,
    },
    children: [
      {
        path: "/",
        components: {
          content: FortuneCookiePhrasesQueryCrud,
        },
      },
    ],
    props: {
      userTypes: ["ADMIN"],
    },
  },
  {
    path: "/fortune-cookie-phrases/new",
    components: {
      site: Platform,
    },
    children: [
      {
        path: "/",
        components: {
          content: FortuneCookiePhrasesRegisterCrud,
        },
      },
    ],
    props: {
      userTypes: ["ADMIN"],
    },
  },
  {
    path: "/fortune-cookie-phrases/:id",
    components: {
      site: Platform,
    },
    children: [
      {
        path: "/",
        components: {
          content: FortuneCookiePhrasesRegisterCrud,
        },
      },
    ],
    props: {
      userTypes: ["ADMIN"],
    },
  },
];

export { fortuneCookiePhrasesRoutes };
