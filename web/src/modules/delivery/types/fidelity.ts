// Presentation-only models for the supplied HTML states, not backend DTOs.
export interface FidelityRecord {
  key: string
  variant: number
  texts: string[]
  className: string
  search: string
}
export interface FidelitySeed {
  id: string
  path: string
  role: string
  source: string
  form: Record<string, string | boolean>
  fields: {
    key: string
    mode: string
    label: string
    disabled: boolean
    readonly: boolean
    initial: string | boolean
  }[]
  groups: { key: string; className: string; records: FidelityRecord[] }[]
}
