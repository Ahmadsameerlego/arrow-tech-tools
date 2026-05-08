<script setup lang="ts">
import { LucideClipboardCheck, LucideCheckCircle2, LucideDownload, LucideMessageCircle } from 'lucide-vue-next'

const { t } = useI18n()
const leadStore = useLeadStore()
const { exportToPDF } = useExporter()
const { isRTL } = useIsRTL()

const currentQuestion = ref(0)
const showReport = ref(false)
const showLeadForm = ref(false)

const questions = [
  {
    id: 'support',
    text: 'ازاي بتتعاملوا مع استفسارات العملاء ومشاكلهم؟',
    enText: 'How do you handle customer inquiries and issues?',
    options: [
      { text: 'شيتات إكسيل وتسجيل يدوي لكل عميل', enText: 'Excel sheets and manual logging for each customer', score: 10 },
      { text: 'عن طريق الواتساب فقط (حسابات شخصية)', enText: 'WhatsApp only (personal accounts)', score: 5 },
      { text: 'عندنا أدوات مساعدة بسيطة بس مش مربوطة ببعض', enText: 'We have some basic tools but they are not integrated', score: 40 },
      { text: 'نظام تيكيتات (Ticketing) مربوط بالمخزون والشحن', enText: 'Ticketing system integrated with inventory and shipping', score: 100 }
    ]
  },
  {
    id: 'followup',
    text: 'ازاي بتتابعوا العملاء المهتمين (Leads) عشان يحولوا لطلبات؟',
    enText: 'How do you follow up with leads to convert them into orders?',
    options: [
      { text: 'مفيش متابعة حقيقية، اللي بيطلب بيطلب', enText: 'No real follow-up, whoever orders, orders', score: 0 },
      { text: 'بالذاكرة أو بنرجع لدردشات الواتساب القديمة', enText: 'By memory or by going back to old WhatsApp chats', score: 10 },
      { text: 'شيتات جوجل مشتركة بين فريق المبيعات', enText: 'Shared Google Sheets among the sales team', score: 30 },
      { text: 'خطوات بيع (Pipeline) واضحة وتنبيهات أوتوماتيكية', enText: 'Clear sales pipeline and automatic notifications', score: 100 }
    ]
  },
  {
    id: 'team',
    text: 'فريق العمل بينسق إزاي في حالة وجود مشاكل في الطلبات؟',
    enText: 'How does the team coordinate on order-related issues?',
    options: [
      { text: 'بنتكلم مع بعض في المكتب أو مكالمات', enText: 'Talking to each other in the office or calls', score: 0 },
      { text: 'جروبات واتساب لكل قسم', enText: 'WhatsApp groups for each department', score: 20 },
      { text: 'أدوات إدارة مهام (Trello/Asana)', enText: 'Task management tools (Trello/Asana)', score: 60 },
      { text: 'سيستم داخلي موحد لكل الأقسام', enText: 'Unified internal system for all departments', score: 100 }
    ]
  },
  {
    id: 'data',
    text: 'هل عندكم قاعدة بيانات موحدة لكل العملاء وتاريخ مشترياتهم؟',
    enText: 'Do you have a unified database for all customers and purchase history?',
    options: [
      { text: 'لأ، البيانات متوزعة في كذا مكان', enText: 'No, data is scattered in several places', score: 0 },
      { text: 'أيوه، في ملفات إكسيل كبيرة', enText: 'Yes, in large Excel files', score: 40 },
      { text: 'أيوه، متسجلة على منصة المتجر (سلة/زد/شوبيفاي)', enText: 'Yes, recorded on the store platform (Salla/Zid/Shopify)', score: 70 },
      { text: 'أيوه، في سيستم CRM مخصص ومفصل', enText: 'Yes, in a dedicated and detailed CRM system', score: 100 }
    ]
  }
]

const answers = ref<number[]>([])

const totalScore = computed(() => {
  if (answers.value.length === 0) return 0
  const sum = answers.value.reduce((a, b) => a + b, 0)
  return Math.round(sum / questions.length)
})

const progress = computed(() => ((currentQuestion.value) / questions.length) * 100)

const handleAnswer = (score: number) => {
  answers.value.push(score)
  if (currentQuestion.value < questions.length - 1) {
    currentQuestion.value++
  } else {
    showLeadForm.value = true
  }
}

const handleLeadSuccess = async () => {
  await leadStore.saveResult({
    toolId: 'crm-readiness-test',
    inputs: { answers: answers.value },
    results: { score: totalScore.value },
    score: totalScore.value,
    recommendations: [
      totalScore.value < 50 
        ? (isRTL.value ? 'تحذير: عملك بيعتمد بالكامل على مجهود الأفراد مش قوة السيستم، وده هيخلي التوسع مستحيل.' : 'Warning: Your business depends on individual effort, not system power, making scaling impossible.')
        : (isRTL.value ? 'عندك أساس كويس، بس محتاج تربط البيانات ببعضها عشان تعلي كفاءة الفريق.' : 'You have a good base, but you need to link data to increase team efficiency.'),
      isRTL.value ? 'لازم تبدأ تجمع بيانات عملائك في مكان واحد بعيد عن شات الواتساب.' : 'You must start collecting customer data in one place away from WhatsApp chats.',
      isRTL.value ? 'أتمتة المتابعة (Automated Follow-up) ممكن تزود مبيعاتك بنسبة 30% بدون تعيين موظفين جدد.' : 'Automated follow-up can increase sales by 30% without new hires.'
    ]
  })
  showLeadForm.value = false
  showReport.value = true
}

const chartOptions = {
  chart: { type: 'radialBar', background: 'transparent' },
  theme: { mode: 'dark' },
  plotOptions: {
    radialBar: {
      hollow: { size: '70%' },
      dataLabels: {
        name: { show: false },
        value: {
          fontSize: '36px',
          fontWeight: 'bold',
          color: '#fff',
          offsetY: 10,
          formatter: (val: number) => `${val}%`
        }
      }
    }
  },
  colors: ['#6366f1'],
}

const chartSeries = computed(() => [totalScore.value])
const sendWhatsApp = () => {
  const message = `مرحباً آرو تيك! لقد أجريت اختبار جاهزية الـ CRM وكانت النتيجة هي ${totalScore.value}%. أحتاج لاستشارة حول تحسين عملياتي.`
  window.open(`https://wa.me/201000000000?text=${encodeURIComponent(message)}`, '_blank')
}
</script>

<template>
  <div class="container mx-auto px-6 max-w-4xl">
    <ToolHeader 
      title="CRM Readiness Test" 
      subtitle="Expose the operational chaos in your business. Are you ready for a CRM or are you still scaling manual labor?"
      :icon="LucideClipboardCheck"
    />

    <!-- Progress Bar -->
    <div v-if="!showReport && !showLeadForm" class="mb-12">
      <div class="flex justify-between text-sm text-white/50 mb-2">
        <span>{{ isRTL ? `سؤال ${currentQuestion + 1} من ${questions.length}` : `Question ${currentQuestion + 1} of ${questions.length}` }}</span>
        <span>{{ Math.round(progress) }}% {{ isRTL ? 'مكتمل' : 'Complete' }}</span>
      </div>
      <div class="w-full h-2 bg-white/5 rounded-full overflow-hidden">
        <div class="h-full bg-indigo-500 transition-all duration-500" :style="{ width: `${progress}%` }"></div>
      </div>
    </div>

    <!-- Quiz -->
    <div v-if="!showReport && !showLeadForm" class="glass-card p-10 md:p-16">
      <h3 class="text-3xl font-bold mb-12 text-center">
        {{ $t(`tools.crm.questions.${questions[currentQuestion].id}`) }}
      </h3>
      
      <div class="grid grid-cols-1 gap-6">
        <button 
          v-for="(option, idx) in questions[currentQuestion].options" 
          :key="idx"
          @click="handleAnswer(option.score)"
          class="group p-6 rounded-2xl border border-white/10 bg-white/5 hover:bg-indigo-500/10 hover:border-indigo-500/50 transition-all text-right flex items-center justify-between"
        >
          <div class="w-6 h-6 rounded-full border-2 border-white/20 group-hover:border-indigo-500 transition-colors"></div>
          <span class="text-lg group-hover:text-white transition-colors">
            {{ isRTL ? option.text : option.enText }}
          </span>
        </button>
      </div>
    </div>

    <!-- Lead Form -->
    <LeadForm v-if="showLeadForm" toolId="crm-readiness-test" :onSuccess="handleLeadSuccess" />

    <!-- Report -->
    <div v-if="showReport" id="report-content" class="space-y-8 animate-in zoom-in duration-700">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div class="glass-card p-10 flex flex-col items-center text-center">
          <h3 class="text-2xl font-bold mb-8">{{ $t('tools.crm.diagnostics.title') }}</h3>
          <div class="w-full h-[300px]">
            <ClientOnly>
              <apexchart type="radialBar" height="100%" width="100%" :options="chartOptions" :series="chartSeries"></apexchart>
            </ClientOnly>
          </div>
          <p class="text-xl font-bold mt-4" :class="totalScore < 50 ? 'text-red-400' : 'text-green-400'">
            {{ totalScore < 50 ? $t('tools.crm.diagnostics.chaos_detected') : $t('tools.crm.diagnostics.ready_to_scale') }}
          </p>
        </div>

        <div class="glass-card p-10">
          <h3 class="text-2xl font-bold mb-6">{{ $t('tools.crm.diagnostics.expert_analysis') }}</h3>
          <div class="space-y-6">
            <div class="p-5 rounded-xl bg-white/5 border border-white/10 text-right">
              <span class="text-xs font-bold text-cyan-400 uppercase tracking-widest block mb-2">{{ $t('tools.crm.diagnostics.current_diagnosis') }}</span>
              <p class="text-white/80 leading-relaxed">
                {{ totalScore < 50 
                  ? (isRTL ? 'البيزنس بتاعك بيعتمد حالياً على العمل اليدوي بشكل مفرط. ده هو العدو الأول لأي متجر إلكتروني بيطمح للوصول لأرقام كبيرة في السوق العربي.' : 'Your business currently depends excessively on manual labor. This is the #1 enemy of any e-commerce store aspiring to reach high-7-figure sales.') 
                  : (isRTL ? 'عندك بعض الأنظمة، لكن لسه فيه فجوات في مركزية البيانات بتمنعك من الوصول لمبيعات الـ 7 أرقام شهرياً.' : 'You have some systems in place, but there are still gaps in data centralization preventing you from reaching 7-figure monthly sales.') 
                }}
              </p>
            </div>
            
            <div class="p-5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-right">
              <span class="text-xs font-bold text-indigo-400 uppercase tracking-widest block mb-2">{{ $t('tools.crm.diagnostics.growth_barrier') }}</span>
              <p class="text-white/80 leading-relaxed">
                {{ isRTL ? 'بدون سيستم CRM حقيقي، إنت غالباً بتخسر من 15% لـ 25% من مبيعاتك المحتملة بسبب ضعف المتابعة وتشتت بيانات العملاء.' : 'Without a real CRM system, you are likely losing 15% to 25% of your potential sales due to poor follow-up and scattered customer data.' }}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div class="glass-card p-10">
        <h3 class="text-2xl font-bold mb-8 text-right">{{ isRTL ? 'التوصيات الاستراتيجية' : 'Strategic Recommendations' }}</h3>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div v-for="(rec, i) in leadStore.currentResult?.recommendations" :key="i" class="p-6 rounded-2xl border border-white/5 bg-white/5 hover:border-cyan-500/30 transition-all text-right">
            <LucideCheckCircle2 class="text-cyan-400 mb-4 w-6 h-6 ml-auto" />
            <p class="font-medium text-white/90 leading-relaxed">{{ rec }}</p>
          </div>
        </div>
      </div>

      <div class="flex justify-center gap-6">
        <button @click="exportToPDF('report-content', 'crm-readiness')" class="px-8 py-4 glass-card font-bold flex items-center gap-2 hover:bg-white/10 transition-all">
          <LucideDownload class="w-5 h-5" /> {{ $t('common.download_report') }}
        </button>
        <button @click="sendWhatsApp" class="px-8 py-4 bg-gradient-to-r from-indigo-600 to-indigo-500 rounded-xl font-bold flex items-center gap-2 hover:scale-105 transition-all">
          <LucideMessageCircle class="w-5 h-5" /> {{ $t('common.send_whatsapp') }}
        </button>
      </div>
    </div>
  </div>
</template>
