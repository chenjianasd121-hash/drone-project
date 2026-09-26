import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { FormValues, PrototypeRow } from '@/types/prototype'

export const useWorkspaceStore = defineStore('workspace', () => {
  const dialog = ref('')
  const selectedIds = ref<string[]>([])
  const pendingSettings = ref<{ id: string; values: FormValues; version: number } | null>(null)
  const revision = ref(0)
  const subject = ref<PrototypeRow | null>(null)
  const displayValues = ref<Record<string, string>>({})
  const inspectionTarget = ref<PrototypeRow | null>(null)
  function open(id: string, ids: string[] = []) {
    selectedIds.value = [...ids]
    dialog.value = id
  }
  function close() {
    dialog.value = ''
    selectedIds.value = []
    pendingSettings.value = null
    subject.value = null
    displayValues.value = {}
  }
  function changed() {
    revision.value++
  }
  return {
    dialog,
    selectedIds,
    pendingSettings,
    revision,
    subject,
    displayValues,
    inspectionTarget,
    open,
    close,
    changed,
  }
})
