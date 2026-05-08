<script setup lang="ts">
import { LucideBriefcase, LucideDownload, LucideMessageCircle } from 'lucide-vue-next'

const leadStore = useLeadStore()
const { exportToPDF } = useExporter()
const { isRTL } = useIsRTL()

const showReport = ref(false)
const showLeadForm = ref(false)

const inputs = reactive({
  manualEmployees: 5,
  avgSalary: 10000,
  manualTaskHours: 4 // hours per day per employee
})

const wastedCost = computed(() => {
  const hourlyRate = inputs.avgSalary / 160
  return inputs.manualEmployees * (inputs.manualTaskHours * 22) * hourlyRate
})

const handleCalculate = () => {
  showLeadForm.value = true
}

const handleLeadSuccess = async () => {
  await leadStore.saveResult({
    toolId: 'hiring-cost-calculator',
    inputs: { ...inputs },
    results: { wastedCost: wastedCost.value },
    score: (wastedCost.value / (inputs.manualEmployees * inputs.avgSalary)) * 100,
    recommendations: [
      isRTL.value ? 'إنت بتهدر ' + Math.round(wastedCost.value) + ' جنيه شهرياً في مهام يدوية كان ممكن تتأتمت.' : 'You are wasting ' + Math.round(wastedCost.value) + ' EGP monthly on manual tasks.',
      isRTL.value ? 'تقليل وقت المهام اليدوية بنسبة 50% هيوفر لك تكلفة تعيين ' + Math.round(inputs.manualEmployees * 0.5) + ' موظفين جدد.' : 'Reducing manual tasks by 50% would save the cost of ' + Math.round(inputs.manualEmployees * 0.5) + ' employees.',
      isRTL.value ? 'فعل نظام تتبع طلبات آلي لتحرير فريقك للتركيز على المهام اللي بتجيب مبيعات فعلاً.' : 'Implement automated tracking to free up your team for sales-focused tasks.'
    ]
  })
  showLeadForm.value = false
  showReport.value = true
}

const sendWhatsApp = () => {
  const message = `مرحباً آرو تيك! لقد استخدمت حاسبة هدر الرواتب واكتشفت أنني أهدر ${Math.round(wastedCost.value)} EGP شهرياً. أحتاج لاستشارة حول أتمتة عملياتي.`
  window.open(`https://wa.me/201000000000?text=${encodeURIComponent(message)}`, '_blank')
}
</script>

<template>
  <div class="container mx-auto px-6 max-w-4xl text-right">
    <ToolHeader 
      :title="$t('tools.hiring.title')" 
      :subtitle="$t('tools.hiring.subtitle')"
      :icon="LucideBriefcase"
    />

    <div v-if="!showReport && !showLeadForm" class="glass-card p-10 space-y-8">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-8 text-right">
        <div class="space-y-4">
          <label class="text-sm text-white/50 block">{{ $t('tools.hiring.labels.employees') }}</label>
          <input v-model.number="inputs.manualEmployees" type="number" class="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-indigo-500 transition-colors text-right">
        </div>
        <div class="space-y-4">
          <label class="text-sm text-white/50 block">{{ $t('tools.hiring.labels.salary') }}</label>
          <input v-model.number="inputs.avgSalary" type="number" class="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-indigo-500 transition-colors text-right">
        </div>
        <div class="space-y-4 md:col-span-2">
          <label class="text-sm text-white/50 block">{{ $t('tools.hiring.labels.hours_lost') }}</label>
          <input v-model.number="inputs.manualTaskHours" type="range" min="1" max="8" step="0.5" class="w-full accent-indigo-500">
          <div class="text-right font-bold text-indigo-400">{{ inputs.manualTaskHours }} {{ isRTL ? 'ساعة / يوم' : 'Hours / Day' }}</div>
          <p class="text-xs text-white/30 text-right">{{ $t('tools.hiring.labels.hours_desc') }}</p>
        </div>
      </div>

      <button @click="handleCalculate" class="w-full py-5 bg-indigo-600 hover:bg-indigo-500 rounded-2xl font-bold text-xl transition-all shadow-xl shadow-indigo-500/20">
        {{ $t('tools.hiring.cta') }}
      </button>
    </div>

    <LeadForm v-if="showLeadForm" toolId="hiring-cost-calculator" :onSuccess="handleLeadSuccess" />

    <div v-if="showReport" id="report-content" class="space-y-8 animate-in fade-in duration-700 text-right">
      <div class="glass-card p-12 text-center border-b-8 border-indigo-600">
        <h3 class="text-2xl font-black mb-4 uppercase tracking-widest text-white/50">{{ $t('tools.hiring.reports.title') }}</h3>
        <span class="text-7xl font-black text-indigo-500">{{ Math.round(wastedCost).toLocaleString() }} EGP</span>
        <p class="text-white/40 mt-6 text-lg max-w-xl mx-auto leading-relaxed text-center">
          {{ $t('tools.hiring.reports.subtitle') }}
        </p>
      </div>

      <div class="glass-card p-8 text-right">
        <h3 class="text-2xl font-bold mb-6">{{ $t('tools.hiring.reports.action_plan') }}</h3>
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
        <button @click="exportToPDF('report-content', 'salary-audit')" class="px-8 py-4 bg-white/10 hover:bg-white/20 rounded-xl font-bold flex items-center gap-2 transition-all">
          <LucideDownload class="w-5 h-5" /> {{ $t('common.download_report') }}
        </button>
        <button @click="sendWhatsApp" class="px-8 py-4 bg-[#25D366] hover:bg-[#1ea952] rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-green-500/20">
          <LucideMessageCircle class="w-5 h-5" /> {{ $t('common.send_whatsapp') }}
        </button>
      </div>
    </div>
  </div>
</template>
