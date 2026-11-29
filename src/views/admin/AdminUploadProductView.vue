<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useProductStore } from '@/stores/products'
import { useToastStore } from '@/stores/toast'
import {
  PlusCircle,
  Sparkles,
  ShoppingBag,
  Star,
  Check,
  ArrowLeft,
  Image as ImageIcon,
  DollarSign,
  Layers,
  Eye,
  CheckCircle2,
} from 'lucide-vue-next'

const router = useRouter()
const productStore = useProductStore()
const toast = useToastStore()

const form = ref({
  name: '',
  slug: '',
  category: 'Electronics',
  price: '',
  stock: 25,
  image_url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80',
  description: '',
  is_active: true,
})

const formErrors = ref({})
const isSubmitting = ref(false)

const sampleImages = [
  { name: 'Headphones', url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80' },
  { name: 'Smart Watch', url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80' },
  { name: 'Mechanical Keyboard', url: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&q=80' },
  { name: 'Wireless Speaker', url: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?w=800&q=80' },
  { name: 'Gaming Mouse', url: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=800&q=80' },
]

const quickCategories = [
  'Electronics',
  'Audio',
  'Wearables',
  'Gaming',
  'Accessories',
  'Home & Tech',
]

const handleNameChange = () => {
  if (!form.value.slug || form.value.slug.startsWith('auto-')) {
    form.value.slug = form.value.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '')
  }
}

const selectSampleImage = (url) => {
  form.value.image_url = url
}

const handleUploadProduct = async () => {
  formErrors.value = {}
  isSubmitting.value = true

  const payload = {
    name: form.value.name,
    slug: form.value.slug || undefined,
    category: form.value.category,
    price: parseFloat(form.value.price),
    stock: parseInt(form.value.stock, 10),
    image_url: form.value.image_url || undefined,
    description: form.value.description,
    is_active: Boolean(form.value.is_active),
  }

  const result = await productStore.createProduct(payload)

  isSubmitting.value = false

  if (result.success) {
    toast.success(`"${form.value.name}" uploaded successfully!`)
    router.push('/admin/products')
  } else if (result.details) {
    formErrors.value = result.details
  }
}
</script>

<template>
  <div class="max-w-6xl mx-auto space-y-8">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-surface-200 pb-6">
      <div class="space-y-1">
        <router-link
          to="/admin/products"
          class="inline-flex items-center gap-1.5 text-xs font-bold text-surface-500 hover:text-surface-900 transition mb-1"
        >
          <ArrowLeft class="w-3.5 h-3.5" />
          <span>Back to Product Inventory</span>
        </router-link>
        <h1 class="text-3xl font-black text-surface-950 tracking-tight">Upload New Product</h1>
        <p class="text-xs text-surface-500">
          Publish an item to the storefront catalog. The product will be securely associated with your merchant account.
        </p>
      </div>

      <div class="flex items-center gap-2">
        <span class="text-xs font-semibold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200 flex items-center gap-1.5">
          <CheckCircle2 class="w-4 h-4 text-emerald-500" />
          <span>Sanctum Authorization Active</span>
        </span>
      </div>
    </div>

    <!-- Upload Grid: Form + Live Storefront Preview -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <!-- Left Column: Upload Form (7 cols) -->
      <div class="lg:col-span-7 bg-white rounded-3xl border border-surface-200 p-6 sm:p-8 shadow-soft space-y-6">
        <form @submit.prevent="handleUploadProduct" class="space-y-5">
          <!-- Product Title -->
          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-surface-700 mb-1.5">
              Product Title *
            </label>
            <input
              type="text"
              v-model="form.name"
              @input="handleNameChange"
              required
              placeholder="e.g. Acoustic Pro Wireless ANC Headphones"
              class="w-full bg-surface-50 border border-surface-200 rounded-xl px-4 py-2.5 text-xs text-surface-900 font-medium focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
            <p v-if="formErrors.name" class="text-[11px] text-rose-500 mt-1">{{ formErrors.name[0] }}</p>
          </div>

          <!-- Slug & Category -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-bold uppercase tracking-wider text-surface-700 mb-1.5">
                URL Slug
              </label>
              <input
                type="text"
                v-model="form.slug"
                placeholder="auto-generated-slug"
                class="w-full bg-surface-50 border border-surface-200 rounded-xl px-3.5 py-2.5 text-xs text-surface-900 font-mono"
              />
              <p v-if="formErrors.slug" class="text-[11px] text-rose-500 mt-1">{{ formErrors.slug[0] }}</p>
            </div>

            <div>
              <label class="block text-xs font-bold uppercase tracking-wider text-surface-700 mb-1.5">
                Category
              </label>
              <input
                type="text"
                v-model="form.category"
                list="category-options"
                placeholder="Select or enter..."
                class="w-full bg-surface-50 border border-surface-200 rounded-xl px-3.5 py-2.5 text-xs text-surface-900"
              />
              <datalist id="category-options">
                <option v-for="cat in quickCategories" :key="cat" :value="cat" />
              </datalist>
            </div>
          </div>

          <!-- Quick category chips -->
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="text-[11px] text-surface-400 font-medium mr-1">Quick Select:</span>
            <button
              v-for="cat in quickCategories"
              :key="cat"
              type="button"
              @click="form.category = cat"
              class="text-[10px] px-2.5 py-1 rounded-lg border transition font-semibold"
              :class="form.category === cat ? 'bg-brand-50 border-brand-300 text-brand-700' : 'bg-surface-50 border-surface-200 text-surface-600 hover:bg-surface-100'"
            >
              {{ cat }}
            </button>
          </div>

          <!-- Price & Stock -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-bold uppercase tracking-wider text-surface-700 mb-1.5">
                Price ($ USD) *
              </label>
              <div class="relative">
                <span class="text-xs text-surface-400 absolute left-3.5 top-2.5 font-bold">$</span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  v-model="form.price"
                  required
                  placeholder="149.99"
                  class="w-full bg-surface-50 border border-surface-200 rounded-xl pl-8 pr-3.5 py-2.5 text-xs text-surface-900 font-bold font-sans focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                />
              </div>
              <p v-if="formErrors.price" class="text-[11px] text-rose-500 mt-1">{{ formErrors.price[0] }}</p>
            </div>

            <div>
              <label class="block text-xs font-bold uppercase tracking-wider text-surface-700 mb-1.5">
                Available Stock Units
              </label>
              <input
                type="number"
                min="0"
                v-model="form.stock"
                placeholder="25"
                class="w-full bg-surface-50 border border-surface-200 rounded-xl px-3.5 py-2.5 text-xs text-surface-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>
          </div>

          <!-- Image URL -->
          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-surface-700 mb-1.5">
              Product Image URL
            </label>
            <div class="relative">
              <input
                type="url"
                v-model="form.image_url"
                placeholder="https://images.unsplash.com/..."
                class="w-full bg-surface-50 border border-surface-200 rounded-xl pl-9 pr-3.5 py-2.5 text-xs text-surface-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
              <ImageIcon class="w-4 h-4 text-surface-400 absolute left-3 top-3" />
            </div>

            <!-- Preset sample images -->
            <div class="mt-2.5 flex items-center gap-2 overflow-x-auto pb-1">
              <span class="text-[11px] text-surface-400 font-medium whitespace-nowrap">Presets:</span>
              <button
                v-for="sample in sampleImages"
                :key="sample.name"
                type="button"
                @click="selectSampleImage(sample.url)"
                class="text-[10px] px-2 py-0.5 rounded-lg border border-surface-200 bg-surface-50 hover:bg-surface-100 text-surface-600 transition whitespace-nowrap"
              >
                {{ sample.name }}
              </button>
            </div>
          </div>

          <!-- Description -->
          <div>
            <label class="block text-xs font-bold uppercase tracking-wider text-surface-700 mb-1.5">
              Description & Specifications
            </label>
            <textarea
              v-model="form.description"
              rows="4"
              placeholder="Highlight build materials, key features, battery longevity, and compatibility..."
              class="w-full bg-surface-50 border border-surface-200 rounded-xl p-3.5 text-xs text-surface-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 leading-relaxed"
            ></textarea>
          </div>

          <!-- Publish status switch -->
          <div class="p-4 rounded-2xl bg-surface-50 border border-surface-200 flex items-center justify-between">
            <div>
              <span class="text-xs font-bold text-surface-900 block">Instant Storefront Publication</span>
              <span class="text-[11px] text-surface-500">When enabled, buyers can immediately see and purchase this product.</span>
            </div>
            <input
              type="checkbox"
              id="publish_now"
              v-model="form.is_active"
              class="w-5 h-5 text-brand-600 rounded-lg border-surface-300 focus:ring-brand-500 cursor-pointer"
            />
          </div>

          <!-- Submit Buttons -->
          <div class="pt-4 flex items-center justify-end gap-3 border-t border-surface-100">
            <router-link
              to="/admin/products"
              class="px-5 py-3 rounded-xl text-xs font-bold text-surface-600 hover:bg-surface-100 transition"
            >
              Cancel
            </router-link>

            <button
              type="submit"
              :disabled="isSubmitting"
              class="px-6 py-3 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold transition shadow-md shadow-brand-500/25 flex items-center gap-2 disabled:opacity-50"
            >
              <span v-if="isSubmitting" class="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></span>
              <PlusCircle v-if="!isSubmitting" class="w-4 h-4" />
              <span>{{ isSubmitting ? 'Uploading...' : 'Publish Product to Catalog' }}</span>
            </button>
          </div>
        </form>
      </div>

      <!-- Right Column: Live Storefront Card Preview (5 cols) -->
      <div class="lg:col-span-5 space-y-4 sticky top-24">
        <div class="flex items-center gap-2 text-xs font-bold text-surface-600 uppercase tracking-wider">
          <Eye class="w-4 h-4 text-brand-600" />
          <span>Live Storefront Preview</span>
        </div>

        <!-- Simulated Product Card -->
        <div class="bg-white rounded-2xl border border-surface-200 overflow-hidden shadow-elevated p-4 space-y-4">
          <div class="relative aspect-square rounded-xl bg-surface-100 overflow-hidden flex items-center justify-center p-4">
            <img
              :src="form.image_url || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80'"
              :alt="form.name || 'Preview'"
              class="w-full h-full object-cover rounded-lg"
              @error="$event.target.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80'"
            />

            <!-- Category badge -->
            <div class="absolute top-3 left-3">
              <span class="bg-white/95 backdrop-blur-md text-surface-800 text-[10px] font-bold px-2.5 py-1 rounded-lg border border-surface-200/60 shadow-sm">
                {{ form.category || 'General' }}
              </span>
            </div>

            <!-- Stock pill -->
            <div class="absolute top-3 right-3">
              <span class="bg-emerald-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-md shadow-sm">
                {{ form.stock || 0 }} in stock
              </span>
            </div>
          </div>

          <div class="space-y-2">
            <div class="flex items-center gap-1.5">
              <div class="flex items-center text-amber-400">
                <Star class="w-3.5 h-3.5 fill-current" />
                <Star class="w-3.5 h-3.5 fill-current" />
                <Star class="w-3.5 h-3.5 fill-current" />
                <Star class="w-3.5 h-3.5 fill-current" />
                <Star class="w-3.5 h-3.5 fill-current text-surface-200" />
              </div>
              <span class="text-[11px] font-semibold text-surface-400">5.0 (New)</span>
            </div>

            <h3 class="text-sm font-bold text-surface-900 leading-snug">
              {{ form.name || 'Your Product Title Goes Here' }}
            </h3>

            <p class="text-xs text-surface-500 line-clamp-2 leading-relaxed">
              {{ form.description || 'Provide a compelling description that describes your product features and quality.' }}
            </p>

            <div class="pt-3 border-t border-surface-100 flex items-center justify-between">
              <div>
                <span class="text-[10px] uppercase font-bold text-surface-400 block">Price</span>
                <span class="text-lg font-black text-surface-950 font-sans">
                  ${{ parseFloat(form.price || 0).toFixed(2) }}
                </span>
              </div>

              <div class="px-3 py-1.5 bg-surface-900 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm">
                <ShoppingBag class="w-3.5 h-3.5" />
                <span>Add</span>
              </div>
            </div>
          </div>
        </div>

        <p class="text-[11px] text-surface-400 text-center">
          This preview accurately simulates how buyers will browse and view your item in the public storefront.
        </p>
      </div>
    </div>
  </div>
</template>
