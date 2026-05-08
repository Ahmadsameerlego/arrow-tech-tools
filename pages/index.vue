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
  LucideArrowRight,
  LucideArrowLeft
} from 'lucide-vue-next'

const { isRTL } = useIsRTL()

const tools = [
  {
    id: 'returns-loss-calculator',
    name: 'Returns Loss Calculator',
    description: 'Calculate the true cost of returns and failed deliveries.',
    icon: LucideTrendingDown,
    color: 'indigo'
  },
  {
    id: 'crm-readiness-test',
    name: 'CRM Readiness Test',
    description: 'Find out if your business is ready for a CRM system.',
    icon: LucideClipboardCheck,
    color: 'cyan'
  },
  {
    id: 'order-operations-simulator',
    name: 'Order Operations Simulator',
    description: 'Simulate scaling your operations and detect bottlenecks.',
    icon: LucideActivity,
    color: 'purple'
  },
  {
    id: 'real-profit-calculator',
    name: 'Real Profit Calculator',
    description: 'Reveal your actual net profit after all hidden costs.',
    icon: LucideBarChart3,
    color: 'emerald'
  },
  {
    id: 'customer-ltv-calculator',
    name: 'Customer LTV Calculator',
    description: 'Calculate Lifetime Value and safe acquisition costs.',
    icon: LucideUsers,
    color: 'blue'
  },
  {
    id: 'whatsapp-chaos-score',
    name: 'WhatsApp Chaos Score',
    description: 'Measure the efficiency of your WhatsApp-only operations.',
    icon: LucideMessageSquare,
    color: 'green'
  }
]
</script>

<template>
  <div>
    <!-- Hero Section -->
    <section class="relative pt-20 pb-32 overflow-hidden">
      <div class="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[1000px] bg-indigo-600/10 rounded-full blur-[120px] -z-10"></div>
      
      <div class="container mx-auto px-6 text-center">
        <div class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-sm font-bold mb-8 animate-in fade-in slide-in-from-top-4">
          <span class="w-2 h-2 bg-indigo-500 rounded-full animate-pulse"></span>
          {{ $t('home.hero.badge') }}
        </div>
        
        <h1 class="text-5xl md:text-7xl font-black mb-8 leading-[1.1]">
          <span class="text-gradient">{{ $t('home.hero.title_1') }}</span> <br>
          {{ $t('home.hero.title_2') }}
        </h1>
        
        <p class="text-xl text-white/50 max-w-3xl mx-auto leading-relaxed mb-12">
          {{ $t('home.hero.subtitle') }}
        </p>
        
        <div class="flex flex-wrap items-center justify-center gap-6">
          <NuxtLink :to="localePath('/tools')" class="px-10 py-5 bg-gradient-to-r from-indigo-600 to-indigo-500 rounded-2xl font-bold text-lg hover:scale-105 transition-all shadow-2xl shadow-indigo-500/40">
            {{ $t('home.cta.button') }}
          </NuxtLink>
          <a href="#tools" class="px-10 py-5 glass-card font-bold text-lg hover:bg-white/10 transition-all">
            {{ $t('home.hero.explore') }}
          </a>
        </div>
      </div>
    </section>

    <!-- Tools Grid -->
    <section id="tools" class="py-32 bg-white/[0.02]">
      <div class="container mx-auto px-6">
        <div class="flex items-end justify-between mb-16">
          <div class="text-right">
            <h2 class="text-4xl font-bold mb-4">{{ $t('home.grid.title') }}</h2>
            <p class="text-white/50 text-lg">{{ $t('home.grid.subtitle') }}</p>
          </div>
          <NuxtLink :to="localePath('/tools')" class="hidden md:flex items-center gap-2 text-cyan-400 font-bold hover:underline">
            {{ $t('home.grid.view_all') }} <LucideArrowRight v-if="!isRTL" class="w-5 h-5" /><LucideArrowLeft v-else class="w-5 h-5" />
          </NuxtLink>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <NuxtLink 
            v-for="tool in tools" 
            :key="tool.id" 
            :to="localePath(`/tools/${tool.id}`)"
            class="group glass-card p-8 hover:bg-white/10 transition-all hover:-translate-y-2 text-right"
          >
            <div :class="[
              'w-14 h-14 rounded-2xl flex items-center justify-center mb-8 border transition-all group-hover:scale-110 ml-auto',
              `bg-${tool.color}-500/10 border-${tool.color}-500/20 text-${tool.color}-400`
            ]">
              <component :is="tool.icon" class="w-7 h-7" />
            </div>
            <h3 class="text-2xl font-bold mb-4 group-hover:text-cyan-400 transition-colors">
              {{ $t(`tools.${tool.id.split('-')[0] === 'returns' ? 'returns' : tool.id.split('-')[0] === 'crm' ? 'crm' : tool.id.split('-')[0] === 'order' ? 'simulator' : tool.id.split('-')[0] === 'real' ? 'profit' : tool.id.split('-')[0] === 'customer' ? 'ltv' : tool.id.split('-')[0] === 'whatsapp' ? 'chaos' : tool.id.split('-')[0] === 'dashboard' ? 'dashboard' : tool.id.split('-')[0] === 'growth' ? 'bottleneck' : tool.id.split('-')[0] === 'hiring' ? 'hiring' : 'fakegrowth'}.title`) }}
            </h3>
            <p class="text-white/40 leading-relaxed mb-8">
              {{ $t(`tools.${tool.id.split('-')[0] === 'returns' ? 'returns' : tool.id.split('-')[0] === 'crm' ? 'crm' : tool.id.split('-')[0] === 'order' ? 'simulator' : tool.id.split('-')[0] === 'real' ? 'profit' : tool.id.split('-')[0] === 'customer' ? 'ltv' : tool.id.split('-')[0] === 'whatsapp' ? 'chaos' : tool.id.split('-')[0] === 'dashboard' ? 'dashboard' : tool.id.split('-')[0] === 'growth' ? 'bottleneck' : tool.id.split('-')[0] === 'hiring' ? 'hiring' : 'fakegrowth'}.subtitle`) }}
            </p>
            <div class="flex items-center gap-2 text-sm font-bold text-white/60 group-hover:text-white transition-colors justify-end">
              {{ $t(`tools.${tool.id.split('-')[0] === 'returns' ? 'returns' : tool.id.split('-')[0] === 'crm' ? 'crm' : tool.id.split('-')[0] === 'order' ? 'simulator' : tool.id.split('-')[0] === 'real' ? 'profit' : tool.id.split('-')[0] === 'customer' ? 'ltv' : tool.id.split('-')[0] === 'whatsapp' ? 'chaos' : tool.id.split('-')[0] === 'dashboard' ? 'dashboard' : tool.id.split('-')[0] === 'growth' ? 'bottleneck' : tool.id.split('-')[0] === 'hiring' ? 'hiring' : 'fakegrowth'}.cta`) }} 
              <LucideArrowRight v-if="!isRTL" class="w-4 h-4" />
              <LucideArrowLeft v-else class="w-4 h-4" />
            </div>
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- CTA Section -->
    <section class="py-32">
      <div class="container mx-auto px-6">
        <div class="glass-card p-12 md:p-20 relative overflow-hidden text-center">
          <div class="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 blur-[100px] -z-10"></div>
          <div class="absolute bottom-0 left-0 w-96 h-96 bg-indigo-500/10 blur-[100px] -z-10"></div>
          
          <h2 class="text-4xl md:text-5xl font-black mb-8">{{ $t('home.cta.title') }}</h2>
          <p class="text-xl text-white/50 max-w-2xl mx-auto mb-12">
            {{ $t('home.cta.subtitle') }}
          </p>
          
          <button class="px-12 py-5 bg-white text-black rounded-2xl font-black text-xl hover:bg-cyan-400 transition-all">
            {{ $t('common.contact') }}
          </button>
        </div>
      </div>
    </section>
  </div>
</template>
