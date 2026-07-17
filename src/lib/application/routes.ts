export const routes = {
  main: `/`,
  about: `/about`,
  contact: `/contact`,
  privacyPolicy: `/privacy-policy`,
  termsAndConditions: `/terms-and-conditions`,
  notfound: `/notfound`,
  auth: {
    login: `/login`,
    register: `/register`,
  },
  dashboard: {
    base: `/dashboard`,
    profile: `/dashboard/profile`,
    admin: {
      base: `/dashboard/admin`,
      users: {
        base: `/dashboard/admin/users`,
        userById: (userId: string) => `/dashboard/admin/users/${userId}`,
      },
    },
  },
};

export default routes;
