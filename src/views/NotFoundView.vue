<script setup>
import { ShoppingBag, ArrowLeft } from 'lucide-vue-next'
</script>

<template>
  <div class="min-h-[70vh] flex items-center justify-center px-4 py-16">
    <div class="text-center space-y-5 max-w-md">
      <div class="w-16 h-16 rounded-3xl bg-brand-50 text-brand-600 flex items-center justify-center mx-auto">
        <ShoppingBag class="w-8 h-8" />
      </div>
      <span class="text-xs font-black uppercase tracking-widest text-brand-600 bg-brand-50 px-3 py-1 rounded-full border border-brand-200">
        Error 404
      </span>
      <h1 class="text-3xl font-black text-surface-950 tracking-tight">Page Not Found</h1>
      <p class="text-xs text-surface-500 leading-relaxed">
        The page or product link you followed may have been updated, archived, or moved to another category.
      </p>
      <div class="pt-2">
        <router-link
          to="/"
          class="inline-flex items-center gap-2 px-6 py-3 bg-surface-900 hover:bg-brand-600 text-white rounded-xl text-xs font-bold transition shadow-sm"
        >
          <ArrowLeft class="w-4 h-4" />
          <span>Back to Home</span>
        </router-link>
      </div>
    </div>
  </div>
</template>
