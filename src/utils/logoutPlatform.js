function logoutPlatform(router) {
  localStorage.removeItem("token");
  localStorage.removeItem("refresh_token");
  localStorage.removeItem("userAvatarUrl");
  localStorage.removeItem("userName");
  localStorage.removeItem("userType");
  localStorage.removeItem("userEmail");
  localStorage.removeItem("userId");
  localStorage.removeItem("surveyAnswered");
  localStorage.removeItem("laborRiskAlert");
  localStorage.removeItem("companyId");
  localStorage.removeItem("createdAt");
  localStorage.removeItem("expiresDate");
  localStorage.removeItem("periodTest");

  router.push({ path: "/login" });
}

export { logoutPlatform };
