<script setup lang="ts">
import { LucideUsers, LucideTrendingUp, LucideDownload, LucideMessageCircle } from 'lucide-vue-next'

const leadStore = useLeadStore()
const { exportToPDF } = useExporter()

const showReport = ref(false)
const showLeadForm = ref(false)

const inputs = reactive({
  aov: 500,
  purchaseFrequency: 2, // per year
  retentionPeriod: 2, // years
  cac: 150
})

const ltv = computed(() => inputs.aov * inputs.purchaseFrequency * inputs.retentionPeriod)
const ltvCacRatio = computed(() => ltv.value / inputs.cac)

const handleCalculate = () => {
  showLeadForm.value = true
}

const handleLeadSuccess = async () => {
  await leadStore.saveResult({
    toolId: 'customer-ltv-calculator',
    inputs: { ...inputs },
    results: { ltv: ltv.value, ratio: ltvCacRatio.value },
    score: ltvCacRatio.value * 10,
    recommendations: [
      ltvCacRatio.value < 3 ? 'Your CAC is too high relative to LTV. Focus on retention.' : 'Healthy LTV/CAC ratio. You can afford to spend more on acquisition.',
      'Implement a loyalty program to increase purchase frequency by 20%',
      'Use email marketing to extend the retention period.'
    ]
  })
  showLeadForm.value = false
  showReport.value = true
}

const sendWhatsApp = () => {
  const message = `مرحباً آرو تيك! لقد حسبت القيمة الدائمة لعملائي (LTV) وكانت النسبة إلى تكلفة الاستحواذ هي ${ltvCacRatio.value.toFixed(1)}x. أحتاج لاستشارة حول تحسين ولاء العملاء وزيادة الأرباح.`
  window.open(`https://wa.me/201000000000?text=${encodeURIComponent(message)}`, '_blank')
}
</script>

<template>
  <div class="container mx-auto px-6 max-w-4xl text-right">
    <ToolHeader 
      :title="$t('tools.ltv.title')" 
      :subtitle="$t('tools.ltv.subtitle')"
      :icon="LucideUsers"
    />

    <div v-if="!showReport && !showLeadForm" class="glass-card p-10 space-y-8">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-8 text-right">
        <div class="space-y-2">
          <label class="text-sm text-white/50 block">{{ $t('tools.ltv.labels.aov') }}</label>
          <input v-model.number="inputs.aov" type="number" class="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-indigo-500 transition-colors text-right">
        </div>
        <div class="space-y-2">
          <label class="text-sm text-white/50 block">{{ $t('tools.ltv.labels.frequency') }}</label>
          <input v-model.number="inputs.purchaseFrequency" type="number" step="0.1" class="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-indigo-500 transition-colors text-right">
        </div>
        <div class="space-y-2">
          <label class="text-sm text-white/50 block">{{ $t('tools.ltv.labels.period') }}</label>
          <input v-model.number="inputs.retentionPeriod" type="number" step="0.5" class="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-indigo-500 transition-colors text-right">
        </div>
        <div class="space-y-2">
          <label class="text-sm text-white/50 block">{{ $t('tools.ltv.labels.cac') }}</label>
          <input v-model.number="inputs.cac" type="number" class="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-indigo-500 transition-colors text-right">
        </div>
      </div>

      <button @click="handleCalculate" class="w-full py-5 bg-indigo-600 hover:bg-indigo-500 rounded-2xl font-bold text-xl transition-all shadow-xl shadow-indigo-500/20">
        {{ $t('tools.ltv.cta') }}
      </button>
    </div>

    <LeadForm v-if="showLeadForm" toolId="customer-ltv-calculator" :onSuccess="handleLeadSuccess" />

    <div v-if="showReport" id="report-content" class="space-y-8 animate-in fade-in duration-700 text-right">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-8 text-right">
        <div class="glass-card p-10 text-center border-b-4 border-indigo-500">
          <h3 class="text-white/50 mb-2 uppercase text-xs font-bold tracking-widest">{{ $t('tools.ltv.reports.ltv_title') }}</h3>
          <span class="text-6xl font-black text-indigo-400">{{ ltv.toLocaleString() }} EGP</span>
          <p class="text-white/30 mt-4 leading-relaxed">{{ $t('tools.ltv.reports.ltv_desc') }}</p>
        </div>
        <div class="glass-card p-10 text-center border-b-4 border-cyan-500">
          <h3 class="text-white/50 mb-2 uppercase text-xs font-bold tracking-widest">{{ $t('tools.ltv.reports.ratio_title') }}</h3>
          <span class="text-6xl font-black" :class="ltvCacRatio > 3 ? 'text-green-400' : 'text-red-400'">
            {{ ltvCacRatio.toFixed(1) }}x
          </span>
          <p class="text-white/30 mt-4 leading-relaxed">{{ $t('tools.ltv.reports.ratio_desc') }}</p>
        </div>
      </div>

      <div class="glass-card p-8 text-right">
        <h3 class="text-2xl font-bold mb-6">{{ $t('tools.ltv.reports.analysis') }}</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 text-right">
          <div v-for="(rec, i) in leadStore.currentResult?.recommendations" :key="i" class="flex gap-4 p-4 rounded-xl bg-white/5 border border-white/5 hover:border-indigo-500/30 transition-all">
            <div class="w-8 h-8 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0 font-bold">
              {{ i + 1 }}
            </div>
            <p class="text-white/80 leading-relaxed">{{ rec }}</p>
          </div>
        </div>
      </div>

      <div class="flex flex-wrap gap-4 justify-center">
        <button @click="exportToPDF('report-content', 'ltv-audit')" class="px-8 py-4 bg-white/10 hover:bg-white/20 rounded-xl font-bold flex items-center gap-2 transition-all">
          <LucideDownload class="w-5 h-5" /> {{ $t('common.download_report') }}
        </button>
        <button @click="sendWhatsApp" class="px-8 py-4 bg-[#25D366] hover:bg-[#1ea952] rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-green-500/20">
          <LucideMessageCircle class="w-5 h-5" /> {{ $t('common.send_whatsapp') }}
        </button>
      </div>
    </div>
  </div>
</template>
