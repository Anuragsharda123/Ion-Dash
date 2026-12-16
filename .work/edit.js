import fs from 'node:fs'
const read=f=>fs.readFileSync(f,'utf8'),write=(f,s)=>{fs.mkdirSync(f.split('/').slice(0,-1).join('/')||'.',{recursive:true});fs.writeFileSync(f,s)},edit=(f,fn)=>write(f,fn(read(f)))
edit('tests/tactics.test.js',s=>s.replace('y:260,cd:86','y:260,type:0,cd:86'))
edit('src/entities/Tactics.js',s=>s.replace('const vertical=Math.abs(shot.v)>Math.abs(shot.u)','const vertical=Math.abs(shot.v)>Math.abs(shot.u)'))
edit('src/ui/Renderer.js',s=>s.replace('24, 3, ice)\n','24, 3, ice)\n'))
