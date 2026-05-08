<script setup lang="ts">
import { 
  LucideTrendingDown, 
  LucideArrowLeft, 
  LucideArrowRight, 
  LucideDownload, 
  LucideMessageCircle,
  LucideAlertTriangle,
  LucideTrendingUp,
  LucideActivity,
  LucideUsers,
  LucideBarChart3,
  LucideChevronRight,
  LucideChevronLeft,
  LucideInfo
} from 'lucide-vue-next'

const { t } = useI18n()
const { isRTL } = useIsRTL()
const leadStore = useLeadStore()
const { exportToPDF } = useExporter()

const step = ref(1)
const showReport = ref(false)
const showLeadForm = ref(false)

const inputs = reactive({
  monthlyOrders: 1000,
  aov: 500,
  returnRate: 15,
  failedDeliveryRate: 8,
  codPercentage: 80,
  confirmationRate: 90,
  shippingCost: 45,
  returnShippingCost: 35,
  packagingCost: 5,
  businessName: '',
  ownerName: ''
})

const results = computed(() => {
  const returnsCount = (inputs.monthlyOrders * inputs.returnRate) / 100
  const failedCount = (inputs.monthlyOrders * inputs.failedDeliveryRate) / 100
  const totalIncomplete = returnsCount + failedCount
  
  // Financial Leakage
  const shippingLoss = (returnsCount * (inputs.shippingCost + inputs.returnShippingCost)) + (failedCount * inputs.shippingCost * 2)
  const packagingLoss = totalIncomplete * inputs.packagingCost
  const operationalLoss = shippingLoss + packagingLoss
  
  const estimatedRevenue = inputs.monthlyOrders * inputs.aov
  const revenueAtRisk = totalIncomplete * inputs.aov
  const yearlyLoss = operationalLoss * 12
  
  // Diagnostic Scores
  const leakageIndex = (operationalLoss / estimatedRevenue) * 100
  const riskScore = Math.min(100, (inputs.returnRate * 3) + (inputs.failedDeliveryRate * 4) + (inputs.codPercentage / 5) - (inputs.confirmationRate / 10))
  
  // Advanced Insights
  const teamPressure = Math.round((totalIncomplete * 20) / 60) // Hours per month handling issues
  const scalingDifficulty = Math.round(riskScore * 0.8)
  
  return {
    estimatedRevenue,
    monthlyLoss: operationalLoss,
    yearlyLoss,
    revenueAtRisk,
    leakageIndex,
    riskScore,
    teamPressure,
    scalingDifficulty,
    returnsCount,
    failedCount,
    totalIncomplete
  }
})

// For animated counter
const displayRevenue = ref(0)
watch(() => results.value.estimatedRevenue, (newVal) => {
  const duration = 1000
  const start = displayRevenue.value
  const end = newVal
  const startTime = performance.now()

  const animate = (currentTime: number) => {
    const elapsed = currentTime - startTime
    const progress = Math.min(elapsed / duration, 1)
    displayRevenue.value = Math.floor(start + (end - start) * progress)
    if (progress < 1) requestAnimationFrame(animate)
  }
  requestAnimationFrame(animate)
}, { immediate: true })

const chartOptions = computed(() => ({
  chart: { type: 'pie', background: 'transparent' },
  theme: { mode: 'dark' },
  labels: isRTL.value 
    ? ['خسائر شحن المرتجع', 'خسائر الشحن الفاشل', 'هدر التغليف والتشغيل'] 
    : ['Return Shipping Loss', 'Failed Delivery Loss', 'Packaging & Ops Waste'],
  colors: ['#6366f1', '#f43f5e', '#06b6d4'],
  stroke: { show: false },
  legend: { position: 'bottom', labels: { colors: '#94a3b8' } }
}))

const chartSeries = computed(() => [
  (results.value.returnsCount * inputs.returnShippingCost),
  (results.value.failedCount * inputs.shippingCost * 2),
  results.value.totalIncomplete * inputs.packagingCost
])

const handleNextStep = () => {
  if (step.value < 3) step.value++
  else showLeadForm.value = true
}

const handleLeadSuccess = async (leadData: any) => {
  await leadStore.saveResult({
    toolId: 'returns-loss-calculator',
    inputs: { ...inputs, ...leadData },
    results: { ...results.value },
    score: results.value.leakageIndex,
    recommendations: [
      isRTL.value ? 'فعل نظام تأكيد الطلبات عبر الهاتف آلياً لتقليل نسبة الـ NDR.' : 'Implement automated phone verification to reduce NDR rate.',
      isRTL.value ? 'حسن جودة التغليف واستخدم ملصقات "قابل للكسر" لتقليل المرتجعات الناتجة عن التلف.' : 'Improve packaging quality and use "Fragile" labels to reduce damage-related returns.',
      isRTL.value ? 'راجع أداء شركات الشحن في المناطق البعيدة؛ غالباً هي السبب في النزيف التشغيلي.' : 'Audit shipping provider performance in remote areas; they are often the source of operational leakage.',
      isRTL.value ? 'قدم حوافز للدفع المسبق (Online Payment) لتقليل نسبة الـ COD الخطيرة.' : 'Incentivize online payments to reduce dangerous COD percentages.'
    ]
  })
  showLeadForm.value = false
  showReport.value = true
}

const sendWhatsApp = () => {
  const message = isRTL.value 
    ? `مرحباً آرو تيك! لقد أجريت تحليل نزيف المرتجعات لبراند "${inputs.businessName}". مؤشر النزيف لدي هو ${results.value.leakageIndex.toFixed(1)}% والخسارة السنوية المتوقعة ${results.value.yearlyLoss.toLocaleString()} EGP. أحتاج استشارة عاجلة.`
    : `Hello Arrow Tech! I analyzed return leakage for "${inputs.businessName}". My Leakage Index is ${results.value.leakageIndex.toFixed(1)}% and annual waste is ${results.value.yearlyLoss.toLocaleString()} EGP. Need an expert consultation.`
  window.open(`https://wa.me/201000000000?text=${encodeURIComponent(message)}`, '_blank')
}
</script>

<template>
  <div class="container mx-auto px-6 max-w-5xl py-12">
    <ToolHeader 
      :title="$t('tools.returns.title')" 
      :subtitle="$t('tools.returns.subtitle')"
      :icon="LucideTrendingDown"
    />

    <!-- Multi-step Form -->
    <div v-if="!showReport && !showLeadForm" class="relative">
      <!-- Progress Bar -->
      <div class="mb-12 flex justify-center items-center gap-4">
        <div v-for="i in 3" :key="i" class="flex items-center">
          <div :class="[
            'w-12 h-12 rounded-2xl flex items-center justify-center font-bold border-2 transition-all duration-500',
            step >= i ? 'bg-indigo-500 border-indigo-500 text-white shadow-lg shadow-indigo-500/30' : 'border-white/10 text-white/30 bg-white/5'
          ]">
            <component :is="step > i ? LucideActivity : (i === 1 ? LucideBarChart3 : i === 2 ? LucideUsers : LucideTrendingDown)" class="w-6 h-6" />
          </div>
          <div v-if="i < 3" :class="['w-16 h-1 rounded-full mx-2 transition-all duration-700', step > i ? 'bg-indigo-500' : 'bg-white/5']"></div>
        </div>
      </div>

      <div class="glass-card p-10 md:p-16 border-t-8 border-indigo-500/50">
        <!-- Step 1: Volume -->
        <div v-if="step === 1" class="space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
          <div class="text-center space-y-2">
            <h3 class="text-3xl font-black">{{ $t('tools.returns.steps.volume') }}</h3>
            <p class="text-white/40 text-lg">{{ isRTL ? 'بيانات البيع الأساسية لبدء التحليل' : 'Basic sales data to start analysis' }}</p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div class="space-y-6">
              <label class="text-lg font-bold text-white/80 block">{{ $t('tools.returns.labels.monthly_orders') }}</label>
              <div class="relative group">
                <input v-model.number="inputs.monthlyOrders" type="number" class="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-5 text-2xl font-bold focus:border-indigo-500 transition-all outline-none">
                <div class="absolute inset-0 rounded-2xl bg-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity -z-10"></div>
              </div>
              <input v-model.number="inputs.monthlyOrders" type="range" min="100" max="20000" step="100" class="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-indigo-500">
            </div>

            <div class="space-y-6">
              <label class="text-lg font-bold text-white/80 block">{{ $t('tools.returns.labels.aov') }}</label>
              <div class="relative group">
                <input v-model.number="inputs.aov" type="number" class="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-5 text-2xl font-bold focus:border-indigo-500 transition-all outline-none">
                <span class="absolute left-6 top-1/2 -translate-y-1/2 text-white/20 font-bold">EGP</span>
              </div>
              <div class="p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-center">
                <span class="text-sm text-indigo-300 block mb-1 uppercase tracking-widest">{{ $t('tools.returns.labels.revenue_est') }}</span>
                <span class="text-2xl font-black text-white">~ {{ displayRevenue.toLocaleString() }} EGP</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Step 2: Rates -->
        <div v-if="step === 2" class="space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
          <div class="text-center space-y-2">
            <h3 class="text-3xl font-black">{{ $t('tools.returns.steps.rates') }}</h3>
            <p class="text-white/40 text-lg">{{ isRTL ? 'إحصائيات المرتجعات وفشل التوصيل' : 'Returns & delivery failure stats' }}</p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div class="p-8 rounded-3xl bg-white/5 border border-white/10 space-y-6">
              <div class="flex justify-between items-center">
                <label class="font-bold text-white/80">{{ $t('tools.returns.labels.return_rate') }}</label>
                <span class="text-2xl font-black text-indigo-400">{{ inputs.returnRate }}%</span>
              </div>
              <input v-model.number="inputs.returnRate" type="range" min="0" max="50" step="1" class="w-full accent-indigo-500">
              <p class="text-sm text-white/40 flex items-center gap-2">
                <LucideInfo class="w-4 h-4" /> {{ isRTL ? 'النسبة الصحية للمتاجر تتراوح بين 10-15%' : 'Healthy store range is 10-15%' }}
              </p>
            </div>

            <div class="p-8 rounded-3xl bg-white/5 border border-white/10 space-y-6">
              <div class="flex justify-between items-center">
                <label class="font-bold text-white/80">{{ $t('tools.returns.labels.ndr') }}</label>
                <span class="text-2xl font-black text-rose-400">{{ inputs.failedDeliveryRate }}%</span>
              </div>
              <input v-model.number="inputs.failedDeliveryRate" type="range" min="0" max="30" step="1" class="w-full accent-rose-500">
              <p class="text-sm text-white/40 flex items-center gap-2">
                <LucideInfo class="w-4 h-4" /> {{ isRTL ? 'فشل التوصيل NDR هو العدو الأول للكاش فلو' : 'NDR is the #1 enemy of cashflow' }}
              </p>
            </div>

            <div class="p-8 rounded-3xl bg-white/5 border border-white/10 space-y-6">
              <div class="flex justify-between items-center">
                <label class="font-bold text-white/80">{{ $t('tools.returns.labels.cod_percentage') }}</label>
                <span class="text-2xl font-black text-cyan-400">{{ inputs.codPercentage }}%</span>
              </div>
              <input v-model.number="inputs.codPercentage" type="range" min="0" max="100" step="1" class="w-full accent-cyan-500">
            </div>

            <div class="p-8 rounded-3xl bg-white/5 border border-white/10 space-y-6">
              <div class="flex justify-between items-center">
                <label class="font-bold text-white/80">{{ $t('tools.returns.labels.confirmation_rate') }}</label>
                <span class="text-2xl font-black text-emerald-400">{{ inputs.confirmationRate }}%</span>
              </div>
              <input v-model.number="inputs.confirmationRate" type="range" min="0" max="100" step="1" class="w-full accent-emerald-500">
            </div>
          </div>
        </div>

        <!-- Step 3: Costs -->
        <div v-if="step === 3" class="space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
          <div class="text-center space-y-2">
            <h3 class="text-3xl font-black">{{ $t('tools.returns.steps.costs') }}</h3>
            <p class="text-white/40 text-lg">{{ isRTL ? 'تكاليف الهدر المباشر لكل طلب فاشل' : 'Direct waste costs per failed order' }}</p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div class="space-y-4">
              <label class="font-bold text-white/80 block">{{ $t('tools.returns.labels.shipping_cost') }}</label>
              <div class="relative group">
                <input v-model.number="inputs.shippingCost" type="number" class="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-xl font-bold focus:border-indigo-500 outline-none">
                <span class="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 text-xs">EGP</span>
              </div>
              <p class="text-xs text-white/30">{{ isRTL ? 'تكلفة الشحن اللي بتدفعها للشركة للصادر' : 'Outbound shipping cost paid to provider' }}</p>
            </div>

            <div class="space-y-4">
              <label class="font-bold text-white/80 block">{{ $t('tools.returns.labels.return_shipping_cost') }}</label>
              <div class="relative group">
                <input v-model.number="inputs.returnShippingCost" type="number" class="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-xl font-bold focus:border-indigo-500 outline-none">
                <span class="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 text-xs">EGP</span>
              </div>
              <p class="text-xs text-white/30">{{ isRTL ? 'تكلفة المرتجع العكسي (Reverse Logistics)' : 'Cost of reverse logistics' }}</p>
            </div>

            <div class="space-y-4">
              <label class="font-bold text-white/80 block">{{ $t('tools.returns.labels.packaging_cost') }}</label>
              <div class="relative group">
                <input v-model.number="inputs.packagingCost" type="number" class="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-xl font-bold focus:border-indigo-500 outline-none">
                <span class="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 text-xs">EGP</span>
              </div>
              <p class="text-xs text-white/30">{{ isRTL ? 'تكلفة الكرتون، اللصق، والهدر البشري' : 'Carton, tape, and labor waste per order' }}</p>
            </div>
          </div>
        </div>

        <!-- Navigation Buttons -->
        <div class="mt-16 flex flex-col md:flex-row justify-between items-center gap-6">
          <button 
            v-if="step > 1" 
            @click="step--" 
            class="w-full md:w-auto px-10 py-4 rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 transition-all flex items-center justify-center gap-3 font-bold"
          >
            <LucideChevronRight v-if="isRTL" class="w-5 h-5" />
            <LucideChevronLeft v-else class="w-5 h-5" />
            {{ $t('common.previous') }}
          </button>
          <div v-else class="hidden md:block"></div>

          <button 
            @click="handleNextStep" 
            class="w-full md:w-auto px-16 py-5 bg-gradient-to-r from-indigo-600 to-indigo-500 rounded-2xl font-black text-xl hover:scale-[1.02] transition-all flex items-center justify-center gap-3 shadow-2xl shadow-indigo-500/20"
          >
            {{ step === 3 ? $t('tools.returns.cta') : $t('common.next') }}
            <LucideChevronLeft v-if="isRTL" class="w-6 h-6" />
            <LucideChevronRight v-else class="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>

    <!-- Lead Form Step -->
    <div v-if="showLeadForm" class="max-w-2xl mx-auto animate-in zoom-in duration-700">
      <div class="glass-card p-12 text-center relative overflow-hidden">
        <div class="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 blur-[80px] -z-10"></div>
        <LucideAlertTriangle class="w-20 h-20 text-indigo-500 mx-auto mb-6 animate-pulse" />
        <h2 class="text-4xl font-black mb-4">{{ $t('common.lead_form.title') }}</h2>
        <p class="text-white/50 text-lg mb-10">{{ $t('common.lead_form.subtitle') }}</p>

        <form @submit.prevent="handleLeadSuccess" class="space-y-6 text-right">
          <div class="space-y-2">
            <label class="text-sm font-bold text-white/60">{{ $t('common.lead_form.company') }}</label>
            <input v-model="inputs.businessName" required type="text" placeholder="مثال: متجر آرو للفاشون" class="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:border-indigo-500 outline-none transition-all">
          </div>
          <div class="space-y-2">
            <label class="text-sm font-bold text-white/60">{{ $t('common.lead_form.name') }}</label>
            <input v-model="inputs.ownerName" required type="text" placeholder="الاسم الكريم" class="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:border-indigo-500 outline-none transition-all">
          </div>
          <div class="space-y-2">
            <label class="text-sm font-bold text-white/60">{{ $t('common.lead_form.phone') }}</label>
            <input v-model="inputs.phone" required type="tel" placeholder="01000000000" class="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:border-indigo-500 outline-none transition-all text-left">
          </div>
          
          <button type="submit" class="w-full py-5 bg-indigo-600 rounded-2xl font-black text-xl hover:bg-indigo-500 transition-all shadow-xl shadow-indigo-500/20">
            {{ $t('common.lead_form.submit') }}
          </button>
          
          <p class="text-xs text-white/30 text-center">{{ $t('common.lead_form.privacy_notice') }}</p>
        </form>
      </div>
    </div>

    <!-- Report View -->
    <div v-if="showReport" id="report-content" class="space-y-8 animate-in fade-in duration-1000 text-right">
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Leakage Gauge & Score -->
        <div class="lg:col-span-2 glass-card p-12 flex flex-col justify-between">
          <div class="flex flex-col md:flex-row justify-between items-start gap-8">
            <div class="space-y-4">
              <span class="px-4 py-1.5 rounded-full bg-indigo-500/20 text-indigo-400 text-xs font-black uppercase tracking-widest">{{ $t('tools.returns.reports.leakage_index') }}</span>
              <h3 class="text-6xl font-black" :class="results.leakageIndex > 10 ? 'text-rose-500' : 'text-indigo-400'">
                {{ results.leakageIndex.toFixed(1) }}%
              </h3>
              <p class="text-xl text-white/60 leading-relaxed max-w-md">
                {{ $t('tools.returns.reports.leakage_desc') }}
              </p>
            </div>
            <div class="p-8 rounded-3xl bg-white/5 border border-white/10 text-center min-w-[200px]">
              <span class="text-xs font-bold text-white/30 block mb-2 uppercase">{{ $t('tools.returns.reports.risk_score') }}</span>
              <div class="text-5xl font-black mb-2" :class="results.riskScore > 60 ? 'text-rose-500' : 'text-amber-500'">
                {{ Math.round(results.riskScore) }}<span class="text-lg text-white/20">/100</span>
              </div>
              <span class="text-sm font-bold" :class="results.riskScore > 60 ? 'text-rose-400' : 'text-amber-400'">
                {{ results.riskScore > 75 ? $t('tools.returns.reports.status_critical') : results.riskScore > 50 ? $t('tools.returns.reports.status_warning') : $t('tools.returns.reports.status_medium') }}
              </span>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
            <div class="p-6 rounded-2xl bg-white/5 border border-white/10">
              <span class="text-xs font-bold text-white/30 block mb-1 uppercase tracking-widest">{{ $t('tools.returns.reports.monthly_waste') }}</span>
              <span class="text-2xl font-black text-rose-500">{{ results.monthlyLoss.toLocaleString() }} EGP</span>
            </div>
            <div class="p-6 rounded-2xl bg-white/5 border border-white/10">
              <span class="text-xs font-bold text-white/30 block mb-1 uppercase tracking-widest">{{ $t('tools.returns.reports.yearly_waste') }}</span>
              <span class="text-3xl font-black text-rose-600">{{ results.yearlyLoss.toLocaleString() }} EGP</span>
            </div>
            <div class="p-6 rounded-2xl bg-indigo-500/10 border border-indigo-500/20">
              <span class="text-xs font-bold text-indigo-400 block mb-1 uppercase tracking-widest">{{ $t('tools.returns.reports.pressure_score') }}</span>
              <span class="text-2xl font-black text-white">{{ results.scalingDifficulty }}%</span>
            </div>
          </div>
        </div>

        <!-- Loss Distribution Chart -->
        <div class="glass-card p-10 flex flex-col items-center">
          <h4 class="text-xl font-bold mb-8 text-center">{{ isRTL ? 'تحليل هيكل الخسائر' : 'Loss Structure Analysis' }}</h4>
          <div class="w-full h-[300px]">
            <ClientOnly>
              <apexchart type="pie" height="100%" width="100%" :options="chartOptions" :series="chartSeries"></apexchart>
            </ClientOnly>
          </div>
          <div class="mt-8 p-6 rounded-2xl bg-white/5 border border-white/10 w-full text-center">
            <span class="text-sm text-white/40 block mb-1">{{ $t('tools.returns.insights.wasted_effort') }}</span>
            <span class="text-2xl font-bold text-white">~{{ results.teamPressure }} {{ isRTL ? 'ساعة / شهرياً' : 'Hours / Month' }}</span>
          </div>
        </div>
      </div>

      <!-- Advanced Insights Section -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div class="glass-card p-8 flex flex-col gap-4 border-l-4 border-rose-500">
          <LucideTrendingUp class="w-8 h-8 text-rose-500" />
          <h4 class="text-xl font-bold">{{ $t('tools.returns.insights.scaling_barrier') }}</h4>
          <p class="text-white/60 leading-relaxed text-sm">
            {{ isRTL ? 'كل زيادة 10% في ميزانية الإعلانات هتزود خسائرك التشغيلية بمعدل 15% بسبب فجوة التوصيل الحالية.' : 'Every 10% increase in ad spend will increase operational losses by 15% due to the current delivery gap.' }}
          </p>
        </div>
        <div class="glass-card p-8 flex flex-col gap-4 border-l-4 border-amber-500">
          <LucideUsers class="w-8 h-8 text-amber-500" />
          <h4 class="text-xl font-bold">{{ $t('tools.returns.insights.customer_loss') }}</h4>
          <p class="text-white/60 leading-relaxed text-sm">
            {{ isRTL ? 'إنت بتفقد تقريباً ' + Math.round(results.totalIncomplete) + ' عميل شهرياً كان ممكن يكونوا عملاء دائمين لبراندك.' : 'You are losing approximately ' + Math.round(results.totalIncomplete) + ' customers monthly who could have been loyal to your brand.' }}
          </p>
        </div>
        <div class="glass-card p-8 flex flex-col gap-4 border-l-4 border-indigo-500">
          <LucideActivity class="w-8 h-8 text-indigo-500" />
          <h4 class="text-xl font-bold">{{ isRTL ? 'مؤشر كفاءة السوق' : 'Market Efficiency Index' }}</h4>
          <p class="text-white/60 leading-relaxed text-sm">
            {{ $t('tools.returns.insights.market_comparison') }}
          </p>
        </div>
      </div>

      <!-- Action Plan -->
      <div class="glass-card p-12">
        <div class="flex flex-col md:flex-row justify-between items-center mb-12 gap-6">
          <h3 class="text-3xl font-black">{{ $t('tools.returns.reports.action_plan') }}</h3>
          <div class="flex gap-4">
            <button @click="exportToPDF('report-content', 'returns-diagnostic')" class="px-8 py-4 bg-white/5 hover:bg-white/10 rounded-2xl font-bold flex items-center gap-3 transition-all border border-white/10">
              <LucideDownload class="w-5 h-5" /> {{ $t('common.download_report') }}
            </button>
            <button @click="sendWhatsApp" class="px-8 py-4 bg-[#25D366] hover:bg-[#1ea952] rounded-2xl font-black flex items-center gap-3 transition-all shadow-xl shadow-green-500/20">
              <LucideMessageCircle class="w-6 h-6" /> {{ $t('common.send_whatsapp') }}
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div v-for="(rec, i) in leadStore.currentResult?.recommendations" :key="i" class="group flex gap-6 p-6 rounded-3xl bg-white/5 border border-white/5 hover:border-indigo-500/30 transition-all hover:-translate-y-1">
            <div class="w-12 h-12 rounded-2xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0 font-black text-xl group-hover:bg-indigo-500 group-hover:text-white transition-all">
              {{ i + 1 }}
            </div>
            <div class="space-y-2">
              <p class="text-white font-bold text-lg leading-relaxed">{{ rec }}</p>
              <p class="text-sm text-white/30 leading-relaxed">{{ isRTL ? 'خطوة استراتيجية لتحسين هوامش الربح فوراً.' : 'Strategic step to improve profit margins immediately.' }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Custom Range Input Styling */
input[type='range']::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 24px;
  height: 24px;
  background: white;
  border: 4px solid #6366f1;
  border-radius: 50%;
  cursor: pointer;
  box-shadow: 0 0 15px rgba(99, 102, 241, 0.5);
}

input[type='range']::-moz-range-thumb {
  width: 24px;
  height: 24px;
  background: white;
  border: 4px solid #6366f1;
  border-radius: 50%;
  cursor: pointer;
  box-shadow: 0 0 15px rgba(99, 102, 241, 0.5);
}

.text-gradient {
  background: linear-gradient(135deg, #fff 0%, #6366f1 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}
</style>on>
        <button @click="sendWhatsApp" class="px-8 py-4 bg-[#25D366] hover:bg-[#1ea952] rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-green-500/20">
          <LucideMessageCircle class="w-5 h-5" /> {{ $t('common.send_whatsapp') }}
        </button>
      </div>
    </div>
  </div>
</template>
