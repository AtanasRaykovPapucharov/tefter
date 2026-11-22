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
      { path: 'tools', name: 'tools', component: () => import('pages/ToolsPage.vue') },
      { path: 'profile', name: 'profile', component: () => import('pages/ProfilePage.vue') },
      { path: 'about', name: 'about', component: () => import('pages/AboutPage.vue') },
    ],
  },
  { path: '/:catchAll(.*)*', redirect: '/' },
]

export default routes
