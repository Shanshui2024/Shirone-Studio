import { isAlias, isMap, visit } from 'yaml'
import { settingGroups } from './setting-fields.mjs'

export const extraFields = new Map(Object.entries(settingGroups).map(([kind, groups]) => [
  `config/${kind}.yaml`, new Map(groups.flatMap(group => group.fields.map(field => [field.key, field]))),
]))

function fail(message) { throw Object.assign(new Error(message), { status:400 }) }
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value)
const text = value => typeof value === 'string' && value.length <= 10000 && value.isWellFormed() && !value.includes('\0')

function address(value, image=false) {
  if (!text(value) || value !== value.trim() || /^\/\//.test(value) || /[\\\x00-\x1f]/.test(value)) return false
  if (image && (!value || /\s/.test(value))) return false
  if (!/^[a-z][a-z\d+.-]*:/i.test(value)) return true
  if (!image && /^(mailto|tel):[^\s]+$/i.test(value)) return true
  if (!/^https?:\/\/[^/\s]/i.test(value) || !URL.canParse(value)) return false
  const url = new URL(value)
  return !url.username && !url.password
}

function validRows(field, value) {
  if (!Array.isArray(value) || value.length > 250) return false
  const keys = new Set()
  return value.every(row => {
    if (!record(row) || !Object.entries(row).every(([k,v])=>Object.hasOwn(field.columns,k) && text(v))) return false
    if (field.key === 'links') return !!row.name?.trim() && !!row.url?.trim() && address(row.url) && text(row.icon)
    if (!row.key?.trim() || row.key !== row.key.trim() || !row.label?.trim() || keys.has(row.key)) return false
    keys.add(row.key)
    return true
  })
}

function valid(field, value) {
  const images = list => Array.isArray(list) && list.length <= 128 && list.every(src => address(src,true))
  switch (field.type) {
    case 'toggle': return typeof value === 'boolean'
    case 'number': return Number.isFinite(value) && value >= field.min && value <= field.max &&
      (field.step !== 1 || Number.isInteger(value))
    case 'select': return text(value) && Object.hasOwn(field.choices,value)
    case 'rows': return validRows(field,value)
    case 'lines': return Array.isArray(value) && value.length <= 1000 && value.every(text)
    case 'banners': return images(value) || (record(value) && Object.keys(value).length === 2 &&
      images(value.light) && images(value.dark))
    case 'zone':
      if (!text(value) || !value || value.startsWith('+') || value.startsWith('-')) return false
      try { new Intl.DateTimeFormat('en',{timeZone:value}); return true } catch { return false }
    case 'base': return text(value) && /^\/(?!\/)/.test(value) && !/[?#\\\s]/.test(value) && !value.split('/').includes('..')
    case 'url': return address(value)
    case 'image': return address(value,true)
    case 'uid': return text(value) && /^\d*$/.test(value)
    case 'env': return text(value) && /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(value)
    case 'snapshot': return text(value) && /^[\w-]+\.json$/.test(value)
    case 'directory': return text(value) && /^src\/data\/[\w-]+(?:\/[\w-]+)*$/.test(value)
    default: return text(value)
  }
}

export function validateExtra(field, value) {
  // null removes an override; explicit false, 0, empty strings and empty lists are distinct.
  if (value !== null && !valid(field,value)) {
    const hint = field.type==='rows' ? (field.key==='links'?'请检查名称、图标和链接地址':'请填写分类名称和不重复的标识') :
      field.type==='number'?`要求 ${field.min} 到 ${field.max}${field.step===1?' 的整数':''}` :
      field.type==='zone'?'请填写有效时区，如 Asia/Shanghai' :
      field.type==='directory'?'请使用 src/data/ 下的子目录' :
      field.type==='snapshot'?'请使用文件名，如 bangumi.json' : '请检查格式或可选值'
    fail(`${field.label}无效，${hint}。`)
  }
}

// A nonstandard value must not expose arbitrary YAML or block editing unrelated settings.
export function readExtra(doc, field) {
  const parts = field.key.split('.')
  let node = doc.contents
  for (const part of parts) {
    if (!isMap(node) || node.anchor) fail('配置包含不可编辑的父节点')
    if (!node.has(part)) return undefined
    node = node.get(part,true)
    if (parts[0] === 'texture' && part === 'texture' && typeof node?.value === 'boolean' && !node.anchor) {
      return field.key==='texture.enable' ? node.value : undefined
    }
  }
  visit(node, (_,child) => { if (child?.anchor || isAlias(child)) fail('配置项包含引用') })
  const value = node.toJS(doc,{maxAliasCount:0})
  if (field.key==='banner.homeText.subtitle' && text(value)) return [value]
  if (!valid(field,value)) fail('现有字段格式不兼容')
  return value
}

export function editExtra(doc, field, value) {
  const parts = field.key.split('.')
  if (parts[0]==='texture' && typeof doc.get('texture')==='boolean') {
    doc.set('texture',doc.createNode({enable:doc.get('texture')}))
  }
  if (value===null) {
    doc.deleteIn(parts)
    return
  }
  const before = doc.getIn(parts,true)
  if (typeof value !== 'object') {
    doc.setIn(parts,value)
    return
  }
  const next = doc.createNode(value)
  if (before) {
    next.commentBefore = before.commentBefore
    next.comment = before.comment
    next.spaceBefore = before.spaceBefore
  }
  doc.setIn(parts,next)
}
