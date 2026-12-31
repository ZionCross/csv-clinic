function parse(text){
  text=text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n')
  const rows=[]
  let line=[],field='',quoted=false,closed=false
  for(let i=0;i<text.length;i++){
    const c=text[i]
    if(quoted){
      if(c!=='"')field+=c
      else if(text[i+1]==='"'){field+='"';i++}
      else {quoted=false;closed=true}
    }else if(c===','||c==='\n'){
      line.push(field);field='';closed=false
      if(c==='\n'){rows.push(line);line=[]}
    }else if(closed)throw Error('结束引号后需要逗号或换行')
    else if(c==='"'){
      if(field)throw Error('字段中的引号需要转义')
      quoted=true
    }else field+=c
  }
  if(quoted)throw Error('引号未闭合')
  if(line.length||field||closed)rows.push([...line,field])
  if(!rows.length)throw Error('请输入 CSV')
  return rows
}
function audit(text,trim=true,dedup=true){
  const [head,...rows]=parse(text).map(r=>trim?r.map(v=>v.trim()):r)
  const seen=new Set(),clean=[head],missing=head.map(()=>0),bad=[]
  let duplicates=0
  rows.forEach((r,i)=>{
    if(r.length!==head.length)bad.push(i+2)
    head.forEach((_,j)=>{if(!r[j]?.trim())missing[j]++})
    const key=JSON.stringify(r)
    if(seen.has(key)){duplicates++;if(dedup)return}
    seen.add(key);clean.push(r)
  })
  const csv=clean.map(r=>r.map(v=>'"'+v.replaceAll('"','""')+'"').join(',')).join('\r\n')
  return {head,total:rows.length,missing,bad,duplicates,csv,kept:clean.length-1}
}
if(typeof module!=='undefined')module.exports={parse,audit}
