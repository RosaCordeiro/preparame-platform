import { companyRoutes } from "./companies.route";
import { loginRoutes } from "./login.route";
import { platformRoutes } from "./platform.route";
import { productRoutes } from "./products.route";
import { specialistRoutes } from "./specialists.route";
import { subscriptionPlanRoutes } from "./subscriptionPlans.route";
import { segmentRoutes } from "./segments.route";
import { subsegmentRoutes } from "./subsegments.route";
import { userRoutes } from "./users.route";
import { simulatorVideosGroupRoutes } from "./simulatorVideos.route";
import { resumeRoutes } from "./resume.route";
import { mentoringRoutes } from "./mentoring.route";
import { materialsRoutes } from "./materials.route";
import { fortuneCookiePhrasesRoutes } from "./fortuneCookiePhrases.route";
import { whistleblowingRoutes } from "./whistleblowing.route";
import { adminBackupRoutes } from "./adminBackup.route";

const platformRoutesGroup = [
  ...loginRoutes,
  ...[
    ...companyRoutes,
    ...platformRoutes,
    ...productRoutes,
    ...specialistRoutes,
    ...subscriptionPlanRoutes,
    ...segmentRoutes,
    ...subsegmentRoutes,
    ...userRoutes,
    ...simulatorVideosGroupRoutes,
    ...resumeRoutes,
    ...mentoringRoutes,
    ...materialsRoutes,
    ...fortuneCookiePhrasesRoutes,
    ...whistleblowingRoutes,
    ...adminBackupRoutes,
  ].map((route) => {
    route.beforeEnter = (to, from, next) => {
      console.log("beforeEnter");

      if (
        localStorage.getItem("token") === null ||
        localStorage.getItem("token") === undefined ||
        localStorage.getItem("token") === ""
      ) {
        next({
          path: "/login",
        });

        sessionStorage.setItem("redirect", to.path);
        return;
      }

      next();

      /*  */
    };

    return route;
  }),
];

export { platformRoutesGroup };
