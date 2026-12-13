import {readFileSync, writeFileSync} from 'node:fs';

const file=name=>new URL(name,import.meta.url);
const template=readFileSync(file('page.html'),'utf8');
const previews=['dome','meadow'].map(scene=>{
  const image=readFileSync(file(scene+'-preview.webp'),'base64');
  return `[data-initial="${scene}"] #first-view{background-image:url("data:image/webp;base64,${image}")}`;
});
writeFileSync(file('index.html'),template.replace('/* previews */',previews.join('\n')));
