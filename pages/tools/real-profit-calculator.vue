<script setup lang="ts">
import { LucideBarChart3, LucideCalculator, LucideDownload, LucideMessageCircle } from 'lucide-vue-next'

const leadStore = useLeadStore()
const { exportToPDF } = useExporter()
const { isRTL } = useIsRTL()

const showReport = ref(false)
const showLeadForm = ref(false)

const inputs = reactive({
  revenue: 100000,
  adSpend: 30000,
  shippingCosts: 15000,
  returnsLoss: 5000,
  salaries: 10000,
  rent: 3000,
  packaging: 2000,
  other: 5000
})

const results = computed(() => {
  const totalExpenses = Object.values(inputs).reduce((a, b) => a + b, 0) - inputs.revenue
  const netProfit = inputs.revenue - totalExpenses
  const margin = (netProfit / inputs.revenue) * 100
  return { netProfit, totalExpenses, margin }
})

const handleCalculate = () => {
  showLeadForm.value = true
}

const handleLeadSuccess = async () => {
  await leadStore.saveResult({
    toolId: 'real-profit-calculator',
    inputs: { ...inputs },
    results: { ...results.value },
    score: results.value.margin,
    recommendations: [
      isRTL.value 
        ? 'تكلفة الإعلانات بتمثل ' + Math.round((inputs.adSpend / inputs.revenue) * 100) + '% من مبيعاتك. النسبة المثالية لازم تكون أقل من 25%.' 
        : 'Your advertising cost is ' + Math.round((inputs.adSpend / inputs.revenue) * 100) + '% of revenue. Target < 25%.',
      isRTL.value 
        ? 'تقليل نسبة المرتجعات ممكن يوفر لك على الأقل ' + (inputs.returnsLoss * 0.5) + ' جنيه شهرياً.' 
        : 'Optimize return rates to save at least ' + (inputs.returnsLoss * 0.5) + ' EGP monthly.',
      isRTL.value 
        ? 'حاول تعيد التفاوض على أسعار الشحن لتحسين هامش الربح الصافي.' 
        : 'Consider renegotiating shipping rates to improve net margin.'
    ]
  })
  showLeadForm.value = false
  showReport.value = true
}

const chartOptions = computed(() => ({
  chart: { type: 'donut', background: 'transparent' },
  theme: { mode: 'dark' },
  labels: isRTL.value 
    ? ['إعلانات', 'شحن', 'مرتجعات', 'رواتب', 'أخرى'] 
    : ['Ads', 'Shipping', 'Returns', 'Salaries', 'Other'],
  colors: ['#6366f1', '#06b6d4', '#4f46e5', '#8b5cf6', '#10b981'],
  stroke: { show: false }
}))

const chartSeries = computed(() => [
  inputs.adSpend, inputs.shippingCosts, inputs.returnsLoss, inputs.salaries, inputs.other
])
const sendWhatsApp = () => {
  const message = `مرحباً آرو تيك! لقد حسبت أرباحي الحقيقية وكان صافي الربح هو ${results.value.netProfit.toLocaleString()} EGP وهامش الربح هو ${results.value.margin.toFixed(1)}%. أود مناقشة سبل زيادة الربحية.`
  window.open(`https://wa.me/201000000000?text=${encodeURIComponent(message)}`, '_blank')
}
</script>

<template>
  <div class="container mx-auto px-6 max-w-4xl text-right">
    <ToolHeader 
      :title="$t('tools.profit.title')" 
      :subtitle="$t('tools.profit.subtitle')"
      :icon="LucideBarChart3"
    />

    <div v-if="!showReport && !showLeadForm" class="glass-card p-10">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-8 text-right">
        <div class="space-y-6">
          <h3 class="text-xl font-bold mb-4 text-right">{{ isRTL ? 'المبيعات والتكاليف الإعلانية' : 'Sales & Ad Costs' }}</h3>
          <div class="space-y-2">
            <label class="text-sm text-white/50 block text-right">{{ $t('tools.profit.labels.revenue') }}</label>
            <input v-model.number="inputs.revenue" type="number" class="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-indigo-500 transition-colors text-right">
          </div>
          <div class="space-y-2">
            <label class="text-sm text-white/50 block text-right">{{ $t('tools.profit.labels.ad_spend') }}</label>
            <input v-model.number="inputs.adSpend" type="number" class="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-indigo-500 transition-colors text-right">
          </div>
          <div class="space-y-2">
            <label class="text-sm text-white/50 block text-right">{{ $t('tools.profit.labels.shipping') }}</label>
            <input v-model.number="inputs.shippingCosts" type="number" class="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-indigo-500 transition-colors text-right">
          </div>
        </div>
        
        <div class="space-y-6">
          <h3 class="text-xl font-bold mb-4 text-right">{{ isRTL ? 'المصاريف التشغيلية والإدارية' : 'Operating & Admin Expenses' }}</h3>
          <div class="space-y-2">
            <label class="text-sm text-white/50 block text-right">{{ $t('tools.profit.labels.salaries') }}</label>
            <input v-model.number="inputs.salaries" type="number" class="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-indigo-500 transition-colors text-right">
          </div>
          <div class="space-y-2">
            <label class="text-sm text-white/50 block text-right">{{ $t('tools.profit.labels.returns_loss') }}</label>
            <input v-model.number="inputs.returnsLoss" type="number" class="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-indigo-500 transition-colors text-right">
          </div>
          <div class="space-y-2">
            <label class="text-sm text-white/50 block text-right">{{ $t('tools.profit.labels.other') }}</label>
            <input v-model.number="inputs.other" type="number" class="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-indigo-500 transition-colors text-right">
          </div>
        </div>
      </div>

      <button @click="handleCalculate" class="w-full mt-12 py-5 bg-indigo-600 hover:bg-indigo-500 rounded-2xl font-bold text-xl transition-all shadow-xl shadow-indigo-500/20">
        {{ $t('tools.profit.cta') }}
      </button>
    </div>

    <LeadForm v-if="showLeadForm" toolId="real-profit-calculator" :onSuccess="handleLeadSuccess" />

    <div v-if="showReport" id="report-content" class="space-y-8 animate-in fade-in duration-700 text-right">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-8 text-right">
        <div class="glass-card p-8 text-center border-t-4 border-indigo-500">
          <span class="text-white/50 text-sm block mb-2 font-bold uppercase tracking-widest text-center">{{ $t('tools.profit.reports.net_profit') }}</span>
          <span class="text-4xl font-black" :class="results.netProfit > 0 ? 'text-green-400' : 'text-red-400'">
            {{ results.netProfit.toLocaleString() }} EGP
          </span>
        </div>
        <div class="glass-card p-8 text-center border-t-4 border-cyan-500">
          <span class="text-white/50 text-sm block mb-2 font-bold uppercase tracking-widest text-center">{{ $t('tools.profit.reports.margin') }}</span>
          <span class="text-4xl font-black text-cyan-400">{{ results.margin.toFixed(1) }}%</span>
        </div>
        <div class="glass-card p-8 text-center border-t-4 border-purple-500">
          <span class="text-white/50 text-sm block mb-2 font-bold uppercase tracking-widest text-center">{{ $t('tools.profit.reports.total_expenses') }}</span>
          <span class="text-4xl font-black text-purple-400">{{ results.totalExpenses.toLocaleString() }} EGP</span>
        </div>
      </div>

      <div class="glass-card p-10 text-right">
        <h3 class="text-2xl font-bold mb-8 text-right">{{ $t('tools.profit.reports.distribution') }}</h3>
        <div class="h-[400px]">
          <ClientOnly>
            <apexchart type="donut" height="100%" width="100%" :options="chartOptions" :series="chartSeries"></apexchart>
          </ClientOnly>
        </div>
      </div>

      <div class="glass-card p-8 text-right">
        <h3 class="text-2xl font-bold mb-6">{{ $t('tools.profit.reports.recommendations') }}</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div v-for="(rec, i) in leadStore.currentResult?.recommendations" :key="i" class="flex gap-4 p-4 rounded-xl bg-white/5 border border-white/5 hover:border-indigo-500/30 transition-all">
            <div class="w-8 h-8 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0 font-bold">
              {{ i + 1 }}
            </div>
            <p class="text-white/80 leading-relaxed">{{ rec }}</p>
          </div>
        </div>
      </div>

      <div class="flex flex-wrap gap-4 justify-center">
        <button @click="exportToPDF('report-content', 'profit-audit')" class="px-8 py-4 bg-white/10 hover:bg-white/20 rounded-xl font-bold flex items-center gap-2 transition-all">
          <LucideDownload class="w-5 h-5" /> {{ $t('common.download_report') }}
        </button>
        <button @click="sendWhatsApp" class="px-8 py-4 bg-[#25D366] hover:bg-[#1ea952] rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-green-500/20">
          <LucideMessageCircle class="w-5 h-5" /> {{ $t('common.send_whatsapp') }}
        </button>
      </div>
    </div>
  </div>
</template>
