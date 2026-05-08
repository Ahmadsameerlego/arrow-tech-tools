<script setup lang="ts">
const props = defineProps<{
  toolId: string
  onSuccess: () => void
}>()

const leadStore = useLeadStore()
const form = reactive({
  name: '',
  email: '',
  phone: '',
  company: ''
})

const loading = ref(false)

const handleSubmit = async () => {
  loading.value = true
  // Simulate delay
  await new Promise(resolve => setTimeout(resolve, 1000))
  await leadStore.saveLead(form)
  loading.value = false
  props.onSuccess()
}
</script>

<template>
  <div class="glass-card p-10 md:p-16 text-center relative overflow-hidden animate-in fade-in zoom-in duration-500 max-w-2xl mx-auto">
    <div class="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 blur-[80px] -z-10"></div>
    
    <div class="w-20 h-20 bg-indigo-500/10 rounded-3xl flex items-center justify-center mx-auto mb-10 text-indigo-400 rotate-3">
      <LucideLock class="w-10 h-10" />
    </div>

    <h2 class="text-3xl font-black mb-4">{{ $t('common.lead_form.title') }}</h2>
    <p class="text-white/50 text-lg mb-12 max-w-md mx-auto leading-relaxed">
      {{ $t('common.lead_form.subtitle') }}
    </p>

    <form @submit.prevent="handleSubmit" class="space-y-6 text-right">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div class="space-y-2">
          <label class="text-sm font-bold text-white/40 mr-2">{{ $t('common.lead_form.name') }}</label>
          <input v-model="form.name" required type="text" class="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:border-indigo-500 transition-all outline-none">
        </div>
        <div class="space-y-2">
          <label class="text-sm font-bold text-white/40 mr-2">{{ $t('common.lead_form.company') }}</label>
          <input v-model="form.company" required type="text" class="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:border-indigo-500 transition-all outline-none">
        </div>
      </div>

      <div class="space-y-2 text-right">
        <label class="text-sm font-bold text-white/40 mr-2">{{ $t('common.lead_form.phone') }}</label>
        <div class="relative">
          <input v-model="form.phone" required type="tel" class="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:border-[#25D366] transition-all outline-none" dir="ltr">
          <LucideMessageCircle class="absolute right-6 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20" />
        </div>
      </div>

      <button 
        type="submit" 
        :disabled="loading"
        class="w-full py-5 bg-gradient-to-r from-indigo-600 to-indigo-500 rounded-2xl font-black text-xl hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-indigo-500/20 disabled:opacity-50"
      >
        <span v-if="!loading">{{ $t('common.lead_form.submit') }}</span>
        <span v-else class="flex items-center justify-center gap-2">
          <div class="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
          {{ $t('common.lead_form.processing') }}
        </span>
      </button>

      <p class="text-xs text-white/20 text-center">
        {{ $t('common.lead_form.privacy_notice') }}
      </p>
    </form>
  </div>
</template>
