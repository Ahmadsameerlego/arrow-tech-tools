<script setup lang="ts">
import { LucideActivity, LucideAlertTriangle, LucideDownload, LucideMessageCircle } from 'lucide-vue-next'

const leadStore = useLeadStore()
const { exportToPDF } = useExporter()
const { isRTL } = useIsRTL()

const showReport = ref(false)
const showLeadForm = ref(false)

const inputs = reactive({
  dailyOrders: 50,
  teamSize: 2,
  manualTracking: 80, // %
  responseTime: 60 // minutes
})

const results = computed(() => {
  const capacity = inputs.teamSize * 30 // orders per day capacity
  const overload = Math.max(0, inputs.dailyOrders - capacity)
  const scalingRisk = Math.min(100, (overload / inputs.dailyOrders) * 100 + (inputs.manualTracking / 2))
  
  return { overload, scalingRisk, capacity }
})

const handleCalculate = () => {
  showLeadForm.value = true
}

const handleLeadSuccess = async () => {
  await leadStore.saveResult({
    toolId: 'order-operations-simulator',
    inputs: { ...inputs },
    results: { ...results.value },
    score: results.value.scalingRisk,
    recommendations: [
      isRTL.value ? 'فريقك حالياً شغال بنسبة استهلاك ' + Math.round((inputs.dailyOrders / results.value.capacity) * 100) + '% من طاقته. أي توسع هيؤدي لانهيار العمليات.' : 'Your team is at ' + Math.round((inputs.dailyOrders / results.value.capacity) * 100) + '% capacity. Scaling will cause collapse.',
      isRTL.value ? 'لازم تقلل نسبة المتابعة اليدوية لأقل من 20% باستخدام أنظمة أتمتة.' : 'Reduce manual tracking to below 20% using automation.',
      isRTL.value ? 'ارفع كفاءة الفريق أو فعل أتمتة المخزن قبل ما ترفع ميزانية الإعلانات.' : 'Increase team efficiency or automate warehouse before scaling ads.'
    ]
  })
  showLeadForm.value = false
  showReport.value = true
}
const sendWhatsApp = () => {
  const message = `مرحباً آرو تيك! لقد أجريت محاكاة للضغط التشغيلي وكانت درجة المخاطر هي ${results.value.scalingRisk}%. أحتاج لاستشارة حول تجهيز عملياتي للتوسع.`
  window.open(`https://wa.me/201000000000?text=${encodeURIComponent(message)}`, '_blank')
}
</script>

<template>
  <div class="container mx-auto px-6 max-w-4xl text-right">
    <ToolHeader 
      :title="$t('tools.ops.title')" 
      :subtitle="$t('tools.ops.subtitle')"
      :icon="LucideActivity"
    />

    <div v-if="!showReport && !showLeadForm" class="glass-card p-10 space-y-8">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-8 text-right">
        <div class="space-y-4">
          <label class="text-sm text-white/50 block">{{ $t('tools.ops.labels.daily_orders') }}</label>
          <input v-model.number="inputs.dailyOrders" type="range" min="10" max="500" step="10" class="w-full accent-indigo-500">
          <div class="text-right font-bold text-indigo-400">{{ inputs.dailyOrders }} {{ isRTL ? 'أوردر / يوم' : 'Orders / Day' }}</div>
        </div>
        <div class="space-y-4">
          <label class="text-sm text-white/50 block">{{ $t('tools.ops.labels.staff_count') }}</label>
          <input v-model.number="inputs.teamSize" type="number" class="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-indigo-500 transition-colors text-right">
        </div>
        <div class="space-y-4 md:col-span-2">
          <label class="text-sm text-white/50 block">{{ $t('tools.ops.labels.manual_work') }}</label>
          <input v-model.number="inputs.manualTracking" type="range" min="0" max="100" class="w-full accent-indigo-500">
          <div class="text-right font-bold text-indigo-400">{{ inputs.manualTracking }}% {{ isRTL ? 'عمل يدوي' : 'Manual Work' }}</div>
          <p class="text-xs text-white/30 text-right">{{ $t('tools.ops.labels.manual_desc') }}</p>
        </div>
      </div>

      <button @click="handleCalculate" class="w-full py-5 bg-indigo-600 hover:bg-indigo-500 rounded-2xl font-bold text-xl transition-all shadow-xl shadow-indigo-500/20">
        {{ $t('tools.ops.cta') }}
      </button>
    </div>

    <LeadForm v-if="showLeadForm" toolId="order-operations-simulator" :onSuccess="handleLeadSuccess" />

    <div v-if="showReport" id="report-content" class="space-y-8 animate-in fade-in duration-700 text-right">
      <div class="glass-card p-12 text-center border-b-8 border-indigo-600">
        <LucideAlertTriangle class="w-16 h-16 text-yellow-500 mx-auto mb-6" />
        <h3 class="text-3xl font-bold mb-4">{{ $t('tools.ops.reports.title') }}: {{ Math.round(results.scalingRisk) }}%</h3>
        
        <div class="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12 text-right">
          <div class="p-6 rounded-2xl bg-white/5 border border-white/10 text-right">
            <span class="text-xs font-bold text-indigo-400 uppercase block mb-2 tracking-widest">{{ $t('tools.ops.reports.capacity') }}</span>
            <p class="text-3xl font-black">{{ results.capacity }} {{ isRTL ? 'أوردر / يوم' : 'Orders / Day' }}</p>
            <p class="text-sm text-white/30 mt-2">{{ isRTL ? 'ده أقصى عدد الفريق يقدر يتعامل معاه بجودة مقبولة.' : 'Maximum capacity for acceptable quality.' }}</p>
          </div>
          <div class="p-6 rounded-2xl bg-white/5 border border-white/10 text-right">
            <span class="text-xs font-bold text-red-400 uppercase block mb-2 tracking-widest">{{ $t('tools.ops.reports.overload') }}</span>
            <p class="text-3xl font-black">{{ results.overload }} {{ isRTL ? 'أوردر / يوم' : 'Orders / Day' }}</p>
            <p class="text-sm text-white/30 mt-2">{{ isRTL ? 'الأوردرات اللي هتتأخر أو يحصل فيها مشاكل بسبب الضغط.' : 'Orders that will be delayed or have issues.' }}</p>
          </div>
        </div>
      </div>

      <div class="glass-card p-8 text-right">
        <h3 class="text-2xl font-bold mb-6">{{ $t('tools.ops.reports.action_plan') }}</h3>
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
        <button @click="exportToPDF('report-content', 'ops-simulation')" class="px-8 py-4 bg-white/10 hover:bg-white/20 rounded-xl font-bold flex items-center gap-2 transition-all">
          <LucideDownload class="w-5 h-5" /> {{ $t('common.download_report') }}
        </button>
        <button @click="sendWhatsApp" class="px-8 py-4 bg-[#25D366] hover:bg-[#1ea952] rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-green-500/20">
          <LucideMessageCircle class="w-5 h-5" /> {{ $t('common.send_whatsapp') }}
        </button>
      </div>
    </div>
  </div>
</template>
