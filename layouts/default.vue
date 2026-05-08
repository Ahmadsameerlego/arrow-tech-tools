<script setup lang="ts">
const { locale, locales } = useI18n()
const switchLocalePath = useSwitchLocalePath()
const config = useRuntimeConfig()
const { isRTL } = useIsRTL()

useHead({
  htmlAttrs: {
    dir: isRTL.value ? 'rtl' : 'ltr',
    lang: locale.value
  }
})

const navLinks = [
  { name: 'common.home', path: '/' },
  { name: 'common.tools', path: '/tools' },
]

const whatsappUrl = computed(() => {
  return `https://wa.me/${config.public.whatsappNumber}`
})
</script>

<template>
  <div class="min-h-screen flex flex-col font-sans">
    <!-- Navigation -->
    <header class="sticky top-0 z-50 glass-card mx-4 mt-4 px-6 py-4 flex items-center justify-between">
      <NuxtLink :to="localePath('/')" class="flex items-center gap-2 group">
        <div class="w-10 h-10 bg-gradient-to-br from-indigo-500 to-cyan-400 rounded-lg flex items-center justify-center group-hover:rotate-12 transition-transform">
          <LucideArrowUpRight class="text-white w-6 h-6" />
        </div>
        <span class="text-xl font-bold text-gradient">{{ $t('common.brand_name') }}</span>
      </NuxtLink>

      <nav class="hidden md:flex items-center gap-8">
        <NuxtLink 
          v-for="link in navLinks" 
          :key="link.path" 
          :to="localePath(link.path)"
          class="text-sm font-medium text-white/70 hover:text-cyan-400 transition-colors"
          active-class="text-cyan-400"
        >
          {{ $t(link.name) }}
        </NuxtLink>
      </nav>

      <div class="flex items-center gap-4">
        <!-- Language Switcher -->
        <NuxtLink
          v-for="loc in locales"
          v-show="loc.code !== locale"
          :key="loc.code"
          :to="switchLocalePath(loc.code)"
          class="text-sm font-bold px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 transition-all border border-white/10"
        >
          {{ loc.name }}
        </NuxtLink>

        <a :href="whatsappUrl" target="_blank" class="hidden sm:flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 px-6 py-2.5 rounded-full font-semibold transition-all shadow-lg shadow-indigo-500/20">
          <LucidePhone class="w-4 h-4" />
          <span>{{ $t('common.contact') }}</span>
        </a>
      </div>
    </header>

    <main class="flex-grow pt-8 pb-20">
      <slot />
    </main>

    <!-- Footer -->
    <footer class="mt-auto border-t border-white/5 bg-black/40 backdrop-blur-sm py-12 px-6">
      <div class="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12">
        <div>
          <NuxtLink :to="localePath('/')" class="text-2xl font-bold text-gradient mb-4 block">
            {{ $t('common.brand_name') }}
          </NuxtLink>
          <p class="text-white/50 leading-relaxed max-w-sm">
            {{ $t('home.hero.subtitle') }}
          </p>
        </div>
        <div>
          <h4 class="font-bold mb-6">{{ $t('common.tools') }}</h4>
          <ul class="space-y-4">
            <li><NuxtLink :to="localePath('/tools/returns-loss-calculator')" class="text-white/40 hover:text-cyan-400">{{ $t('tools.returns.title') }}</NuxtLink></li>
            <li><NuxtLink :to="localePath('/tools/real-profit-calculator')" class="text-white/40 hover:text-cyan-400">{{ $t('tools.profit.title') }}</NuxtLink></li>
            <li><NuxtLink :to="localePath('/tools/growth-bottleneck-detector')" class="text-white/40 hover:text-cyan-400">{{ $t('tools.bottleneck.title') }}</NuxtLink></li>
          </ul>
        </div>
        <div>
          <h4 class="font-bold mb-6">{{ $t('common.contact') }}</h4>
          <a :href="whatsappUrl" class="flex items-center gap-3 text-white/40 hover:text-indigo-400 transition-colors">
            <LucideMessageSquare class="w-5 h-5" />
            <span>{{ $t('common.support_wa') }}</span>
          </a>
        </div>
      </div>
      <div class="max-w-7xl mx-auto mt-12 pt-8 border-t border-white/5 text-center text-white/30 text-sm">
        &copy; {{ new Date().getFullYear() }} {{ $t('common.brand_name') }}. {{ $t('common.rights_reserved') }}
      </div>
    </footer>

    <!-- Floating WhatsApp Button -->
    <a 
      :href="whatsappUrl" 
      target="_blank" 
      class="fixed bottom-8 right-8 z-50 w-16 h-16 bg-[#25D366] rounded-full flex items-center justify-center shadow-2xl hover:scale-110 active:scale-95 transition-all shadow-green-500/40 group"
    >
      <LucideMessageCircle class="text-white w-8 h-8" />
      <span class="absolute right-full mr-4 bg-white text-black px-4 py-2 rounded-lg text-sm font-bold opacity-0 group-hover:opacity-100 pointer-events-none transition-all whitespace-nowrap">
        {{ $t('common.talk_to_us') }}
      </span>
    </a>
  </div>
</template>

<style scoped>
.router-link-active {
  @apply text-cyan-400;
}
</style>
