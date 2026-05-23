<template>
  <v-app>
    <v-navigation-drawer v-model="drawer" location="left" permanent>
      <v-list>
        <v-list-item prepend-icon="mdi-apple-keyboard-shift" title="Главная" to="/" />

        <v-list-item title="Доходы" to="/income">
          <template #prepend>
            <img
              alt="coin"
              class="v-icon"
              src="@/components/svg/coin-svgrepo-com.svg"
              style="width: 30px; height: 30px;"
            >
          </template>
        </v-list-item>

        <v-list-item title="Источники доходов" to="/sources_of_income">
          <template #prepend>
            <img
              alt="coin"
              class="v-icon"
              src="@/components/svg/clipboard-2-svgrepo-com.svg"
              style="width: 30px; height: 30px;"
            >
          </template>
        </v-list-item>

        <v-list-item title="Расходы" to="/expenses">
          <template #prepend>
            <img
              alt="coin"
              class="v-icon"
              src="@/components/svg/coin-receive-svgrepo-com.svg"
              style="width: 30px; height: 30px;"
            >
          </template>
        </v-list-item>

        <v-list-item title="Категории расходов" to="/category_of_expenses">
          <template #prepend>
            <img
              alt="coin"
              class="v-icon"
              src="@/components/svg/clipboard-2-svgrepo-com.svg"
              style="width: 30px; height: 30px;"
            >
          </template>
        </v-list-item>

        <v-list-item title="Детали расходов" to="/details_of_expenses">
          <template #prepend>
            <img
              alt="coin"
              class="v-icon"
              src="@/components/svg/money-svgrepo-com.svg"
              style="width: 30px; height: 30px;"
            >
          </template>
        </v-list-item>

        <v-list-item prepend-icon="mdi-plus" title="Члены семьи" to="/family_member">
          <template #prepend>
            <img
              alt="coin"
              class="v-icon"
              src="@/components/svg/users-svgrepo-com.svg"
              style="width: 30px; height: 30px;"
            >
          </template>
        </v-list-item>
      </v-list>
    </v-navigation-drawer>

    <v-app-bar elevation="1">
      <v-app-bar-nav-icon @click="drawer = !drawer" />
      <v-app-bar-title панель />
    </v-app-bar>

    <v-main>
      <router-view />
    </v-main>
  </v-app>
</template>

<script lang="ts" setup>
  import { ref } from 'vue'
  const drawer = ref(true)
</script>
