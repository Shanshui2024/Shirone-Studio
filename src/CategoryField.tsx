import {FolderOpen} from 'lucide-react'
import {ChoiceSelect} from './ChoiceSelect'

type Props = {label:string; value:string; options:string[]; onChange:(value:string)=>void; fallback?:string}

export function CategoryField({label,value,options,onChange,fallback}:Props) {
  return <ChoiceSelect showLabel label={label} value={value} icon={FolderOpen} allowCreate onChange={onChange}
    options={[{value:'',label:fallback?`沿用系列：${fallback}`:'未分类'},...options.map(name=>({value:name,label:name}))]}/>
}
