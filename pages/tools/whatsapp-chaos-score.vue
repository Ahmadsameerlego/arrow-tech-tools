<script setup lang="ts">
import { LucideMessageSquare, LucideAlertTriangle, LucideDownload, LucideMessageCircle } from 'lucide-vue-next'

const leadStore = useLeadStore()
const { exportToPDF } = useExporter()

const showReport = ref(false)
const showLeadForm = ref(false)

const inputs = reactive({
  dailyMessages: 100,
  teamSize: 2,
  lostChatsRate: 10,
  avgResponseTime: 30, // minutes
  manualFollowUps: true
})

const chaosScore = computed(() => {
  let score = (inputs.dailyMessages / (inputs.teamSize * 20)) * 20
  score += inputs.lostChatsRate * 3
  score += (inputs.avgResponseTime / 10) * 5
  if (inputs.manualFollowUps) score += 20
  return Math.min(100, Math.round(score))
})

const handleCalculate = () => {
  showLeadForm.value = true
}

const handleLeadSuccess = async () => {
  await leadStore.saveResult({
    toolId: 'whatsapp-chaos-score',
    inputs: { ...inputs },
    results: { score: chaosScore.value },
    score: chaosScore.value,
    recommendations: [
      'Implement a shared inbox system to prevent lost chats',
      'Set up automated FAQ bots for common inquiries',
      'Move from personal numbers to WhatsApp Business API'
    ]
  })
  showLeadForm.value = false
  showReport.value = true
}
const sendWhatsApp = () => {
  const message = `مرحباً آرو تيك! لقد أجريت اختبار فوضى الواتساب وكانت درجة الفوضى لدي هي ${chaosScore.value}%. أحتاج لاستشارة حول تنظيم ردود خدمة العملاء وأتمتتها.`
  window.open(`https://wa.me/201000000000?text=${encodeURIComponent(message)}`, '_blank')
}
</script>

<template>
  <div class="container mx-auto px-6 max-w-4xl text-right">
    <ToolHeader 
      :title="$t('tools.chaos.title')" 
      :subtitle="$t('tools.chaos.subtitle')"
      :icon="LucideMessageSquare"
    />

    <div v-if="!showReport && !showLeadForm" class="glass-card p-10 space-y-8">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-10">
        <div class="space-y-4">
          <label class="text-sm text-white/50 block">{{ $t('tools.chaos.labels.daily_messages') }}</label>
          <input v-model.number="inputs.dailyMessages" type="range" min="10" max="1000" step="10" class="w-full accent-green-500">
          <div class="text-right text-green-400 font-bold">{{ inputs.dailyMessages }} {{ isRTL ? 'رسالة' : 'Messages' }}</div>
        </div>
        <div class="space-y-4">
          <label class="text-sm text-white/50 block">{{ $t('tools.chaos.labels.team_size') }}</label>
          <input v-model.number="inputs.teamSize" type="number" class="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-right">
        </div>
        <div class="space-y-4">
          <label class="text-sm text-white/50 block">{{ $t('tools.chaos.labels.lost_chats') }}</label>
          <input v-model.number="inputs.lostChatsRate" type="range" min="0" max="50" step="1" class="w-full accent-red-500">
          <div class="text-right text-red-400 font-bold">{{ inputs.lostChatsRate }}%</div>
        </div>
        <div class="space-y-4">
          <label class="text-sm text-white/50 block">{{ $t('tools.chaos.labels.response_time') }}</label>
          <input v-model.number="inputs.avgResponseTime" type="number" class="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-right">
        </div>
      </div>

      <div class="flex items-center gap-4 p-6 bg-white/5 rounded-2xl border border-white/5 justify-end">
        <label class="font-medium">{{ $t('tools.chaos.labels.manual_followup') }}</label>
        <input v-model="inputs.manualFollowUps" type="checkbox" class="w-6 h-6 rounded border-white/10 bg-white/5 text-green-500 focus:ring-green-500">
      </div>

      <button @click="handleCalculate" class="w-full py-5 bg-[#25D366] hover:bg-[#1ea952] rounded-2xl font-bold text-xl transition-all shadow-xl shadow-green-500/20">
        {{ $t('tools.chaos.cta') }}
      </button>
    </div>

    <LeadForm v-if="showLeadForm" toolId="whatsapp-chaos-score" :onSuccess="handleLeadSuccess" />

    <div v-if="showReport" id="report-content" class="space-y-8 animate-in fade-in duration-700">
      <div class="glass-card p-12 text-center overflow-hidden relative">
        <div class="absolute top-0 right-0 w-64 h-64 bg-red-500/5 blur-[80px] -z-10"></div>
        <LucideAlertTriangle class="w-16 h-16 text-red-500 mx-auto mb-6" />
        <h3 class="text-3xl font-black mb-2">{{ $t('tools.chaos.reports.title') }}: {{ chaosScore }}%</h3>
        <p class="text-white/50 text-lg mb-8 leading-relaxed">
          {{ chaosScore > 60 ? $t('tools.chaos.reports.danger_zone') : $t('tools.chaos.reports.medium_chaos') }}
        </p>
        
        <div class="w-full h-4 bg-white/5 rounded-full overflow-hidden mb-12">
          <div class="h-full bg-gradient-to-r from-green-500 via-yellow-500 to-red-500 transition-all duration-1000" :style="{ width: `${chaosScore}%` }"></div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 text-right">
          <div class="p-6 rounded-2xl bg-white/5 border border-white/10">
            <span class="text-xs font-bold text-red-400 block mb-2 uppercase tracking-widest">{{ $t('tools.chaos.reports.lost_sales') }}</span>
            <p class="text-2xl font-bold">~{{ Math.round(inputs.dailyMessages * (inputs.lostChatsRate / 100) * 30) }}</p>
            <p class="text-sm text-white/30">{{ isRTL ? 'أوردر بيضيع منك شهرياً' : 'Orders lost monthly' }}</p>
          </div>
          <div class="p-6 rounded-2xl bg-white/5 border border-white/10">
            <span class="text-xs font-bold text-yellow-400 block mb-2 uppercase tracking-widest">{{ $t('tools.chaos.reports.burnout_risk') }}</span>
            <p class="text-2xl font-bold">{{ chaosScore > 70 ? (isRTL ? 'مرتفعة جداً' : 'Very High') : (isRTL ? 'متوسطة' : 'Medium') }}</p>
            <p class="text-sm text-white/30">{{ isRTL ? 'بناءً على ضغط الرسائل للفرد' : 'Based on per-person chat volume' }}</p>
          </div>
          <div class="p-6 rounded-2xl bg-white/5 border border-white/10">
            <span class="text-xs font-bold text-cyan-400 block mb-2 uppercase tracking-widest">{{ $t('tools.chaos.reports.automation_gap') }}</span>
            <p class="text-2xl font-bold">{{ 100 - chaosScore }}%</p>
            <p class="text-sm text-white/30">{{ isRTL ? 'فرصة نمو مهدرة في الكفاءة' : 'Missed growth opportunity' }}</p>
          </div>
        </div>
      </div>

      <div class="glass-card p-8 text-right">
        <h3 class="text-2xl font-bold mb-6">{{ $t('tools.chaos.reports.action_plan') }}</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div v-for="(rec, i) in leadStore.currentResult?.recommendations" :key="i" class="flex gap-4 p-4 rounded-xl bg-white/5 border border-white/5 hover:border-green-500/30 transition-all">
            <div class="w-8 h-8 rounded-full bg-green-500/20 text-green-400 flex items-center justify-center shrink-0 font-bold">
              {{ i + 1 }}
            </div>
            <p class="text-white/80 leading-relaxed">{{ rec }}</p>
          </div>
        </div>
      </div>

      <div class="flex flex-wrap gap-4 justify-center">
        <button @click="exportToPDF('report-content', 'whatsapp-audit')" class="px-8 py-4 bg-white/10 hover:bg-white/20 rounded-xl font-bold flex items-center gap-2 transition-all">
          <LucideDownload class="w-5 h-5" /> {{ $t('common.download_report') }}
        </button>
        <button @click="sendWhatsApp" class="px-8 py-4 bg-[#25D366] hover:bg-[#1ea952] rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-green-500/20">
          <LucideMessageCircle class="w-5 h-5" /> {{ $t('common.send_whatsapp') }}
        </button>
      </div>
    </div>
  </div>
</template>
