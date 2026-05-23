<template>
  <v-container>
    <v-card>
      <v-card-title>
        Расходы
        <v-spacer />

        <v-btn
          v-if="selectedExpenses.length > 0"
          class="me-2"
          color="red"
          prepend-icon="mdi-delete-multiple"
          variant="flat"
          @click="deleteSelectedExpenses"
        >
          Удалить выбранные ({{ selectedExpenses.length }})
        </v-btn>

        <v-btn color="green" prepend-icon="mdi-plus" @click="openCreateDialog">
          Добавить
        </v-btn>
      </v-card-title>

      <v-data-table
        v-model="selectedExpenses"
        :headers="headers"
        item-value="id_ep"
        :items="expensesList"
        show-select
      >
        <template #[`item.actions`]="{ item }">
          <v-icon
            class="me-2"
            color="blue"
            icon="mdi-pencil"
            size="small"
            @click="openEditDialog(item)"
          />

          <v-icon
            color="red"
            icon="mdi-delete"
            size="small"
            @click="deleteExpense(item.id_ep)"
          />
        </template>
      </v-data-table>
    </v-card>

    <!-- окно редактирования\добавления -->
    <v-dialog v-model="dialog" max-width="500px">
      <v-card>
        <v-card-title>{{ isEditing ? 'Редактировать расход' : 'Новый расход' }}</v-card-title>

        <v-card-text>
          <v-form ref="form">
            <v-text-field v-model="formData.date" label="Дата" required type="date" />

            <v-select
              v-model="formData.id_fm"
              item-title="name"
              item-value="id_fm"
              :items="familyMembers"
              label="Кто потратил"
              required
            />

            <v-select
              v-model="formData.id_ep_category"
              item-title="title_ep"
              item-value="id_ep_category"
              :items="expenseCategories"
              label="Категория расхода"
              required
            />

            <v-text-field v-model="formData.amount" label="Сумма (руб.)" required type="number" />

            <v-select
              v-model="formData.id_ic"
              item-title="income_info"
              item-value="id_ic"
              :items="incomeList"
              label="Из каких доходов оплачено"
              required
            />
          </v-form>
        </v-card-text>

        <v-card-actions>
          <v-spacer />
          <v-btn color="grey" variant="text" @click="dialog = false">Отмена</v-btn>
          <v-btn color="red" variant="text" @click="saveExpense">Сохранить</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script lang="ts" setup>
  import { onMounted, ref } from 'vue'
  import { db } from '@/services/db'

  const dialog = ref(false)
  const isEditing = ref(false)
  const currentId = ref<number | null>(null)

  const expensesList = ref<any[]>([])
  const familyMembers = ref<any[]>([])
  const expenseCategories = ref<any[]>([])
  const incomeList = ref<any[]>([])

  const selectedExpenses = ref<number[]>([])

  const headers = [
    { title: 'ID', key: 'id_ep' },
    { title: 'Дата', key: 'date' },
    { title: 'Член семьи', key: 'member_name' },
    { title: 'Категория', key: 'category_title' },
    { title: 'Сумма', key: 'total_amount' },
    { title: 'Действие', key: 'actions', sortable: false },
  ]

  const formData = ref({ date: '', id_fm: null, id_ep_category: null, amount: 0, id_ic: null })

  function resetForm () {
    formData.value = { date: new Date().toISOString().slice(0, 10), id_fm: null, id_ep_category: null, amount: 0, id_ic: null }
  }

  onMounted(async () => {
    await loadDropdowns()
    await loadExpenses()
  })

  async function loadDropdowns () {
    const fmRes = await db.query('SELECT * FROM family_member')
    familyMembers.value = fmRes.rows
    const catRes = await db.query('SELECT * FROM ep_category')
    expenseCategories.value = catRes.rows
    const incRes = await db.query(`SELECT i.id_ic, f.name || ' (' || s.title_ic || ': ' || i.amount_ic || 'р)' as income_info 
    FROM income i JOIN family_member f ON i.id_fm = f.id_fm JOIN income_source s ON i.id_ic_source = s.id_ic_source`)
    incomeList.value = incRes.rows
  }

  async function loadExpenses () {
    const res = await db.query(`SELECT e.id_ep, e.date, f.name as member_name, c.title_ep as category_title, ed.amount as total_amount, e.id_fm, e.id_ep_category, ed.id_ic
    FROM expenses e JOIN family_member f ON e.id_fm = f.id_fm JOIN ep_category c ON e.id_ep_category = c.id_ep_category LEFT JOIN expenses_details ed ON e.id_ep = ed.id_ep
    ORDER BY e.id_ep DESC`)
    expensesList.value = res.rows
  }

  function openCreateDialog () {
    isEditing.value = false
    currentId.value = null
    resetForm()
    dialog.value = true
  }

  function openEditDialog (item: any) {
    isEditing.value = true
    currentId.value = item.id_ep
    formData.value = { date: item.date, id_fm: item.id_fm, id_ep_category: item.id_ep_category, amount: Number(item.total_amount), id_ic: item.id_ic }
    dialog.value = true
  }

  async function saveExpense () {
    if (isEditing.value && currentId.value !== null) {
      await db.query(`UPDATE expenses SET date = $1, id_fm = $2, id_ep_category = $3 WHERE id_ep = $4`, [formData.value.date, formData.value.id_fm, formData.value.id_ep_category, currentId.value])
      await db.query(`UPDATE expenses_details SET id_ic = $1, amount = $2 WHERE id_ep = $3`, [formData.value.id_ic, formData.value.amount, currentId.value])
    } else {
      const expenseRes = await db.query<{ id_ep: number }>(`INSERT INTO expenses (date, id_fm, id_ep_category) VALUES ($1, $2, $3) RETURNING id_ep`,
                                                           [formData.value.date, formData.value.id_fm, formData.value.id_ep_category])
      const newExpenseId = expenseRes.rows[0].id_ep
      await db.query(`INSERT INTO expenses_details (id_ic, id_ep, amount) VALUES ($1, $2, $3)`, [formData.value.id_ic, newExpenseId, formData.value.amount])
    }
    dialog.value = false
    await loadExpenses()
  }

  async function deleteExpense (id: number) {
    if (confirm('Удалить запись?')) {
      await db.query('DELETE FROM expenses_details WHERE id_ep = $1', [id])
      await db.query('DELETE FROM expenses WHERE id_ep = $1', [id])
      selectedExpenses.value = selectedExpenses.value.filter(itemId => itemId !== id)
      await loadExpenses()
    }
  }

  // удаление через чекбоксы
  async function deleteSelectedExpenses () {
    if (confirm(`Удалить выбранные расходы (${selectedExpenses.value.length} шт.) и их детализацию?`)) {
      const idsString = selectedExpenses.value.join(',')

      await db.query(`DELETE FROM expenses_details WHERE id_ep IN (${idsString})`)
      await db.query(`DELETE FROM expenses WHERE id_ep IN (${idsString})`)

      selectedExpenses.value = []
      await loadExpenses()
    }
  }
</script>
