<script setup lang="ts">
import { LucideAlertTriangle, LucideDownload, LucideMessageCircle } from 'lucide-vue-next'

const leadStore = useLeadStore()
const { exportToPDF } = useExporter()
const { isRTL } = useIsRTL()

const showReport = ref(false)
const showLeadForm = ref(false)

const inputs = reactive({
  revenueGrowth: 50, // %
  profitGrowth: 5, // %
  returnRateIncrease: 10, // %
  cacIncrease: 20 // %
})

const debtScore = computed(() => {
  let score = (inputs.revenueGrowth - inputs.profitGrowth) * 2
  score += inputs.returnRateIncrease * 3
  score += inputs.cacIncrease * 2
  return Math.min(100, Math.max(0, Math.round(score)))
})

const handleCalculate = () => {
  showLeadForm.value = true
}

const handleLeadSuccess = async () => {
  await leadStore.saveResult({
    toolId: 'fake-growth-detector',
    inputs: { ...inputs },
    results: { debtScore: debtScore.value },
    score: debtScore.value,
    recommendations: [
      debtScore.value > 50 
        ? (isRTL.value ? 'إنت حالياً بتوسع "دين تشغيلي" مش بيزنس. وقف صرف الإعلانات فوراً وصلح المشاكل التشغيلية.' : 'You are scaling operational debt, not a business. Stop scaling ads and fix operational issues.')
        : (isRTL.value ? 'نموك صحي بشكل عام، لكن راقب الفجوة بين نمو المبيعات ونمو الربح.' : 'Your growth is healthy, but monitor the gap between sales and profit growth.'),
      isRTL.value ? 'راجع أسباب المرتجعات فوراً لتقليل النزيف المالي.' : 'Audit your return reasons immediately to stop financial leakage.',
      isRTL.value ? 'حسن اقتصاديات الوحدة (Unit Economics) قبل ما ترفع ميزانية الصرف اليومي.' : 'Optimize unit economics before increasing daily spend.'
    ]
  })
  showLeadForm.value = false
  showReport.value = true
}

const sendWhatsApp = () => {
  const message = `مرحباً آرو تيك! لقد أجريت اختبار النمو الوهمي وكانت درجة الدين التشغيلي لدي هي ${debtScore.value}%. أحتاج لاستشارة حول تحسين جودة النمو.`
  window.open(`https://wa.me/201000000000?text=${encodeURIComponent(message)}`, '_blank')
}
</script>

<template>
  <div class="container mx-auto px-6 max-w-4xl text-right">
    <ToolHeader 
      :title="$t('tools.fakegrowth.title')" 
      :subtitle="$t('tools.fakegrowth.subtitle')"
      :icon="LucideAlertTriangle"
    />

    <div v-if="!showReport && !showLeadForm" class="glass-card p-10 space-y-8">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-8 text-right">
        <div class="space-y-4">
          <label class="text-sm text-white/50 block">{{ $t('tools.fake_growth.labels.revenue_growth') }}</label>
          <input v-model.number="inputs.revenueGrowth" type="number" class="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-indigo-500 transition-colors text-right">
        </div>
        <div class="space-y-4">
          <label class="text-sm text-white/50 block">{{ $t('tools.fake_growth.labels.profit_growth') }}</label>
          <input v-model.number="inputs.profitGrowth" type="number" class="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-indigo-500 transition-colors text-right">
        </div>
        <div class="space-y-4">
          <label class="text-sm text-white/50 block">{{ $t('tools.fake_growth.labels.return_increase') }}</label>
          <input v-model.number="inputs.returnRateIncrease" type="number" class="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-indigo-500 transition-colors text-right">
        </div>
        <div class="space-y-4">
          <label class="text-sm text-white/50 block">{{ $t('tools.fake_growth.labels.cac_increase') }}</label>
          <input v-model.number="inputs.cacIncrease" type="number" class="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:border-indigo-500 transition-colors text-right">
        </div>
      </div>

      <button @click="handleCalculate" class="w-full py-5 bg-indigo-600 hover:bg-indigo-500 rounded-2xl font-bold text-xl transition-all shadow-xl shadow-indigo-500/20">
        {{ $t('tools.fake_growth.cta') }}
      </button>
    </div>

    <LeadForm v-if="showLeadForm" toolId="fake-growth-detector" :onSuccess="handleLeadSuccess" />

    <div v-if="showReport" id="report-content" class="space-y-8 animate-in fade-in duration-700 text-right">
      <div class="glass-card p-12 text-center border-b-8" :class="debtScore > 50 ? 'border-red-500' : 'border-green-500'">
        <h3 class="text-2xl font-black mb-4 uppercase text-white/50">{{ $t('tools.fake_growth.reports.title') }}</h3>
        <span class="text-8xl font-black" :class="debtScore > 50 ? 'text-red-500' : 'text-green-400'">{{ debtScore }}%</span>
        
        <div class="mt-12 p-8 rounded-2xl bg-white/5 border border-white/10 text-right">
          <h4 class="text-xl font-bold mb-4 flex items-center gap-2 justify-end">
             <LucideAlertTriangle v-if="debtScore > 50" class="text-red-500" />
             {{ $t('tools.fake_growth.reports.diagnosis') }}: {{ debtScore > 50 ? (isRTL ? 'نمو وهمي / خطر انهيار' : 'Fake Growth / Collapse Risk') : (isRTL ? 'أساس نمو صحي' : 'Healthy Growth Base') }}
          </h4>
          <p class="text-white/60 leading-relaxed text-lg">
            {{ debtScore > 50 
               ? (isRTL ? 'النمو بتاعك حالياً بيعتمد على "شراء" المبيعات بتكلفة غير مستدامة، مع زيادة واضحة في الفجوات التشغيلية. التوسع في الوضع ده معناه غرق أكتر في الخسائر.' : 'Your growth currently depends on "buying" sales at an unsustainable cost, with clear increases in operational gaps. Scaling in this situation means drowning more in losses.') 
               : (isRTL ? 'البيزنس بتاعك بيتحرك في اتجاه صحي، والربح ماشي بالتوازي مع المبيعات. إنت جاهز دلوقتي لإدخال أنظمة أتمتة تضاعف كفاءة الفريق.' : 'Your business is moving in a healthy direction, and profit is moving in parallel with sales. You are ready now to introduce automation systems that double team efficiency.') 
            }}
          </p>
        </div>
      </div>

      <div class="glass-card p-8 text-right">
        <h3 class="text-2xl font-bold mb-6">{{ $t('tools.fake_growth.reports.action_plan') }}</h3>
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
        <button @click="exportToPDF('report-content', 'growth-audit')" class="px-8 py-4 bg-white/10 hover:bg-white/20 rounded-xl font-bold flex items-center gap-2 transition-all">
          <LucideDownload class="w-5 h-5" /> {{ $t('common.download_report') }}
        </button>
        <button @click="sendWhatsApp" class="px-8 py-4 bg-[#25D366] hover:bg-[#1ea952] rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-green-500/20">
          <LucideMessageCircle class="w-5 h-5" /> {{ $t('common.send_whatsapp') }}
        </button>
      </div>
    </div>
  </div>
</template>
