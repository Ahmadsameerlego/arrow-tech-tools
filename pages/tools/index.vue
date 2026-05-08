<script setup lang="ts">
import { 
  LucideTrendingDown, 
  LucideClipboardCheck, 
  LucideActivity, 
  LucideBarChart3, 
  LucideUsers, 
  LucideMessageSquare,
  LucideLayoutDashboard,
  LucideTarget,
  LucideBriefcase,
  LucideAlertTriangle,
  LucideArrowRight
} from 'lucide-vue-next'

const tools = [
  { id: 'returns-loss-calculator', key: 'returns', icon: LucideTrendingDown, category: 'operations', color: 'indigo' },
  { id: 'crm-readiness-test', key: 'crm', icon: LucideClipboardCheck, category: 'technology', color: 'cyan' },
  { id: 'order-operations-simulator', key: 'ops', icon: LucideActivity, category: 'scaling', color: 'purple' },
  { id: 'real-profit-calculator', key: 'profit', icon: LucideBarChart3, category: 'finance', color: 'emerald' },
  { id: 'customer-ltv-calculator', key: 'ltv', icon: LucideUsers, category: 'growth', color: 'blue' },
  { id: 'whatsapp-chaos-score', key: 'whatsapp', icon: LucideMessageSquare, category: 'operations', color: 'green' },
  { id: 'dashboard-generator', key: 'dashboard', icon: LucideLayoutDashboard, category: 'data', color: 'orange' },
  { id: 'growth-bottleneck-detector', key: 'bottleneck', icon: LucideTarget, category: 'scaling', color: 'red' },
  { id: 'hiring-cost-calculator', key: 'hiring', icon: LucideBriefcase, category: 'finance', color: 'pink' },
  { id: 'fake-growth-detector', key: 'fake_growth', icon: LucideAlertTriangle, category: 'analysis', color: 'yellow' }
]
</script>

<template>
  <div class="container mx-auto px-6 py-20">
    <div class="mb-20 text-center">
      <h1 class="text-5xl font-black mb-6 text-gradient">{{ $t('home.grid.title') }}</h1>
      <p class="text-xl text-white/50 max-w-2xl mx-auto">
        {{ $t('home.grid.subtitle') }}
      </p>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      <NuxtLink 
        v-for="tool in tools" 
        :key="tool.id" 
        :to="localePath(`/tools/${tool.id}`)"
        class="group glass-card p-10 hover:bg-white/10 transition-all hover:-translate-y-2 border-b-4 text-right"
        :style="{ borderBottomColor: `var(--${tool.color}-500)` }"
      >
        <div class="flex items-start justify-between mb-8">
          <div :class="['w-14 h-14 rounded-2xl flex items-center justify-center bg-white/5 border border-white/10 text-white/80 group-hover:bg-indigo-500 group-hover:text-white transition-all']">
            <component :is="tool.icon" class="w-7 h-7" />
          </div>
          <span class="px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-bold uppercase tracking-widest text-white/40 group-hover:text-cyan-400 transition-colors">
            {{ $t(`common.categories.${tool.category}`) }}
          </span>
        </div>
        
        <h3 class="text-2xl font-bold mb-4 group-hover:text-cyan-400 transition-colors">
          {{ $t(`tools.${tool.key}.title`) }}
        </h3>
        <p class="text-white/40 leading-relaxed mb-8">
          {{ $t(`tools.${tool.key}.subtitle`) }}
        </p>
        
        <div class="flex items-center gap-2 text-sm font-bold text-white/60 group-hover:text-white transition-colors justify-end">
          {{ $t(`tools.${tool.key}.cta`) }} <LucideArrowRight class="w-4 h-4" />
        </div>
      </NuxtLink>
    </div>
  </div>
</template>
