<template>
  <v-container>
    <v-card>
      <v-card-title>
        Доходы
        <v-spacer />

        <v-btn color="green" prepend-icon="mdi-plus" @click="openCreateDialog">
          Добавить
        </v-btn>

        <v-btn
          v-if="selectedIncomes.length > 0"
          class="me-2"
          color="red"
          prepend-icon="mdi-delete-multiple"
          variant="flat"
          @click="deleteSelectedIncomes"
        >
          Удалить выбранные ({{ selectedIncomes.length }})
        </v-btn>
      </v-card-title>

      <v-data-table
        v-model="selectedIncomes"
        :headers="headers"
        item-value="id_ic"
        :items="incomes"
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
            @click="deleteIncome(item.id_ic)"
          />
        </template>
      </v-data-table>
    </v-card>

    <!-- окно редактирования\добавления -->
    <v-dialog v-model="dialog" max-width="500px">
      <v-card>
        <v-card-title>{{ isEditing ? 'Редактировать доход' : 'Новый доход' }}</v-card-title>

        <v-card-text>
          <v-form ref="form">
            <v-text-field v-model="formData.date" label="Дата" required type="date" />

            <v-select
              v-model="formData.id_fm"
              item-title="name"
              item-value="id_fm"
              :items="familyMembers"
              label="Член семьи"
              required
            />

            <v-select
              v-model="formData.id_ic_source"
              item-title="title_ic"
              item-value="id_ic_source"
              :items="incomeSources"
              label="Источник дохода"
              required
            />

            <v-text-field v-model="formData.amount_ic" label="Сумма" required type="number" />
          </v-form>
        </v-card-text>

        <v-card-actions>
          <v-spacer />
          <v-btn color="red" variant="text" @click="dialog = false">Отмена</v-btn>
          <v-btn color="green" variant="text" @click="saveIncome">Сохранить</v-btn>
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

  const incomes = ref<any[]>([])
  const familyMembers = ref<any[]>([])
  const incomeSources = ref<any[]>([])

  const selectedIncomes = ref<number[]>([])

  const headers = [
    { title: 'ID', key: 'id_ic' },
    { title: 'Дата', key: 'date' },
    { title: 'Член семьи', key: 'member_name' },
    { title: 'Источник', key: 'source_title' },
    { title: 'Сумма', key: 'amount_ic' },
    { title: 'Действие', key: 'actions', sortable: false },
  ]

  const formData = ref({ date: '', id_fm: null, id_ic_source: null, amount_ic: 0 })

  function resetForm () {
    formData.value = { date: new Date().toISOString().slice(0, 10), id_fm: null, id_ic_source: null, amount_ic: 0 }
  }

  onMounted(async () => {
    await loadDropdowns()
    await loadIncomes()
  })

  async function loadDropdowns () {
    const fmRes = await db.query('SELECT * FROM family_member')
    familyMembers.value = fmRes.rows
    const srcRes = await db.query('SELECT * FROM income_source')
    incomeSources.value = srcRes.rows
  }

  async function loadIncomes () {
    const res = await db.query(`
    SELECT i.id_ic, i.date, i.amount_ic, f.name as member_name, s.title_ic as source_title, i.id_fm, i.id_ic_source
    FROM income i
    JOIN family_member f ON i.id_fm = f.id_fm
    JOIN income_source s ON i.id_ic_source = s.id_ic_source
    ORDER BY i.id_ic DESC`)
    incomes.value = res.rows
  }

  function openCreateDialog () {
    isEditing.value = false
    currentId.value = null
    resetForm()
    dialog.value = true
  }

  function openEditDialog (item: any) {
    isEditing.value = true
    currentId.value = item.id_ic
    formData.value = { date: item.date, id_fm: item.id_fm, id_ic_source: item.id_ic_source, amount_ic: Number(item.amount_ic) }
    dialog.value = true
  }

  async function saveIncome () {
    await (isEditing.value && currentId.value !== null
      ? db.query(`UPDATE income SET date = $1, id_fm = $2, id_ic_source = $3, amount_ic = $4 WHERE id_ic = $5`, [formData.value.date, formData.value.id_fm, formData.value.id_ic_source, formData.value.amount_ic, currentId.value])
      : db.query(`INSERT INTO income (date, id_fm, id_ic_source, amount_ic) VALUES ($1, $2, $3, $4)`, [formData.value.date, formData.value.id_fm, formData.value.id_ic_source, formData.value.amount_ic]))
    dialog.value = false
    await loadIncomes()
  }

  async function deleteIncome (id: number) {
    if (confirm('Удалить запись о доходе?')) {
      await db.query('DELETE FROM income WHERE id_ic = $1', [id])
      selectedIncomes.value = selectedIncomes.value.filter(itemId => itemId !== id)
      await loadIncomes()
    }
  }

  // удаление через чекбоксы
  async function deleteSelectedIncomes () {
    if (confirm(`Удалить выбранные записи (${selectedIncomes.value.length} шт.)?`)) {
      // делаем массив в строку
      const idsString = selectedIncomes.value.join(',')

      await db.query(`DELETE FROM income WHERE id_ic IN (${idsString})`)

      selectedIncomes.value = []
      await loadIncomes()
    }
  }
</script>
