<script setup>
import { Store, ShieldCheck, TrendingUp, PackageCheck, ArrowLeft } from 'lucide-vue-next'

defineProps({
  heading: {
    type: String,
    default: 'Sell smarter with HACKIT Seller Hub',
  },
  subheading: {
    type: String,
    default: 'Manage inventory, track real-time revenue, and fulfill customer orders from one unified workspace.',
  },
})
</script>

<template>
  <div class="min-h-screen grid lg:grid-cols-12 bg-surface-50">
    <!-- Left Visual Showcase Panel -->
    <div class="hidden lg:flex lg:col-span-5 xl:col-span-5 relative overflow-hidden bg-slate-950 text-white p-10 xl:p-12 flex-col justify-between">
      <div class="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(99,102,241,0.28),transparent_45%),radial-gradient(circle_at_80%_80%,rgba(16,185,129,0.16),transparent_45%)] pointer-events-none"></div>
      <div class="absolute inset-0 opacity-[0.06] bg-[linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] bg-[size:36px_36px] pointer-events-none"></div>

      <div class="relative z-10 flex items-center justify-between">
        <router-link to="/" class="flex items-center gap-3 group">
          <div class="w-11 h-11 rounded-2xl bg-gradient-to-br from-brand-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-brand-500/30 group-hover:scale-105 transition-transform">
            <Store class="w-5 h-5 text-white" />
          </div>
          <div>
            <div class="text-lg font-extrabold tracking-tight flex items-center gap-1.5">
              HACKIT <span class="text-brand-400">Seller</span>
            </div>
            <p class="text-[11px] uppercase tracking-widest text-slate-400 font-semibold">
              Vendor Portal
            </p>
          </div>
        </router-link>

        <router-link
          to="/"
          class="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition"
        >
          <ArrowLeft class="w-3.5 h-3.5" />
          <span>Back to Storefront</span>
        </router-link>
      </div>

      <div class="relative z-10 space-y-8 my-auto py-8">
        <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-500/15 border border-brand-400/30 text-brand-300 text-xs font-semibold">
          <ShieldCheck class="w-4 h-4" />
          <span>Built for modern multi-vendor commerce</span>
        </div>

        <div class="space-y-3">
          <h1 class="text-3xl xl:text-4xl font-extrabold tracking-tight leading-tight text-white">
            {{ heading }}
          </h1>
          <p class="text-sm xl:text-base text-slate-300 leading-relaxed max-w-md">
            {{ subheading }}
          </p>
        </div>

        <div class="grid gap-3.5 max-w-md">
          <div class="flex items-start gap-3.5 p-4 rounded-2xl bg-white/[0.04] border border-white/10 backdrop-blur-sm">
            <div class="w-9 h-9 rounded-xl bg-brand-500/20 text-brand-300 flex items-center justify-center flex-shrink-0">
              <TrendingUp class="w-4 h-4" />
            </div>
            <div>
              <h3 class="text-sm font-bold text-white">Live Revenue & Stock Insights</h3>
              <p class="text-xs text-slate-400 mt-0.5">Track paid orders, daily earnings trends, and low-stock alerts instantly.</p>
            </div>
          </div>

          <div class="flex items-start gap-3.5 p-4 rounded-2xl bg-white/[0.04] border border-white/10 backdrop-blur-sm">
            <div class="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center flex-shrink-0">
              <PackageCheck class="w-4 h-4" />
            </div>
            <div>
              <h3 class="text-sm font-bold text-white">Streamlined Order Fulfillment</h3>
              <p class="text-xs text-slate-400 mt-0.5">Confirm, pack, attach carrier tracking numbers, and deliver seamlessly.</p>
            </div>
          </div>
        </div>
      </div>

      <div class="relative z-10 flex items-center justify-between text-xs text-slate-500 border-t border-white/10 pt-5">
        <span>HACKIT Marketplace Platform</span>
        <span>Encrypted Payouts & Role-Scoped Access</span>
      </div>
    </div>

    <!-- Right Form Content -->
    <div class="lg:col-span-7 flex flex-col justify-center px-5 py-10 sm:px-10 lg:px-16">
      <div class="w-full max-w-xl mx-auto">
        <div class="flex items-center justify-between mb-8 lg:hidden">
          <router-link to="/" class="flex items-center gap-2.5">
            <div class="w-9 h-9 rounded-xl bg-brand-600 text-white flex items-center justify-center">
              <Store class="w-4 h-4" />
            </div>
            <span class="font-extrabold text-surface-900">HACKIT Seller</span>
          </router-link>
          <router-link to="/" class="text-xs font-semibold text-surface-500 hover:text-surface-900">
            Storefront →
          </router-link>
        </div>

        <slot></slot>
      </div>
    </div>
  </div>
</template>
