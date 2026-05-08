<script setup lang="ts">
import { LucideTarget, LucideCheckCircle2, LucideDownload, LucideMessageCircle } from 'lucide-vue-next'

const leadStore = useLeadStore()
const { exportToPDF } = useExporter()

const showReport = ref(false)
const showLeadForm = ref(false)

const options = [
  { id: 'conversion', text: 'ضعف نسبة التحويل على المتجر (Conversion Rate)', enText: 'Low Store Conversion Rate', weight: 30 },
  { id: 'retention', text: 'صعوبة إعادة العملاء للشراء مرة تانية (Retention)', enText: 'Customer Retention Challenges', weight: 40 },
  { id: 'ops', text: 'فوضى تشغيلية (العمل اليدوي بياخد وقت الفريق كله)', enText: 'Operational Chaos (Manual Work Overload)', weight: 50 },
  { id: 'shipping', text: 'تكاليف شحن ومرتجعات عالية جداً', enText: 'High Shipping & Return Costs', weight: 35 },
  { id: 'ads', text: 'ارتفاع تكلفة الاستحواذ على العميل (CAC)', enText: 'High Customer Acquisition Cost (CAC)', weight: 25 }
]

const selected = ref<string[]>([])
const { isRTL } = useIsRTL()

const handleComplete = () => {
  showLeadForm.value = true
}

const handleLeadSuccess = async () => {
  await leadStore.saveResult({
    toolId: 'growth-bottleneck-detector',
    inputs: { selected: selected.value },
    results: { count: selected.value.length },
    score: selected.value.length * 20,
    recommendations: [
      isRTL.value ? 'الأولوية القصوى هي معالجة العائق الرئيسي: ' + (options.find(o => o.id === selected.value[0])?.text || 'الكفاءة التشغيلية') : 'Priority #1 is addressing: ' + (options.find(o => o.id === selected.value[0])?.enText || 'Operational Efficiency'),
      isRTL.value ? 'وجه 70% من مجهود الفريق لحل العوائق دي قبل ما تفكر تزود ميزانية الإعلانات.' : 'Direct 70% of team effort to these bottlenecks before scaling ad spend.',
      isRTL.value ? 'احجز جلسة استشارية فورية لتحليل أعمق للفجوات التشغيلية في متجرك.' : 'Book a consultation for a deeper operational gap analysis.'
    ]
  })
  showLeadForm.value = false
  showReport.value = true
}

const sendWhatsApp = () => {
  const message = `مرحباً آرو تيك! لقد أجريت اختبار عوائق النمو واكتشفت ${selected.value.length} عوائق رئيسية لنمو متجري. أحتاج لمساعدتكم في حلها.`
  window.open(`https://wa.me/201000000000?text=${encodeURIComponent(message)}`, '_blank')
}
</script>

<template>
  <div class="container mx-auto px-6 max-w-4xl text-right">
    <ToolHeader 
      :title="$t('tools.bottleneck.title')" 
      :subtitle="$t('tools.bottleneck.subtitle')"
      :icon="LucideTarget"
    />

    <div v-if="!showReport && !showLeadForm" class="glass-card p-12">
      <h3 class="text-2xl font-bold mb-8 text-center">{{ $t('tools.bottleneck.question') }}</h3>
      <div class="grid grid-cols-1 gap-4 mb-12">
        <button 
          v-for="opt in options" 
          :key="opt.id"
          @click="selected.includes(opt.id) ? selected = selected.filter(id => id !== opt.id) : selected.push(opt.id)"
          :class="[
            'p-6 rounded-2xl border-2 transition-all text-right flex items-center justify-between group',
            selected.includes(opt.id) ? 'bg-indigo-500/10 border-indigo-500 text-white' : 'bg-white/5 border-white/10 text-white/50 hover:border-white/20'
          ]"
        >
          <div :class="['w-6 h-6 rounded-full border-2 transition-all', selected.includes(opt.id) ? 'bg-indigo-500 border-indigo-500' : 'border-white/20']"></div>
          <span class="text-lg font-medium group-hover:text-white transition-colors">
            {{ isRTL ? opt.text : opt.enText }}
          </span>
        </button>
      </div>

      <button @click="handleComplete" class="w-full py-5 bg-indigo-600 hover:bg-indigo-500 rounded-2xl font-bold text-xl transition-all shadow-xl shadow-indigo-500/20">
        {{ $t('tools.bottleneck.cta') }}
      </button>
    </div>

    <LeadForm v-if="showLeadForm" toolId="growth-bottleneck-detector" :onSuccess="handleLeadSuccess" />

    <div v-if="showReport" id="report-content" class="space-y-8 animate-in fade-in duration-700 text-right">
      <div class="glass-card p-12 text-center">
        <h3 class="text-3xl font-black mb-6">{{ $t('tools.bottleneck.reports.title') }}</h3>
        <p class="text-white/50 mb-12">{{ $t('tools.bottleneck.reports.subtitle', { count: selected.length }) }}</p>
        
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 text-right">
          <div v-for="id in selected" :key="id" class="p-6 rounded-2xl bg-indigo-500/5 border border-indigo-500/20 text-right">
            <LucideTarget class="text-indigo-400 mb-4 w-6 h-6 ml-auto" />
            <h4 class="font-bold text-lg mb-2">{{ isRTL ? options.find(o => o.id === id)?.text : options.find(o => o.id === id)?.enText }}</h4>
            <p class="text-sm text-white/40">{{ $t('tools.bottleneck.reports.impact_desc', { percent: Math.round(Math.random() * 20 + 10) }) }}</p>
          </div>
        </div>
      </div>

      <div class="glass-card p-8 text-right">
        <h3 class="text-2xl font-bold mb-6">{{ $t('tools.bottleneck.reports.action_plan') }}</h3>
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
        <button @click="exportToPDF('report-content', 'bottleneck-audit')" class="px-8 py-4 bg-white/10 hover:bg-white/20 rounded-xl font-bold flex items-center gap-2 transition-all">
          <LucideDownload class="w-5 h-5" /> {{ $t('common.download_report') }}
        </button>
        <button @click="sendWhatsApp" class="px-8 py-4 bg-[#25D366] hover:bg-[#1ea952] rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-green-500/20">
          <LucideMessageCircle class="w-5 h-5" /> {{ $t('common.send_whatsapp') }}
        </button>
      </div>
    </div>
  </div>
</template>
