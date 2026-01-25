<template>
  <q-layout view="hHh Lpr lFf">
    <q-header bordered class="bg-primary text-white">
      <q-toolbar>
        <q-btn flat dense round icon="menu" @click="drawerOpen = !drawerOpen" />

        <q-toolbar-title class="row items-center q-gutter-sm">
          <q-avatar>
            <span class="material-icons">desktop_windows</span>
          </q-avatar>
          <span class="iceberg-regular">PartWishlister</span>
        </q-toolbar-title>

        <template v-if="!isLoggedIn">
          <q-btn
            outline
            color="white"
            label="Login"
            @click="showLogin = true"
            class="q-ml-md hover-btn"
          />
          <q-btn
            outline
            color="white"
            label="Register"
            @click="showRegister = true"
            class="q-ml-md hover-btn"
          />
        </template>

        <template v-else>
          <q-btn
            outline
            color="white"
            :label="`Logged in: ${loggedUser?.username}`"
            class="q-ml-md"
          />
          <q-btn outline color="negative" label="Logout" class="q-ml-sm" @click="logout" />
        </template>
      </q-toolbar>
    </q-header>

    <q-drawer v-model="drawerOpen" side="left" bordered>
      <q-list padding>
        <q-item clickable v-ripple to="/">
          <q-item-section avatar>
            <q-icon name="home" />
          </q-item-section>
          <q-item-section>Home</q-item-section>
        </q-item>

        <q-item clickable v-ripple to="/partW">
          <q-item-section avatar>
            <q-icon name="add" />
          </q-item-section>
          <q-item-section>New Part</q-item-section>
        </q-item>

        <q-item clickable v-ripple to="/PCwishlist">
          <q-item-section avatar>
            <q-icon name="favorite" />
          </q-item-section>
          <q-item-section>Wishlist</q-item-section>
        </q-item>
      </q-list>
    </q-drawer>

    <q-page-container>
      <router-view />
    </q-page-container>

    <!-- LOGIN POPUP -->
    <q-dialog v-model="showLogin">
      <q-card style="width: 350px">
        <q-card-section class="text-h6">Login</q-card-section>

        <q-card-section>
          <q-input v-model="username" label="Username" dense />
          <q-input v-model="password" label="Password" type="password" dense class="q-mt-sm" />
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Cancel" v-close-popup />
          <q-btn color="primary" label="Login" :loading="loading" @click="login" />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- REGISTER POPUP -->
    <q-dialog v-model="showRegister">
      <q-card style="width: 350px">
        <q-card-section class="text-h6">Register</q-card-section>

        <q-card-section>
          <q-input v-model="regUsername" label="Username" dense />
          <q-input v-model="regPassword" label="Password" type="password" dense class="q-mt-sm" />
          <q-input
            v-model="regConfirm"
            label="Confirm Password"
            type="password"
            dense
            class="q-mt-sm"
          />
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Cancel" v-close-popup />
          <q-btn color="primary" label="Register" :loading="regLoading" @click="register" />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-layout>
</template>

<script setup>
import { ref } from 'vue'
import axios from 'axios'
import { LocalStorage } from 'quasar'
import { useRouter } from 'vue-router'

const router = useRouter()

// Drawer state
const drawerOpen = ref(false)

// Popup states
const showLogin = ref(false)
const showRegister = ref(false)

// Login form
const username = ref('')
const password = ref('')
const loading = ref(false)

// Register form
const regUsername = ref('')
const regPassword = ref('')
const regConfirm = ref('')
const regLoading = ref(false)

// Auth state (shared via LocalStorage)
const loggedUser = ref(LocalStorage.getItem('user') || null)
const isLoggedIn = ref(!!loggedUser.value)

// ----------------------
// LOGIN
// ----------------------
const login = async () => {
  if (!username.value || !password.value) {
    alert('Enter username and password!')
    return
  }

  loading.value = true
  try {
    const res = await axios.post('http://localhost:3000/login', {
      username: username.value,
      password: password.value,
    })

    // expects: res.data.user = { id, username }
    loggedUser.value = res.data.user
    isLoggedIn.value = true

    // ✅ Persist for other pages (PCwishlist / partW)
    LocalStorage.set('user', res.data.user)

    showLogin.value = false
    alert('Logged in as ' + loggedUser.value.username)

    // Clear fields
    username.value = ''
    password.value = ''

    // Optional: take user to wishlist page
    router.push('/PCwishlist')
  } catch (err) {
    alert(err.response?.data || 'Login failed')
  } finally {
    loading.value = false
  }
}

// ----------------------
// REGISTER
// ----------------------
const register = async () => {
  if (!regUsername.value || !regPassword.value || !regConfirm.value) {
    alert('Fill all fields!')
    return
  }
  if (regPassword.value !== regConfirm.value) {
    alert('Passwords do not match!')
    return
  }

  regLoading.value = true
  try {
    await axios.post('http://localhost:3000/register', {
      username: regUsername.value,
      password: regPassword.value,
    })

    alert('Registered successfully!')
    showRegister.value = false

    regUsername.value = ''
    regPassword.value = ''
    regConfirm.value = ''
  } catch (err) {
    alert(err.response?.data || 'Registration failed')
  } finally {
    regLoading.value = false
  }
}

// ----------------------
// LOGOUT
// ----------------------
const logout = () => {
  isLoggedIn.value = false
  loggedUser.value = null

  // ✅ Clear persisted user
  LocalStorage.remove('user')

  alert('Logged out')
  router.push('/') // ✅ clean routing (no full reload)
}
</script>
