const routes = [
  {
    path: '/',
    component: () => import('layouts/BookLayout.vue'),
    children: [
      { path: '', name: 'cover', component: () => import('pages/CoverPage.vue') },
      { path: 'read', name: 'read', component: () => import('pages/ReaderPage.vue') },
      { path: 'contents', name: 'contents', component: () => import('pages/ContentsPage.vue') },
      { path: 'glossary', name: 'glossary', component: () => import('pages/GlossaryPage.vue') },
      { path: 'report', name: 'report', component: () => import('pages/ReportPage.vue') },
      // Tools is a floating window: the link opens it and stays on the current page
      {
        path: 'tools',
        name: 'tools',
        redirect: (to) => {
          import('src/composables/useToolsWindow').then((m) => m.openTools(to.query.tab))
          return { path: '/' }
        },
      },
      { path: 'profile', name: 'profile', component: () => import('pages/ProfilePage.vue') },
      { path: 'about', name: 'about', component: () => import('pages/AboutPage.vue') },
    ],
  },
  { path: '/:catchAll(.*)*', redirect: '/' },
]

export default routes
