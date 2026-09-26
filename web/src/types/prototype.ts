// Mock-only presentation models. These are not HTTP DTOs.
export type FieldValue = string | number | boolean
export type FormValues = Record<string, FieldValue>
export interface PrototypeField {
  key: string
  label: string
  type: string
  options: string[]
  filter: boolean
  required: boolean
  locked: boolean
  maxLength: number
}
export interface PrototypeRow {
  id: string
  variant: number
  values: string[]
  search: string
  disabled: boolean
  busy: boolean
}
export interface PrototypeSeed {
  id: string
  parent?: string
  next?: string
  theme: string
  bodyClass: string
  fields: PrototypeField[]
  tables: PrototypeRow[][]
  initial: FormValues
  stats: { label: string; initial: number }[]
}
export interface PageSnapshot {
  tables: PrototypeRow[][]
  form: FormValues
  stats: number[]
  version: number
}
