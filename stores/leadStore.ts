import { defineStore } from 'pinia'

export interface Lead {
  name: string
  email: string
  phone: string
  company: string
  timestamp: number
  sessionId: string
}

export interface ToolResult {
  toolId: string
  inputs: any
  results: any
  score: number
  recommendations: string[]
  timestamp: number
}

export const useLeadStore = defineStore('leads', {
  state: () => ({
    leads: [] as Lead[],
    results: [] as ToolResult[],
    currentLead: null as Lead | null,
    currentResult: null as ToolResult | null
  }),
  
  actions: {
    async initStore() {
      const { retrieve } = useStorage()
      const savedLeads = await retrieve('arrow_leads')
      const savedResults = await retrieve('arrow_results')
      if (savedLeads) this.leads = savedLeads.data
      if (savedResults) this.results = savedResults.data
    },

    async saveLead(lead: Omit<Lead, 'timestamp' | 'sessionId'>) {
      const { save, useBrowserSession } = useStorage()
      const newLead: Lead = {
        ...lead,
        timestamp: Date.now(),
        sessionId: useBrowserSession()
      }
      this.leads.push(newLead)
      this.currentLead = newLead
      await save('arrow_leads', this.leads)
    },

    async saveResult(result: Omit<ToolResult, 'timestamp'>) {
      const { save } = useStorage()
      const newResult: ToolResult = {
        ...result,
        timestamp: Date.now()
      }
      this.results.push(newResult)
      this.currentResult = newResult
      await save('arrow_results', this.results)
    }
  }
})
