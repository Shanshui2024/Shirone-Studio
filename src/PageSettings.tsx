import {useEffect, useRef, useState} from 'react'
import {Save, X} from 'lucide-react'
import {api, post} from './api'
import {useCloud} from './Cloud'
import {useConfirm} from './Confirm'
import {pageNames} from './PageSwitch'
import {changes, SettingFields, type Settings, type Fields} from './SettingFields'

type Props = {
  kind:string; readOnly:boolean; close:()=>void; notify:(text:string)=>void
  saved:(next:Settings,previous:string|null)=>void
}
export function PageSettings({kind,readOnly,close,notify,saved}:Props) {
  const cloud=useCloud()
  const confirm=useConfirm()
  const ref=useRef<HTMLDialogElement>(null)
  const [item,setItem]=useState<Settings>()
  const [draft,setDraft]=useState<Fields>({})
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  const path=`config/${kind}.yaml`
  const title=pageNames[kind]+'设置'
  const patch=changes(item?.fields??{},draft)
  const dirty=Object.keys(patch).length>0
  useEffect(()=>{
    const modal=ref.current!
    const controller=new AbortController()
    modal.showModal()
    api<Settings[]>('/api/settings?path='+encodeURIComponent(path),{signal:controller.signal}).then(rows=>{
      if (controller.signal.aborted) return
      const row=rows.find(s=>s.path===path)
      if(!row || row.error) {setError(row?.error||`未找到 ${path}`);return}
      setItem(row)
    }).catch(e=>{if(!controller.signal.aborted)setError(e.message)})
    return ()=>{controller.abort();modal.close()}
  },[path])
  useEffect(()=>{
    if (!dirty) return
    const guard=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue=true}
    window.addEventListener('beforeunload',guard)
    return ()=>window.removeEventListener('beforeunload',guard)
  },[dirty])
  async function leave() {
    if(busy) return
    if(!dirty || await confirm({tone:'warning',title:'放弃本次设置？',message:'尚未保存的页面设置将丢失。列表中的修改会保留。',
      cancel:'继续编辑',accept:'放弃修改'})) close()
  }
  async function save() {
    if(busy || !item || readOnly || !dirty) return
    setBusy(true)
    try {
      const next=await post<Settings>('/api/settings',{path,revision:item.revision,fields:patch})
      saved(next,item.revision)
      notify(title+(cloud?'已提交到 '+cloud.workspace.branch:'已保存'))
      close()
    } catch (reason) {setError((reason as Error).message);setBusy(false)}
  }
  return <dialog ref={ref} className="sf-dialog" aria-label={title}
    onCancel={event=>{event.preventDefault();void leave()}}
    onKeyDown={event=>{
      if((event.ctrlKey || event.metaKey) && ['s','k'].includes(event.key.toLowerCase())) {
        event.stopPropagation()
        event.preventDefault()
      }
    }}>
    <form onSubmit={e=>{e.preventDefault();void save()}}
      onInvalidCapture={e=>{const section=(e.target as HTMLElement).closest('details');if(section)section.open=true}}>
      <header><h2>{title}</h2>
        <button type="button" className="icon-button" aria-label="关闭页面设置" disabled={busy} onClick={leave}><X size={18}/></button>
      </header>
      <div className="sf-body">
        {!item && !error && <p role="status">正在读取页面设置…</p>}
        {item && <fieldset disabled={busy||readOnly}>
          <SettingFields kind={kind} fields={{...item.fields,...draft}} blocked={item.blocked} readOnly={readOnly}
            change={(key,value)=>{setDraft(current=>({...current,[key]:value}));setError('')}}/>
        </fieldset>}
      </div>
      {error && <div className="rs-error" role="alert">{error}</div>}
      <footer>
        <small>{readOnly?'只读模式':'单独保存设置，保留列表草稿与页面开关。'}</small>
        <button type="button" className="btn" disabled={busy} onClick={leave}>{readOnly?'关闭':'取消'}</button>
        {!readOnly && <button type="submit" className="btn primary" disabled={busy||!dirty}>
          <Save size={16}/>{busy?'保存中…':cloud?'保存并提交设置':'保存页面设置'}</button>}
      </footer>
    </form>
  </dialog>
}
