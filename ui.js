const $=id=>document.getElementById(id)
function row(text){
 const el=document.createElement('article')
 el.textContent=text
 $('out').append(el)
}
function download(name,data){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([data],{type:'text/plain;charset=utf-8'}))
 a.download=name
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
let result
function show(){
 $('out').replaceChildren()
 $('save').disabled=true
 try{
   result=audit($('src').value,$('trim').checked,$('dedup').checked)
   const {head,total,duplicates,bad,missing,kept}=result
   $('summary').textContent=total+' 条数据 · 重复 '+duplicates+' 条 · 列数异常 '+bad.length+' 条 · 导出 '+kept+' 条'
   if(bad.length)row('请修复记录 '+bad.slice(0,20).join('、')+' 的列数后再导出（含表头计数）')
   head.forEach((name,i)=>row((i+1)+'　'+(name||'未命名')+'　缺失 '+missing[i]+' / '+total))
   $('save').disabled=bad.length>0
 }catch(e){$('summary').textContent=e.message}
}
$('file').onchange=async e=>{
 const file=e.target.files[0]
 if(!file)return
 if(file.size>2000000){alert('请选择小于 2 MB 的文件');return}
 $('src').value=await file.text();show()
}
$('sample').onclick=()=>{
 $('file').value=''
 $('src').value='编号,城市,备注\n001,成都,"咖啡,茶"\n002,杭州,\n003, 上海 ,周末\n003,上海,周末\n004,,待确认'
 show()
}
$('run').onclick=$('trim').onchange=$('dedup').onchange=show
$('src').oninput=()=>{$('save').disabled=true;$('summary').textContent='已修改，请重新检查';$('out').replaceChildren()}
$('save').onclick=()=>download('clean.csv','\uFEFF'+result.csv)
$('sample').click()
