/**
 * router/index.ts
 *
 * Manual routes for ./src/pages/*.vue
 */

// Composables
import { createRouter, createWebHistory } from 'vue-router'
import MainComponent from '@/components/MainComponent.vue'
import CategoryOfExpenses from '@/pages/category_of_expenses.vue'
import DetailsOfExpenses from '@/pages/details_of_expenses.vue'
import Expenses from '@/pages/expenses.vue'
import FamilyMember from '@/pages/family_member.vue'
import Income from '@/pages/income.vue'
import Index from '@/pages/index.vue'
import SourceOfIncome from '@/pages/sources_of_income.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/', component: MainComponent,
      children: [
        {
          path: '/', component: Index,
        },

        {
          path: '/income', component: Income,
        },

        {
          path: '/expenses', component: Expenses,
        },

        {
          path: '/category_of_expenses', component: CategoryOfExpenses,
        },

        {
          path: '/sources_of_income', component: SourceOfIncome,
        },

        {
          path: '/family_member', component: FamilyMember,
        },

        {
          path: '/details_of_expenses', component: DetailsOfExpenses,
        },
      ],
    },

  ],
})

export default router
