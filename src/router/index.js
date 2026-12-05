import { createRouter, createWebHistory } from 'vue-router'
import Top from '../components/Top.vue'
import Registration from '../components/Registration.vue'
import Login from '../components/Login.vue'
import NotFound from '../components/NotFound.vue'
import TemperatureChart from '../components/TemperatureChart'
import ChatAiTest from '../components/ChatAiTest'
import SpeechToText from '../components/SpeechToText'
import PlayVideo from '../components/PlayVideo.vue'
import Tools from '../components/Tools.vue'
import AdminManagement from '../components/AdminManagement.vue'

const isLoggedIn = () => {
  const loginFlag = localStorage.getItem('loginFlag')
  return loginFlag !== null && loginFlag !== 'false'
}

const isAdmin = () => localStorage.getItem('adminFlag') === '1'

const routes = [
  {
    path: '/loginPage',
    name: 'login',
    component: Login
  },
  {
    path: '/',
    name: 'top',
    component: Top
  },
  {
    path: '/registration',
    name: 'register',
    component: Registration
  },
  {
    path: '/doLogin/:userId/:password',
    name: 'doLogin',
    component: Login,
    props: route => ({ userId: route.params.userId, password: route.params.password })
  },
  {
    path: '/sensorTemp',
    name: 'temperature',
    component: TemperatureChart
  },
  {
    path: '/chatai',
    name: 'openAiChat',
    component: ChatAiTest
  },
  {
    path: '/speech',
    name: 'speechToText',
    component: SpeechToText
  },
  {
    path:'/error',
    component:NotFound
  },
  {
    path: '/playvideo',
    name: 'PlayVideo',
    component: PlayVideo
  },
  {
    path: '/tools',
    name: 'tools',
    component: Tools,
    beforeEnter: () => isLoggedIn() || {name: 'login'}
  },
  {
    path: '/admin',
    name: 'adminManagement',
    component: AdminManagement,
    beforeEnter: () => {
      if (!isLoggedIn()) {
        return {name: 'login'}
      }
      if (!isAdmin()) {
        return {name: 'top'}
      }
    }
  },
]

const router = createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes
})

export default router
