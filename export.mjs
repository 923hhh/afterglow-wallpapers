// Build the offline gallery and three clock-driven desktop wallpapers.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
const read=(file,encoding)=>readFileSync(new URL(file,import.meta.url),encoding);
const dir=resolve(process.argv[2]||'dist');
mkdirSync(dir,{recursive:true});
const template=read('page.html','utf8')
  .replace(/<!-- startup -->[\s\S]*?<!-- \/startup -->\n/,'')
  .replace(/<script defer src="([\w.]+)"><\/script>/g,(_,name)=>'<script>'+read(name,'utf8')+'</script>')
  .trim();
for(const [id,title] of Object.entries({'':'光阴三景',dome:'01-穹顶来信',market:'02-水街慢日',road:'03-落日公路'})){
  const html=template
    .replace('<html ',id?'<html data-scene="'+id+'" ':'<html ')
    .replace(/'(\w+)\.png'/g,(_,key)=>{
      if(id && key!==id && !(id==='dome' && key==='meadow'))return "''";
      return "'data:image/png;base64,"+read(key+'.png','base64')+"'";
    });
  writeFileSync(resolve(dir,title+'.html'),html);
}
