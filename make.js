const fs=require('node:fs')
const read=file=>fs.readFileSync(__dirname+'/'+file)
const final=read('start.html').toString().replace('TOOLS_ART',read('tools.webp').toString('base64')).replace('SCRIPT_CATALOG',()=>read('logic.js').toString())
fs.writeFileSync(__dirname+'/index.html',final)
