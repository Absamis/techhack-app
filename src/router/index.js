import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useVendorAuthStore } from '@/stores/vendorAuth'
import { useAdminAuthStore } from '@/stores/adminAuth'

const routes = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/views/HomeView.vue'),
    meta: { title: 'Home - Premium Modern Marketplace' },
  },
  {
    path: '/products',
    name: 'products',
    component: () => import('@/views/ShopView.vue'),
    meta: { title: 'Shop Products - HACKIT' },
  },
  {
    path: '/products/:id',
    name: 'product-detail',
    component: () => import('@/views/ProductDetailView.vue'),
    meta: { title: 'Product Details - HACKIT' },
  },
  {
    path: '/cart',
    name: 'cart',
    component: () => import('@/views/CartView.vue'),
    meta: { title: 'Your Shopping Cart - HACKIT' },
  },
  {
    path: '/checkout',
    name: 'checkout',
    component: () => import('@/views/CheckoutView.vue'),
    meta: { title: 'Secure Checkout - HACKIT' },
  },
  {
    path: '/wishlist',
    name: 'wishlist',
    component: () => import('@/views/WishlistView.vue'),
    meta: { title: 'Saved Wishlist - HACKIT' },
  },
  {
    path: '/logistics',
    name: 'logistics',
    component: () => import('@/views/CustomerLogisticsView.vue'),
    meta: { title: 'Peearns Delivery & Errands - HACKIT' },
  },
  {
    path: '/logistics/payment-callback',
    name: 'logistics-payment-callback',
    component: () => import('@/views/LogisticsPaymentCallbackView.vue'),
    meta: { title: 'Verify Peearns Payment - HACKIT' },
  },
  {
    path: '/orders',
    name: 'customer-orders',
    component: () => import('@/views/CustomerOrdersView.vue'),
    meta: { title: 'My Orders - HACKIT', requiresAuth: true },
  },
  {
    path: '/profile',
    name: 'customer-profile',
    component: () => import('@/views/CustomerProfileView.vue'),
    meta: { title: 'My Profile - HACKIT', requiresAuth: true },
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/LoginView.vue'),
    meta: { title: 'Sign In - HACKIT', guestOnly: true },
  },
  {
    path: '/register',
    name: 'register',
    component: () => import('@/views/RegisterView.vue'),
    meta: { title: 'Create Account - HACKIT', guestOnly: true },
  },
  {
    path: '/vendor/login',
    name: 'vendor-login',
    component: () => import('@/views/vendor/VendorLoginView.vue'),
    meta: { title: 'Vendor Sign In - HACKIT Seller Hub', vendorGuestOnly: true },
  },
  {
    path: '/vendor/register',
    name: 'vendor-register',
    component: () => import('@/views/vendor/VendorRegisterView.vue'),
    meta: { title: 'Become a Vendor - HACKIT Seller Hub', vendorGuestOnly: true },
  },
  {
    path: '/vendor/forgot-password',
    name: 'vendor-forgot-password',
    component: () => import('@/views/vendor/VendorForgotPasswordView.vue'),
    meta: { title: 'Reset Password - HACKIT Seller Hub', vendorGuestOnly: true },
  },
  {
    path: '/vendor/reset-password',
    name: 'vendor-reset-password',
    component: () => import('@/views/vendor/VendorResetPasswordView.vue'),
    meta: { title: 'Set New Password - HACKIT Seller Hub', vendorGuestOnly: true },
  },
  {
    path: '/vendor',
    component: () => import('@/views/vendor/VendorLayout.vue'),
    meta: { requiresVendorAuth: true },
    children: [
      {
        path: '',
        name: 'vendor-dashboard',
        component: () => import('@/views/vendor/VendorDashboardView.vue'),
        meta: { title: 'Dashboard - HACKIT Seller Hub', requiresVendorAuth: true },
      },
      {
        path: 'products',
        name: 'vendor-products',
        component: () => import('@/views/vendor/VendorProductsView.vue'),
        meta: { title: 'Products - HACKIT Seller Hub', requiresVendorAuth: true },
      },
      {
        path: 'orders',
        name: 'vendor-orders',
        component: () => import('@/views/vendor/VendorOrdersView.vue'),
        meta: { title: 'Orders - HACKIT Seller Hub', requiresVendorAuth: true },
      },
      {
        path: 'logistics',
        name: 'vendor-logistics',
        component: () => import('@/views/vendor/VendorLogisticsView.vue'),
        meta: { title: 'Logistics - HACKIT Seller Hub', requiresVendorAuth: true },
      },
      {
        path: 'profile',
        name: 'vendor-profile',
        component: () => import('@/views/vendor/VendorProfileView.vue'),
        meta: { title: 'Store Settings - HACKIT Seller Hub', requiresVendorAuth: true },
      },
    ],
  },
  {
    path: '/admin/login',
    name: 'admin-login',
    component: () => import('@/views/admin/AdminLoginView.vue'),
    meta: { title: 'Admin Sign In - HACKIT Console', adminGuestOnly: true },
  },
  {
    path: '/admin',
    component: () => import('@/views/admin/AdminLayout.vue'),
    meta: { requiresAdminAuth: true },
    children: [
      {
        path: '',
        name: 'admin-dashboard',
        component: () => import('@/views/admin/AdminDashboardOverview.vue'),
        meta: { title: 'Platform Overview - HACKIT Admin', requiresAdminAuth: true },
      },
      {
        path: 'vendors',
        name: 'admin-vendors',
        component: () => import('@/views/admin/AdminVendorsView.vue'),
        meta: { title: 'Manage Vendors - HACKIT Admin', requiresAdminAuth: true },
      },
      {
        path: 'products',
        name: 'admin-products',
        component: () => import('@/views/admin/AdminProductsView.vue'),
        meta: { title: 'Manage Products - HACKIT Admin', requiresAdminAuth: true },
      },
      {
        path: 'customers',
        name: 'admin-customers',
        component: () => import('@/views/admin/AdminCustomersView.vue'),
        meta: { title: 'Manage Customers - HACKIT Admin', requiresAdminAuth: true },
      },
      {
        path: 'orders',
        name: 'admin-orders',
        component: () => import('@/views/admin/AdminOrdersView.vue'),
        meta: { title: 'Platform Orders - HACKIT Admin', requiresAdminAuth: true },
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/views/NotFoundView.vue'),
    meta: { title: 'Page Not Found - HACKIT' },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    }
    return { top: 0, behavior: 'smooth' }
  },
})

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()
  const vendorAuthStore = useVendorAuthStore()
  const adminAuthStore = useAdminAuthStore()

  document.title = to.meta.title ? `${to.meta.title}` : 'HACKIT Store'

  if (to.meta.requiresAdminAuth && !adminAuthStore.isAuthenticated) {
    return next({
      name: 'admin-login',
      query: { redirect: to.fullPath },
    })
  }

  if (to.meta.adminGuestOnly && adminAuthStore.isAuthenticated) {
    return next({ name: 'admin-dashboard' })
  }

  if (to.meta.requiresVendorAuth && !vendorAuthStore.isAuthenticated) {
    return next({
      name: 'vendor-login',
      query: { redirect: to.fullPath },
    })
  }

  if (to.meta.vendorGuestOnly && vendorAuthStore.isAuthenticated) {
    return next({ name: 'vendor-dashboard' })
  }

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return next({
      name: 'login',
      query: { redirect: to.fullPath },
    })
  }

  if (to.meta.guestOnly && authStore.isAuthenticated) {
    return next({ name: 'home' })
  }

  next()
})

export default router
