// Auto-imported composable to expose isRTL across all pages and components
export const useIsRTL = () => {
  const { locale } = useI18n()
  const isRTL = computed(() => locale.value === 'ar')
  return { isRTL }
}
