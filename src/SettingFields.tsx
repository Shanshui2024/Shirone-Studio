import { ArrowDown, ArrowUp, ChevronDown, ImagePlus, Plus, RotateCcw, Trash2 } from 'lucide-react'
import { settingGroups, type SettingField } from '../server/setting-fields.mjs'
import { ChoiceSelect } from './ChoiceSelect'
import { useConfirm } from './Confirm'
import './setting-fields.css'

type Row = Record<string,string>
type Pair = {light:string[];dark:string[]}
type Value = string | number | boolean | string[] | Row[] | Pair | null
export type Fields = Record<string,Value>
export type Settings = {path:string; revision:string|null; fields:Fields; blocked?:string[]; error?:string}
type PickImage = (apply:(url:string)=>void)=>void
type Props = {
  kind:string; fields:Fields; blocked?:string[]; change:(key:string,value:Value)=>void
  pick?:PickImage; readOnly:boolean
}

// An absent override is different from an empty list, false, or a zero opacity.
export function changes(original:Fields, draft:Fields) {
  return Object.fromEntries(Object.entries(draft).filter(([key,value])=>{
    const previous = original[key] ?? (key==='favicon' ? [] : null)
    return JSON.stringify(previous)!==JSON.stringify(value)
  }))
}

function RowTools<T>({label,items,index,update}:{label:string;items:T[];index:number;update:(items:T[])=>void}) {
  const move = (step:number)=>{
    const next = items.slice()
    next.splice(index+step,0,...next.splice(index,1))
    update(next)
  }
  const name = `${label} ${index+1}`
  return <div className="sf-tools">
    <button type="button" className="icon-button" aria-label={'上移'+name} disabled={!index}
      onClick={()=>move(-1)}><ArrowUp size={15}/></button>
    <button type="button" className="icon-button" aria-label={'下移'+name} disabled={index===items.length-1}
      onClick={()=>move(1)}><ArrowDown size={15}/></button>
    <button type="button" className="icon-button" aria-label={'移除'+name}
      onClick={()=>update(items.filter((_,i)=>i!==index))}><Trash2 size={15}/></button>
  </div>
}

function Records({field,items,update,readOnly}:{field:SettingField;items:Row[];update:(value:Row[])=>void;readOnly:boolean}) {
  const categories=field.key==='categories'
  const empty:Row=categories?{key:'',label:''}:{name:'',url:'',icon:''}
  return <div className="sf-list">
    {items.map((item,index)=><div className="sf-record" key={index}>
      <div className="sf-heading">
        <strong>{field.label} {index+1}</strong>
        {!readOnly && <RowTools label={field.label} items={items} index={index} update={update}/>}
      </div>
      <div className="sf-grid">
        {Object.entries(field.columns!).map(([key,label])=><label key={key}>{label}
          <input aria-label={`${label.startsWith(field.label)?label:field.label+label} ${index+1}`} value={item[key]??''} placeholder={key==='icon'?'Iconify 图标名':undefined}
            onChange={e=>{
              const next={...item,[key]:e.target.value}
              if(!next[key] && !Object.hasOwn(empty,key)) delete next[key]
              update(items.map((row,i)=>index===i?next:row))
            }}/>
        </label>)}
      </div>
    </div>)}
    {!readOnly && <button className="btn sf-add" type="button" onClick={()=>update([...items,empty])}>
      <Plus size={15}/>添加{field.label}
    </button>}
  </div>
}

function ImageInput({label,value,update,pick}:{label:string;value:string;update:(value:string)=>void;pick?:PickImage}) {
  return <div className="sf-image">
    <input aria-label={label} placeholder="图片路径或网址" value={value} onChange={e=>update(e.target.value)}/>
    {pick && <button className="btn" type="button" aria-label={'选择'+label} title="从媒体库选择"
      onClick={()=>pick(update)}><ImagePlus size={16}/></button>}
  </div>
}

function Lines({label,items,update,readOnly,images,pick}:{
  label:string;items:string[];update:(items:string[])=>void;readOnly:boolean;images?:boolean;pick?:PickImage
}) {
  return <div className="sf-list">
    {items.map((item,index)=>{
      const set=(value:string)=>update(items.map((v,i)=>i===index?value:v))
      const name=`${label} ${index+1}`
      return <div className="sf-line" key={index}>
        {images?<ImageInput label={name} value={item} update={set} pick={pick}/>:
          <input aria-label={name} value={item} onChange={event=>set(event.target.value)}/>}
        {!readOnly && <RowTools label={label} items={items} index={index} update={update}/>}
      </div>
    })}
    {!readOnly && <div className="sf-add">
      <button className="btn" type="button" onClick={()=>update([...items,''])}><Plus size={15}/>添加{label}</button>
      {pick && images && <button type="button" className="btn" aria-label={'从媒体库添加'+label}
        onClick={()=>pick(url=>update([...items,url]))}><ImagePlus size={15}/>媒体库</button>}
    </div>}
  </div>
}

function Banners({value,label,update,readOnly,pick}:{
  value:string[]|Pair;label:string;update:(value:string[]|Pair)=>void;readOnly:boolean;pick?:PickImage
}) {
  const confirm=useConfirm()
  async function switchMode() {
    if(Array.isArray(value)) update({light:value,dark:value.slice()})
    else if(JSON.stringify(value.light)===JSON.stringify(value.dark) || await confirm({
      title:'合并明暗横幅？',message:`${label}将仅保留浅色图片列表。保存前仍可撤销更改。`,
      tone:'warning',cancel:'取消',accept:'使用浅色列表',
    })) update(value.light)
  }
  return <div className="sf-list">
    <button type="button" className="sf-toggle" role="switch" aria-label={`${label}区分明暗`}
      aria-checked={!Array.isArray(value)} onClick={switchMode}>浅色和深色使用不同图片<i/></button>
    {Array.isArray(value)?<Lines images {...{label,pick,readOnly}} items={value} update={update}/>:
      (['light','dark'] as const).map(mode=><div className="sf-list" key={mode}>
        <strong>{mode==='light'?'浅色':'深色'}</strong>
        <Lines images {...{pick,readOnly}} label={(mode==='light'?'浅色':'深色')+label}
          items={value[mode]} update={items=>update({...value,[mode]:items})}/>
      </div>)}
  </div>
}

function Control({field,value,update,pick,readOnly}:{
  field:SettingField;value:Value;update:(value:Value)=>void;pick?:PickImage;readOnly:boolean
}) {
  const {type,label}=field
  switch (type) {
    case 'toggle': {
      const enabled=Boolean(value??field.fallback)
      return <button type="button" role="switch" className="sf-toggle" aria-label={label}
        aria-checked={enabled} onClick={()=>update(!enabled)}>{enabled?'开启':'关闭'}<i/></button>
    }
    case 'select':
      return <ChoiceSelect label={label} value={String(value??'')} placeholder="跟随主题" onChange={update}
        options={Object.entries(field.choices!).map(([value,label])=>({value,label}))}/>
    case 'number':
      return <div className="sf-number">
        {field.key==='themeColor.hue' && <input type="range" min={0} max={360} value={Number(value??315)}
          aria-label="拖动选择色相" onChange={e=>update(e.target.valueAsNumber)}/>}
        <input type="number" aria-label={label} min={field.min} max={field.max} step={field.step}
          placeholder={`${field.min} – ${field.max}`} value={String(value??'')}
          onChange={e=>update(e.target.value===''?null:e.target.valueAsNumber)}/>
      </div>
    case 'rows':
      return <Records field={field} items={(value??[]) as Row[]} {...{update,readOnly}}/>
    case 'banners':
      return <Banners value={(value??[]) as string[]|Pair} {...{label,update,readOnly,pick}}/>
    case 'lines':
      return <Lines items={(value??[]) as string[]} {...{label,update,readOnly}}/>
    case 'image':
      return <ImageInput label={label} value={String(value??'')} update={url=>update(url||null)} pick={pick}/>
    case 'textarea':
      return <textarea rows={3} aria-label={label} placeholder="跟随主题" value={String(value??'')} onChange={e=>update(e.target.value)}/>
    default: {
      const hints:Record<string,string>={base:'/',zone:'Asia/Shanghai',snapshot:'bangumi.json',directory:'src/data/anime-snapshots',env:'BILI_SESSDATA'}
      return <input aria-label={label} value={String(value??'')} placeholder={hints[type]??'跟随主题'}
        onChange={e=>update(e.target.value|| (type==='text'?'':null))}/>
    }
  }
}

export function SettingFields({kind,fields,blocked,change,pick,readOnly}:Props) {
  return <div className="sf-sections">
    {settingGroups[kind].map(({title,fields:controls,note},i)=><details key={title}
      open={i===0 && !['site','profile','announcement'].includes(kind)}>
      <summary><ChevronDown size={16}/>{title}</summary>
      {note && <p>{note}</p>}
      <div className="sf-grid">
        {controls.map(field=>{
          const {key,label,type}=field
          const value=fields[key]
          const locked=blocked?.includes(key)
          const wide=['rows','banners','lines','textarea','image'].includes(type)
          return <div className={'sf-field'+(wide?' sf-wide':'')} key={key}>
            <div className="sf-heading">
              <span>{label}</span>
              {!locked && (value==null?<small>默认</small>:!readOnly &&
                <button className="icon-button" type="button" title="移除此项覆盖，恢复主题默认值"
                  aria-label={`${label}恢复默认`} onClick={()=>change(key,null)}><RotateCcw size={13}/></button>)}
            </div>
            {locked?<small>当前格式暂不支持编辑，保存时保留原值。</small>:
              <Control field={field} value={value} update={next=>change(key,next)} readOnly={readOnly} pick={pick}/>}
          </div>
        })}
      </div>
    </details>)}
  </div>
}
