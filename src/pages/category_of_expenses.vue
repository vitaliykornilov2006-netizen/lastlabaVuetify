<template>
  <v-container>
    <v-card>
      <v-card-title>
        Категории расходов
        <v-spacer />
        <v-btn color="green" prepend-icon="mdi-plus" @click="openCreateDialog">Добавить</v-btn>

        <v-btn
          v-if="selectedCategories.length > 0"
          color="red"
          prepend-icon="mdi-minus"
          variant="flat"
          @click="deleteSelectedEpc"
        > Удалить</v-btn>
      </v-card-title>

      <v-data-table
        v-model="selectedCategories"
        :headers="headers"
        item-value="id_ep_category"
        :items="categories"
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
            @click="deleteEpc(item.id_ep_category)"
          />
        </template>
      </v-data-table>
    </v-card>

    <v-dialog v-model="dialog" max-width="400px">
      <v-card>
        <v-card-title>
          {{ isEditing ? 'Редактировать категорию' : 'Новая категория' }}
        </v-card-title>

        <v-card-text>
          <v-text-field v-model="title" label="Название категории" required />
        </v-card-text>

        <v-card-actions>
          <v-spacer />
          <v-btn color="grey" variant="text" @click="dialog = false">Отмена</v-btn>
          <v-btn color="orange-darken-2" variant="text" @click="saveCategory">Сохранить</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script lang="ts" setup>
  import { onMounted, ref } from 'vue'
  import { db } from '@/services/db'

  const dialog = ref(false)
  const title = ref('')
  const categories = ref<any[]>([])
  const selectedCategories = ref<number[]>([])
  const isEditing = ref(false)
  const currentId = ref<number | null>(null)

  const headers = [
    { title: 'ID', key: 'id_ep_category' },
    { title: 'Категория', key: 'title_ep' },
    { title: 'Действие', key: 'actions', sortable: false },
  ]

  onMounted(loadCategories)

  async function loadCategories () {
    const res = await db.query('SELECT * FROM ep_category ORDER BY id_ep_category ASC')
    categories.value = res.rows
  }

  async function saveCategory () {
    if (!title.value.trim()) return
    await (isEditing.value && currentId.value !== null
      ? db.query(`UPDATE ep_category SET title_ep = $1 WHERE id_ep_category = $2`, [title.value, currentId.value])
      : db.query(`INSERT INTO ep_category (title_ep) VALUES ($1)`, [title.value]))
    dialog.value = false
    title.value = ''
    await loadCategories()
  }

  function openEditDialog (item: any) {
    isEditing.value = true
    currentId.value = item.id_ep_category
    title.value = item.title_ep
    dialog.value = true
  }

  function openCreateDialog () {
    isEditing.value = false
    currentId.value = null
    title.value = ''
    dialog.value = true
  }

  async function deleteEpc (id: number) {
    if (confirm('Удалить категорию расхода?')) {
      await db.query('DELETE FROM ep_category WHERE id_ep_category = $1', [id])
      selectedCategories.value = selectedCategories.value.filter(itemId => itemId !== id)
      await loadCategories()
    }
  }

  // удаление через чекбоксы
  async function deleteSelectedEpc () {
    if (confirm(`Удалить выбранные категории (${selectedCategories.value.length} шт.)?`)) {
      // делаем массив в строку
      const idsString = selectedCategories.value.join(',')

      await db.query(`DELETE FROM ep_category WHERE id_ep_category IN (${idsString})`)

      selectedCategories.value = []
      await loadCategories()
    }
  }
</script>
