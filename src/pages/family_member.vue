<template>
  <v-container>
    <v-card>
      <v-card-title>
        Члены семьи
        <v-spacer />
        <v-btn color="green" prepend-icon="mdi-plus" @click="openCreateDialog">Добавить</v-btn>

        <v-btn
          v-if="selectedMembers.length > 0"
          color="red"
          prepend-icon="mdi-minus"
          variant="flat"
          @click="openCreateDialog"
        >Удалить</v-btn>
      </v-card-title>

      <v-data-table
        v-model="selectedMembers"
        :headers="headers"
        item-value="id_fm"
        :items="members"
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
            @click="deleteMemberSingle(item.id_fm)"
          />
        </template></v-data-table>
    </v-card>

    <v-dialog v-model="dialog" max-width="400px">
      <v-card>
        <v-card-title>{{ isEditing ? 'Редактировать члена семьи' : 'Новый член семьи' }}</v-card-title>

        <v-card-text>
          <v-text-field v-model="name" label="Имя" required />
        </v-card-text>

        <v-card-actions>
          <v-spacer />
          <v-btn color="red" variant="text" @click="dialog = false">Отмена</v-btn>
          <v-btn color="green" variant="text" @click="saveMember">Сохранить</v-btn>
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
  const name = ref('')
  const members = ref<any[]>([])
  const selectedMembers = ref<number[]>([])

  const headers = [
    { title: 'ID', key: 'id_fm' },
    { title: 'Имя', key: 'name' },
    { title: 'Действие', key: 'actions', sortable: false },
  ]

  onMounted(loadMembers)

  async function loadMembers () {
    const res = await db.query('SELECT * FROM family_member ORDER BY id_fm ASC')
    members.value = res.rows
  }

  function openCreateDialog () {
    isEditing.value = false
    currentId.value = null
    name.value = ''
    dialog.value = true
  }

  function openEditDialog (item: any) {
    isEditing.value = true
    currentId.value = item.id_fm
    name.value = item.name
    dialog.value = true
  }

  // Наша компактная функция сохранения через тернарный оператор
  async function saveMember () {
    if (!name.value.trim()) return

    await (isEditing.value && currentId.value !== null
      ? db.query('UPDATE family_member SET name = $1 WHERE id_fm = $2', [name.value.trim(), currentId.value])
      : db.query('INSERT INTO family_member (name) VALUES ($1)', [name.value.trim()]))

    name.value = ''
    dialog.value = false
    await loadMembers()
  }

  async function deleteMemberSingle (id: number) {
    if (confirm('Удалить этого члена семьи?')) {
      await db.query('DELETE FROM family_member WHERE id_fm = $1', [id])
      selectedMembers.value = selectedMembers.value.filter(itemId => itemId !== id)
      await loadMembers()
    }
  }

  async function deleteSelectedMembers () {
    if (confirm(`Удалить выбранных членов семьи (${selectedMembers.value.length} шт.)?`)) {
      const idsString = selectedMembers.value.join(',')
      await db.query(`DELETE FROM family_member WHERE id_fm IN (${idsString})`)
      selectedMembers.value = []
      await loadMembers()
    }
  }
</script>
