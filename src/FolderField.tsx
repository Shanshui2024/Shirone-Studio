import { useRef } from 'react'
import { Folder, FolderOpen } from 'lucide-react'
import type { Kind, Library } from './api'

export type FolderOption = { path:string; count:number }

/** Existing folders under content/<kind>, derived from the loaded library. */
export function contentFolders(library:Library, kind:Kind):FolderOption[] {
  const prefix=`content/${kind}/`
  const found=new Map<string,number>()
  for(const entry of library.entries){
    if(entry.error || !entry.path.startsWith(prefix)) continue
    const relative=entry.path.slice(prefix.length)
    const cut=relative.lastIndexOf('/')
    if(cut<1) continue
    const parts=relative.slice(0,cut).split('/')
    for(let i=1;i<=parts.length;i++){
      const folder=parts.slice(0,i).join('/')
      found.set(folder,(found.get(folder)||0)+1)
    }
  }
  return [...found].map(([path,count])=>({path,count}))
    .sort((a,b)=>a.path.localeCompare(b.path,'zh-CN'))
}

/** Split "folder/sub/name" into the folder part and the file name part. */
export function splitFilename(value:string) {
  const cut=value.lastIndexOf('/')
  return cut<0?{folder:'',name:value}:{folder:value.slice(0,cut),name:value.slice(cut+1)}
}

type Props = {
  library:Library; kind:Kind; value:string; onChange:(value:string)=>void
  placeholder:string; hint:string
}

/**
 * Filename input for new content. Shows the folders that already exist under
 * content/<kind> so the author can drop the new file into one with a tap.
 */
export function FolderField({library,kind,value,onChange,placeholder,hint}:Props){
  const input=useRef<HTMLInputElement>(null)
  const folders=kind==='series'?[]:contentFolders(library,kind)
  const {folder}=splitFilename(value.trim())
  function pick(target:string){
    const {name}=splitFilename(value.trim())
    onChange(target?(name?`${target}/${name}`:`${target}/`):name)
    requestAnimationFrame(()=>{
      const field=input.current
      if(!field) return
      field.focus()
      const end=field.value.length
      field.setSelectionRange(end,end)
    })
  }
  return <div className="folder-field">
    <label>文件名
      <input ref={input} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}/>
      <small>{hint}</small>
    </label>
    {folders.length>0 && <div className="folder-picks" role="group" aria-label="已有文件夹">
      <button type="button" aria-pressed={folder===''} title={`保存到 content/${kind} 根目录`} onClick={()=>pick('')}><FolderOpen size={13}/>根目录</button>
      {folders.map(item=><button type="button" key={item.path} aria-pressed={folder===item.path}
        title={`保存到 ${item.path}（${item.count} 篇）`} onClick={()=>pick(item.path)}>
        <Folder size={13}/><span>{item.path}</span><small aria-hidden="true">{item.count}</small>
      </button>)}
    </div>}
  </div>
}
