<template>
  <v-container>
    <v-card>
      <v-card-title>
        Детализация доходов
      </v-card-title>

      <v-data-table :headers="headers" :items="details">
        <!-- отображение сумм -->
        <template #[`item.amount`]="{ item }">
          <span class="text-red font-weight-bold">{{ item.amount }} ₽</span>
        </template>
      </v-data-table>
    </v-card>
  </v-container>
</template>

<script lang="ts" setup>
  import { onMounted, ref } from 'vue'
  import { db } from '@/services/db'

  const details = ref<any[]>([])

  const headers = [
    { title: 'ID детали', key: 'id_d_ep' },
    { title: 'Дата расхода', key: 'expense_date' },
    { title: 'Кто потратил', key: 'buyer' },
    { title: 'Категория', key: 'category' },
    { title: 'Сумма списания', key: 'amount' },
    { title: 'Чей доход', key: 'income_owner' },
    { title: 'Источник дохода', key: 'income_source' },
  ]

  onMounted(loadDetails)

  async function loadDetails () {
    const res = await db.query(`
    SELECT 
      ed.id_d_ep,
      ed.amount,
      e.date as expense_date,
      f_exp.name as buyer,
      c.title_ep as category,
      f_inc.name as income_owner,
      s.title_ic as income_source
    FROM expenses_details ed
    JOIN expenses e ON ed.id_ep = e.id_ep
    JOIN income i ON ed.id_ic = i.id_ic
    JOIN ep_category c ON e.id_ep_category = c.id_ep_category
    JOIN family_member f_exp ON e.id_fm = f_exp.id_fm
    JOIN family_member f_inc ON i.id_fm = f_inc.id_fm
    JOIN income_source s ON i.id_ic_source = s.id_ic_source
    ORDER BY ed.id_d_ep DESC
  `)
    details.value = res.rows
  }
</script>
