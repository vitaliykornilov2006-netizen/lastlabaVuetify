<template>
  <v-container>
    <v-card>
      <v-card-title>
        Источники доходов
        <v-spacer />
        <v-btn color="green" prepend-icon="mdi-plus" @click="openCreateDialog">Добавить</v-btn>

        <v-btn
          v-if="selectedSources.length > 0"
          color="red"
          prepend-icon="mdi-minus"
          variant="flat"
          @click="deleteSelectedSources"
        > Удалить</v-btn>

      </v-card-title>

      <v-data-table
        v-model="selectedSources"
        :headers="headers"
        item-value="id_ic_source"
        :items="sources"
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
            @click="deleteSourceSingle(item.id_ic_source)"
          />
        </template>
      </v-data-table>
    </v-card>

    <v-dialog v-model="dialog" max-width="400px">
      <v-card>
        <v-card-title>{{ isEditing ? 'Редактировать источник' : 'Новый источник' }}</v-card-title>

        <v-card-text>
          <v-text-field v-model="title" label="Название источника" required />
        </v-card-text>

        <v-card-actions>
          <v-spacer />
          <v-btn color="red" variant="text" @click="dialog = false">Отмена</v-btn>
          <v-btn color="green" variant="text" @click="saveSource">Сохранить</v-btn>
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
  const title = ref('')
  const sources = ref<any[]>([])
  const selectedSources = ref<number[]>([])

  const headers = [
    { title: 'ID', key: 'id_ic_source' },
    { title: 'Название дохода', key: 'title_ic' },
    { title: 'Действие', key: 'actions', sortable: false },
  ]

  onMounted(loadSources)

  async function loadSources () {
    const res = await db.query('SELECT * FROM income_source ORDER BY id_ic_source ASC')
    sources.value = res.rows
  }

  function openCreateDialog () {
    isEditing.value = false
    currentId.value = null
    title.value = ''
    dialog.value = true
  }

  function openEditDialog (item: any) {
    isEditing.value = true
    currentId.value = item.id_ic_source
    title.value = item.title_ic
    dialog.value = true
  }

  async function saveSource () {
    if (!title.value.trim()) return

    await (isEditing.value && currentId.value !== null
      ? db.query('UPDATE income_source SET title_ic = $1 WHERE id_ic_source = $2', [title.value.trim(), currentId.value])
      : db.query('INSERT INTO income_source (title_ic) VALUES ($1)', [title.value.trim()]))

    title.value = ''
    dialog.value = false
    await loadSources()
  }

  async function deleteSourceSingle (id: number) {
    if (confirm('Удалить этот источник дохода?')) {
      await db.query('DELETE FROM income_source WHERE id_ic_source = $1', [id])
      selectedSources.value = selectedSources.value.filter(itemId => itemId !== id)
      await loadSources()
    }
  }

  async function deleteSelectedSources () {
    if (confirm(`Удалить выбранные источники доходов (${selectedSources.value.length} шт.)?`)) {
      const idsString = selectedSources.value.join(',')
      await db.query(`DELETE FROM income_source WHERE id_ic_source IN (${idsString})`)
      selectedSources.value = []
      await loadSources()
    }
  }
</script>
