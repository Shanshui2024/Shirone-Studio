export type SettingField = {
  key:string
  label:string
  type:'text'|'textarea'|'toggle'|'number'|'select'|'lines'|'image'|'banners'|'rows'|
    'base'|'zone'|'url'|'uid'|'env'|'snapshot'|'directory'
  min?:number
  max?:number
  step?:number
  fallback?:boolean
  choices?:Record<string,string>
  columns?:Record<string,string>
}
export type SettingGroup = {title:string; fields:SettingField[]; note?:string}
export const settingGroups:Record<string, SettingGroup[]>
export const languages:Record<string,string>
