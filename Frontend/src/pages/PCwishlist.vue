<template>
  <q-page class="q-pa-xl bg-image">
    <q-card class="fill-card q-pa-lg" style="width: 100%">
      <q-card-section>
        <div class="column full-width q-gutter-lg">
          <div class="text-h4 text-center iceberg-regular">My PC Wishlist</div>

          <!-- If not logged in -->
          <div v-if="!user" class="text-center text-grey q-mt-xl">
            <q-icon name="lock" size="64px" />
            <div class="text-subtitle1 q-mt-md">Please log in to see your wishlist.</div>
          </div>

          <!-- Logged in UI -->
          <template v-else>
            <q-input
              v-model="searchQuery"
              outlined
              dense
              debounce="300"
              placeholder="Search parts..."
              clearable
              class="q-mb-lg"
              :before="['search']"
            />

            <q-card v-for="part in filteredWishlist" :key="part.id" class="q-pa-md" flat bordered>
              <div class="row items-center justify-between q-col-gutter-md">
                <div class="col">
                  <div class="text-h6">{{ part.name }}</div>
                  <div class="text-caption text-grey">{{ part.category }} · {{ part.brand }}</div>
                  <div v-if="part.notes" class="text-body2 q-mt-sm">{{ part.notes }}</div>
                </div>

                <div class="column items-end q-gutter-sm">
                  <div class="row q-gutter-sm">
                    <q-btn
                      v-if="part.url"
                      icon="open_in_new"
                      round
                      flat
                      :href="part.url"
                      target="_blank"
                    />

                    <!-- ✅ Update button replaces price -->
                    <q-btn icon="edit" round flat color="primary" @click="openUpdateDialog(part)" />

                    <q-btn icon="delete" round flat color="negative" @click="removePart(part.id)" />
                  </div>
                </div>
              </div>
            </q-card>

            <div v-if="filteredWishlist.length === 0" class="text-center text-grey q-mt-xl">
              <q-icon name="inventory_2" size="64px" />
              <div class="text-subtitle1 q-mt-md">No parts match your search</div>
            </div>
          </template>
        </div>
      </q-card-section>
    </q-card>

    <!-- ✅ UPDATE DIALOG -->
    <q-dialog v-model="showUpdate">
      <q-card style="width: 500px; max-width: 95vw">
        <q-card-section class="row items-center justify-between">
          <div class="text-h6">Update Part</div>
          <q-btn icon="close" flat round dense v-close-popup />
        </q-card-section>

        <q-separator />

        <q-card-section class="q-gutter-md">
          <q-input v-model="editForm.name" label="Part Name" outlined dense />
          <q-input v-model="editForm.category" label="Category" outlined dense />
          <q-input v-model="editForm.brand" label="Brand" outlined dense />
          <q-input v-model="editForm.url" label="Product URL" outlined dense />
          <q-input v-model="editForm.notes" label="Notes" type="textarea" outlined dense autogrow />
        </q-card-section>

        <q-separator />

        <q-card-actions align="right">
          <q-btn flat label="Cancel" v-close-popup />
          <q-btn color="primary" label="Save" :loading="savingUpdate" @click="saveUpdate" />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'
import { LocalStorage } from 'quasar'
import { useRouter } from 'vue-router'

const router = useRouter()
const searchQuery = ref('')
const parts = ref([])

const user = ref(LocalStorage.getItem('user') || null)

// ----------------------
// FETCH
// ----------------------
const getParts = async () => {
  if (!user.value?.id) {
    parts.value = []
    return
  }

  try {
    const res = await axios.get(`http://localhost:3000/myParts/${user.value.id}`)
    parts.value = res.data.map((p) => ({
      id: p.part_id, // ✅ primary key
      name: p.part_name,
      category: p.category_part,
      brand: p.category_brand,
      url: p.product_url,
      notes: p.notes,
    }))
  } catch (err) {
    console.error('Failed to fetch parts:', err)
    parts.value = []
  }
}

onMounted(async () => {
  if (!user.value) {
    parts.value = []
    router.push('/')
    return
  }
  await getParts()
})

// ----------------------
// SEARCH FILTER
// ----------------------
const filteredWishlist = computed(() => {
  if (!searchQuery.value) return parts.value
  const q = searchQuery.value.toLowerCase()

  return parts.value.filter(
    (part) =>
      part.name?.toLowerCase().includes(q) ||
      part.category?.toLowerCase().includes(q) ||
      (part.brand && part.brand.toLowerCase().includes(q)) ||
      (part.notes && part.notes.toLowerCase().includes(q)),
  )
})

// ----------------------
// DELETE
// ----------------------
const removePart = async (partId) => {
  if (!user.value) return

  try {
    await axios.delete(`http://localhost:3000/wishlist/${partId}`)
    parts.value = parts.value.filter((p) => p.id !== partId)
  } catch (err) {
    console.error(err)
    alert(err.response?.data || 'Failed to delete part')
  }
}

// ----------------------
// UPDATE (dialog)
// ----------------------
const showUpdate = ref(false)
const savingUpdate = ref(false)
const editingId = ref(null)

const editForm = ref({
  name: '',
  category: '',
  brand: '',
  url: '',
  notes: '',
})

const openUpdateDialog = (part) => {
  editingId.value = part.id
  editForm.value = {
    name: part.name || '',
    category: part.category || '',
    brand: part.brand || '',
    url: part.url || '',
    notes: part.notes || '',
  }
  showUpdate.value = true
}

const saveUpdate = async () => {
  if (!user.value?.id) return
  if (!editingId.value) return

  if (!editForm.value.name) {
    alert('Part name is required.')
    return
  }

  savingUpdate.value = true
  try {
    await axios.put(`http://localhost:3000/wishlist/${editingId.value}`, {
      part_name: editForm.value.name,
      category_part: editForm.value.category,
      category_brand: editForm.value.brand,
      product_url: editForm.value.url,
      notes: editForm.value.notes,
    })

    // ✅ instantly update in UI (no refresh needed)
    const idx = parts.value.findIndex((p) => p.id === editingId.value)
    if (idx !== -1) {
      parts.value[idx] = {
        ...parts.value[idx],
        name: editForm.value.name,
        category: editForm.value.category,
        brand: editForm.value.brand,
        url: editForm.value.url,
        notes: editForm.value.notes,
      }
    }

    showUpdate.value = false
  } catch (err) {
    console.error(err)
    alert(err.response?.data || 'Failed to update part')
  } finally {
    savingUpdate.value = false
  }
}
</script>
