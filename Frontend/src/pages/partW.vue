<template>
  <q-page class="flex flex-center q-pa-xl bg-image">
    <q-card class="fill-card q-pa-lg" style="width: 60%">
      <q-card-section>
        <div class="iceberg-regular text-h4 text-center">Add PC Part</div>
      </q-card-section>

      <q-separator />

      <!-- If not logged in -->
      <q-card-section v-if="!user" class="text-center text-grey">
        <q-icon name="lock" size="64px" />
        <div class="text-subtitle1 q-mt-md">Please log in to add parts.</div>
      </q-card-section>

      <!-- Logged in form -->
      <q-card-section v-else>
        <q-form @submit.prevent="submitPart" class="q-gutter-md">
          <q-input
            v-model="form.name"
            label="Part Name"
            outlined
            dense
            :rules="[(val) => !!val || 'Name is required']"
          />

          <q-select
            v-model="form.category"
            label="Category"
            outlined
            dense
            :options="categories"
            :rules="[(val) => !!val || 'Category is required']"
          />

          <q-select
            v-if="showBrand"
            v-model="form.brand"
            label="Brand"
            outlined
            dense
            :options="brandOptions"
            :rules="[(val) => !!val || 'Brand is required']"
          />

          <q-input
            v-model.number="form.price"
            label="Price (€)"
            type="number"
            outlined
            dense
            prefix="€"
          />

          <q-input v-model="form.url" label="Store / Product URL" outlined dense type="url" />

          <q-input v-model="form.notes" label="Notes" outlined dense type="textarea" autogrow />

          <div class="row justify-end q-gutter-sm">
            <q-btn label="Add Part" type="submit" color="primary" unelevated />
          </div>
        </q-form>
      </q-card-section>
    </q-card>
  </q-page>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import axios from 'axios'
import { LocalStorage } from 'quasar'

// Logged-in user from LocalStorage
const user = ref(LocalStorage.getItem('user') || null)

onMounted(() => {
  if (!user.value) {
    // optional redirect (or just show lock message)
    // router.push('/')
  }
})

const categories = [
  'CPU',
  'GPU',
  'Motherboard',
  'RAM',
  'Storage',
  'Power Supply',
  'Case',
  'Cooling',
  'Other',
]

const cpuBrands = ['Intel', 'AMD']
const gpuBrands = ['NVIDIA', 'AMD', 'Intel']
const moboBrands = ['Asrock', 'Asus', 'Gigabyte', 'MSI', 'Other']
const ramBrands = ['Kingston', 'Samsung', 'G.skill', 'Corsair', 'Crucial', 'Other']
const storageBrands = ['WD', 'Samsung', 'ADATA', 'Seagate', 'Crucial', 'Other']
const powerSupplyBrands = ['Corsair', 'EVGA', 'Fractal Design', 'Seasonic', 'Other']
const caseBrands = ['Fractal Design', 'NZXT', 'Cooler Master', 'Lian Li', 'Other']
const coolingBrands = ['Noctua', 'Corsair', 'NZXT', 'Arctic', 'Other']

const form = ref({
  name: '',
  category: null,
  brand: null,
  price: null,
  url: '',
  notes: '',
})

const showBrand = computed(() => {
  return [
    'CPU',
    'GPU',
    'Motherboard',
    'RAM',
    'Storage',
    'Power Supply',
    'Case',
    'Cooling',
  ].includes(form.value.category)
})

const brandOptions = computed(() => {
  if (form.value.category === 'CPU') return cpuBrands
  if (form.value.category === 'GPU') return gpuBrands
  if (form.value.category === 'Motherboard') return moboBrands
  if (form.value.category === 'RAM') return ramBrands
  if (form.value.category === 'Storage') return storageBrands
  if (form.value.category === 'Power Supply') return powerSupplyBrands
  if (form.value.category === 'Case') return caseBrands
  if (form.value.category === 'Cooling') return coolingBrands
  return []
})

watch(
  () => form.value.category,
  () => {
    form.value.brand = null
  },
)

const resetForm = () => {
  form.value = {
    name: '',
    category: null,
    brand: null,
    price: null,
    url: '',
    notes: '',
  }
}

const submitPart = async () => {
  if (!user.value?.id) {
    alert('You must be logged in.')
    return
  }

  if (!form.value.name || !form.value.category) {
    alert('Name and category are required!')
    return
  }

  try {
    const res = await axios.post('http://localhost:3000/addPart', {
      user_id: user.value.id, // ✅ real logged-in user id
      part_name: form.value.name,
      part_category: form.value.category,
      part_brand: form.value.brand,
      part_price: form.value.price,
      part_url: form.value.url,
      part_notes: form.value.notes,
    })

    if (res.data.success) {
      alert('Part added successfully!')
      resetForm()

      // optional: go to wishlist after adding
      // router.push('/PCwishlist')
    } else {
      alert('Error adding part')
    }
  } catch (err) {
    console.error('Failed to submit part:', err)
    alert(err.response?.data || 'Error submitting part.')
  }
}
</script>
