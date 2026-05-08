<script setup lang="ts">
import { LucideLayoutDashboard, LucideUpload, LucideDownload, LucideBarChart2 } from 'lucide-vue-next'

const leadStore = useLeadStore()
const { exportToPDF } = useExporter()
const { isRTL } = useIsRTL()

const showReport = ref(false)
const showLeadForm = ref(false)
const isUploading = ref(false)

const handleUpload = () => {
  isUploading.value = true
  setTimeout(() => {
    isUploading.value = false
    showLeadForm.value = true
  }, 2000)
}

const handleLeadSuccess = async () => {
  await leadStore.saveResult({
    toolId: 'dashboard-generator',
    inputs: { uploaded: true },
    results: { kpis: ['Total Sales: 50,000 EGP', 'Orders: 120', 'Return Rate: 8%'] },
    score: 85,
    recommendations: [
      'Your average order value is below industry average for your category.',
      'Peak sales occur between 8 PM and 11 PM. Focus your ad spend there.',
      'Cairo and Alexandria represent 70% of your returns. Audit your couriers there.'
    ]
  })
  showLeadForm.value = false
  showReport.value = true
}

const chartOptions = {
  chart: { type: 'bar', background: 'transparent' },
  theme: { mode: 'dark' },
  colors: ['#6366f1'],
  xaxis: { categories: ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'] }
}

const chartSeries = [{
  name: 'Sales',
  data: [30, 40, 45, 50, 49, 60, 70]
}]
const sendWhatsApp = () => {
  const message = 'مرحباً آرو تيك! لقد قمت بإنشاء لوحة بيانات تجريبية لمتجري. أود مناقشة كيف يمكنني تحسين مؤشراتي التشغيلية.'
  window.open(`https://wa.me/201000000000?text=${encodeURIComponent(message)}`, '_blank')
}
</script>

<template>
  <div class="container mx-auto px-6 max-w-5xl text-right">
    <ToolHeader 
      title="لوحة بيانات المتجر الذكية" 
      subtitle="ارفع ملف مبيعاتك (CSV) واحصل فوراً على لوحة بيانات تحليلية تكشف لك نقاط القوة والضعف في نموك."
      :icon="LucideLayoutDashboard"
    />

    <div v-if="!showReport && !showLeadForm" class="glass-card p-20 text-center border-dashed border-2 border-white/20">
      <div v-if="!isUploading">
        <div class="w-20 h-20 bg-indigo-500/10 rounded-full flex items-center justify-center mx-auto mb-8 text-indigo-400">
          <LucideUpload class="w-10 h-10" />
        </div>
        <h3 class="text-2xl font-bold mb-4">{{ $t('tools.dashboard.labels.upload_title') }}</h3>
        <p class="text-white/40 mb-10 max-w-sm mx-auto">{{ $t('tools.dashboard.labels.upload_desc') }}</p>
        
        <input type="file" id="csv-upload" class="hidden" @change="handleUpload">
        <label for="csv-upload" class="px-10 py-5 bg-indigo-600 rounded-2xl font-bold text-xl cursor-pointer hover:bg-indigo-500 transition-all shadow-xl shadow-indigo-500/20 inline-block">
          {{ $t('tools.dashboard.labels.select_file') }}
        </label>
        
        <button @click="handleUpload" class="block mx-auto mt-6 text-white/30 hover:text-white transition-colors">
          {{ $t('tools.dashboard.labels.use_demo') }}
        </button>
      </div>

      <div v-else class="space-y-8 py-10">
        <div class="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p class="text-xl font-bold animate-pulse text-indigo-400">{{ $t('tools.dashboard.labels.processing') }}</p>
      </div>
    </div>

    <LeadForm v-if="showLeadForm" toolId="dashboard-generator" :onSuccess="handleLeadSuccess" />

    <div v-if="showReport" id="report-content" class="space-y-8 animate-in fade-in duration-1000 text-right">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div v-for="kpi in [
          { key: 'revenue', val: '54,200', color: 'indigo' },
          { key: 'orders', val: '124', color: 'cyan' },
          { key: 'aov', val: '437', color: 'purple' },
          { key: 'returns', val: '7.4%', color: 'emerald' }
        ]" :key="kpi.key" class="glass-card p-6 border-l-4" :style="{ borderLeftColor: `var(--${kpi.color}-500)` }">
          <span class="text-xs font-bold text-white/40 uppercase block mb-1">{{ $t(`tools.dashboard.kpis.${kpi.key}`) }}</span>
          <span class="text-2xl font-black text-white">{{ kpi.val }}</span>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div class="glass-card p-8">
          <h3 class="text-xl font-bold mb-8 text-right">{{ $t('tools.dashboard.reports.weekly_sales') }}</h3>
          <div class="h-[300px]">
             <ClientOnly>
               <apexchart type="bar" height="100%" width="100%" :options="chartOptions" :series="chartSeries"></apexchart>
             </ClientOnly>
          </div>
        </div>
        <div class="glass-card p-8">
          <h3 class="text-xl font-bold mb-6 text-right">{{ $t('tools.dashboard.reports.top_categories') }}</h3>
          <div class="space-y-4">
            <div v-for="cat in [
              { name: isRTL ? 'الأزياء' : 'Fashion', val: 65 },
              { name: isRTL ? 'الإلكترونيات' : 'Electronics', val: 20 },
              { name: isRTL ? 'المنزل' : 'Home', val: 15 }
            ]" :key="cat.name" class="space-y-2">
              <div class="flex justify-between text-sm">
                <span class="text-white/40">{{ cat.val }}%</span>
                <span>{{ cat.name }}</span>
              </div>
              <div class="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                <div class="h-full bg-indigo-500 float-right" :style="{ width: `${cat.val}%` }"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="glass-card p-8 text-right">
        <h3 class="text-2xl font-bold mb-6">{{ $t('tools.dashboard.reports.expert_analysis') }}</h3>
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
        <button @click="exportToPDF('report-content', 'business-dashboard')" class="px-8 py-4 bg-white/10 hover:bg-white/20 rounded-xl font-bold flex items-center gap-2 transition-all">
          <LucideDownload class="w-5 h-5" /> {{ $t('common.download_report') }}
        </button>
        <button @click="sendWhatsApp" class="px-8 py-4 bg-[#25D366] hover:bg-[#1ea952] rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-green-500/20">
          <LucideMessageCircle class="w-5 h-5" /> {{ $t('common.send_whatsapp') }}
        </button>
      </div>
    </div>
  </div>
</template>
