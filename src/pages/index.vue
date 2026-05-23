<template>
  <v-row class="rrooww">
    <v-col cols="3">
      <v-card class="mama" :class="{ 'no-hover':overlayMama }" variant="outlined">
        <v-card-item>
          <div>
            <div class="txtverh" />

            <div class="txtmain">
              Мама
            </div>

            <div class="txtsmall" />
          </div>
        </v-card-item>

        <v-card-actions>
          <v-btn class="btnn" @click="overlayMama = true">
            Информация
          </v-btn>

          <v-overlay v-model="overlayMama" class="ovrll" contained>
            <v-btn @click="overlayMama = false">
              ХРАНИТЕЛЬНИЦА ДОМА
            </v-btn>
          </v-overlay>
        </v-card-actions>
      </v-card>

      <v-card class="papa" :class="{ 'no-hover':overlayPapa }" variant="outlined">
        <v-card-item>
          <div>
            <div class="txtverh" />

            <div class="txtmain">
              Папа
            </div>

            <div class="txtsmall" />
          </div>
        </v-card-item>

        <v-card-actions>
          <v-btn class="btnn" @click="overlayPapa = true">
            Информация
          </v-btn>

          <v-overlay v-model="overlayPapa" class="ovrll" contained>
            <v-btn @click="overlayPapa = false">
              РАБОТЯГА
            </v-btn>
          </v-overlay>
        </v-card-actions>
      </v-card>

      <v-card class="do4" :class="{ 'no-hover':overlayDo4 }" variant="outlined">
        <v-card-item>
          <div>
            <div class="txtverh" />

            <div class="txtmain">
              Дочь
            </div>

            <div class="txtsmall" />
          </div>
        </v-card-item>

        <v-card-actions>
          <v-btn class="btnn" @click="overlayDo4 = true">
            Информация
          </v-btn>

          <v-overlay v-model="overlayDo4" class="ovrll" contained>
            <v-btn @click="overlayDo4 = false">
              ЕЩЁ МАЛЕНЬКАЯ
            </v-btn>
          </v-overlay>
        </v-card-actions>
      </v-card>
    </v-col>
  </v-row>
</template>

<script setup>
  import { ref } from 'vue'

  const overlayMama = ref(false)
  const overlayPapa = ref(false)
  const overlayDo4 = ref(false)

</script>

<style>

.rrooww {
  justify-content: center;
  margin: 30px;
}

.mama, .papa {
  margin-bottom: 50px !important;
}
.mama, .papa, .do4 {
  margin: 0 auto;
  color: #00ff37;
}

.mama:not(.no-hover):hover {
  background: #00ff37 !important;
  color: #212121 !important;
  transform: translateY(-4px);
  box-shadow: 0 8px 20px #00ff37;
}

.papa:not(.no-hover):hover {
  background: #00ff37 !important;
  color: #212121 !important;
  transform: translateY(-4px);
  box-shadow: 0 8px 20px #00ff37;
}

.do4:not(.no-hover):hover {
  background: #00ff37 !important;
  color: #212121 !important;
  transform: translateY(-4px);
  box-shadow: 0 8px 20px #00ff37;
}

.txtverh {

  margin-top: 8px;
  margin-bottom: 12px;
  text-transform: uppercase;
}

.txtmain {
  margin-bottom: 4px;
  font-size: 50px;
  text-align: center;
}

.txtsmall {
  font-size: 0.875rem;
}

.btnn {
  font-size: 15px;
  color: white;
}

.btnn:hover {
  background-color: #21212128;
  color: #212121;
}

.ovrll {
  align-items: center;
  justify-content: center;
  background-color: #161616e8;
}
</style>
