'use strict'
const seed=[
  {name:'Дрель-шуруповёрт', code:'ДШ-1845', cat:'Сверление', spec:'18 В · 45 Н·м',body:'Две скорости для разных задач. На первой удобно закручивать крепёж, на второй сверлить дерево и металл. Патрон зажимается рукой.',art:0,visible:true},
  {name:'Углошлифовальная машина',code:'УШМ-125',cat:'Шлифование',spec:'18 В · диск 125 мм',body:'Для зачистки сварных швов и обработки кромок. Боковую рукоятку можно переставить под левую руку. Защитный кожух поворачивается без ключа.',art:1,visible:true},
  {name:'Дисковая пила',code:'ДП-165',cat:'Пиление',spec:'18 В · диск 165 мм',body:'Для прямого раскроя досок, фанеры и мебельных щитов. На основании есть шкала глубины пропила и паз для параллельного упора.',art:2,visible:true},
  {name:'Электролобзик',code:'ЛБ-080',cat:'Пиление',spec:'18 В · пропил до 80 мм',body:'Узкое полотно подходит для фигурных вырезов, например под мойку в столешнице. Подсветка помогает вести пилку вдоль разметки.',art:3,visible:true}
]
const groups=['Сверление','Шлифование','Пиление']
const textFields=['name','code','spec','body']
const key='demo.power.catalog.v1'
function validItem(x){
  return x && textFields.every(k=>typeof x[k]==='string'&& x[k].trim().length>0) && groups.includes(x.cat) && Number.isInteger(x.art) && x.art>=0 && x.art<4 && typeof x.visible==='boolean'
}
function norm(s){return String(s).trim().toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я0-9]+/g,'')}
function select(list,admin,mode,q){
  const needle=norm(q)
  return list.filter(x=>(admin||x.visible)&&(mode==='Все'||(mode==='В каталоге'?x.visible:mode==='Скрытые'?!x.visible:x.cat===mode))&&(!needle||[x.name,x.code,x.cat].some(f=>norm(f).includes(needle))))
}
function validate(list,item,previous){
  if(!validItem(item))return ['name','Проверьте поля товара.']
  if(!norm(item.code))return ['code','Добавьте в артикул букву или цифру.']
  if(list.some(x=>x!==previous && norm(x.code)===norm(item.code)))return ['code','Такой артикул уже есть. Укажите другой.']
  return null
}
function boot(){
  const $=id=>document.getElementById(id)
  let items=seed.slice(),admin=false,mode='Все',current=null,chosen=0,timer
  const txt=(el,val)=>{el.textContent=val}
  const press=(el,on)=>el.setAttribute('aria-pressed',String(on))
  function flash(line){
    clearTimeout(timer);txt($('alert'),line)
    timer=setTimeout(()=>txt($('alert'),''),2800)
  }
  function temporary(){txt($('local'),'Демоверсия. Браузер запрещает хранение. Изменения действуют до закрытия страницы.')}
  try{
    const saved=localStorage.getItem(key)
    if(saved){const a=JSON.parse(saved);if(Array.isArray(a)&&a.every(validItem))items=a}
  }catch{temporary()}
  function store(){try{localStorage.setItem(key,JSON.stringify(items))}catch{temporary()}}
  function art(el,n){el.className='art a'+n;el.setAttribute('aria-label',seed[n].name)}
  function resetView(){mode='Все';$('q').value='';draw()}
  function draw(){
    const n=items.filter(x=>x.visible).length
    txt($('heading'),admin?'Редактор товаров':'Электроинструмент')
    txt($('intro'),admin?'В каталоге '+n+' из '+items.length+'. Откройте карточку, чтобы изменить товар или скрыть его.':'Выберите модель, чтобы посмотреть её характеристики.')
    $('new').hidden=!admin;press($('editor'),admin);press($('buyer'),!admin)
    const tags=admin?['Все','В каталоге','Скрытые']:['Все',...groups]
    $('filters').replaceChildren()
    for(const category of tags){
      const b=document.createElement('button')
      txt(b,category);press(b,mode===category)
      b.onclick=()=>{mode=category;for(const f of $('filters').children)press(f,b===f);render()}
      $('filters').append(b)
    }
    render()
  }
  function render(){
    const list=select(items,admin,mode,$('q').value)
    $('goods').replaceChildren()
    for(const x of list){
      const btn=$('card').content.firstElementChild.cloneNode(true)
      const q=sel=>btn.querySelector(sel)
      txt(q('.code'),x.code)
      q('.badge').hidden=!admin
      q('.badge').classList.toggle('off',!x.visible)
      txt(q('.badge'),x.visible?'В каталоге':'Скрыт')
      btn.classList.toggle('isHidden',!x.visible)
      art(q('.art'),x.art);q('.art').setAttribute('aria-hidden','true')
      txt(q('b'),x.name);txt(q('.spec'),x.spec);txt(q('.footnote span'),admin?'Изменить':'Подробнее')
      btn.onclick=()=>admin?edit(x):detail(x)
      $('goods').append(btn)
    }
    if(!list.length){
      const e=document.createElement('div'),p=document.createElement('p'),b=document.createElement('button')
      e.className='empty';b.className='line'
      const clear=mode!=='Все'||$('q').value.trim().length
      txt(p,clear?'Таких товаров пока нет.':'Все товары скрыты. Вернуть их можно в редакторе.')
      txt(b,clear?'Сбросить фильтры':'Открыть редактор')
      b.onclick=()=>{if(!clear)admin=true;resetView();$('q').focus()}
      e.append(p,b);$('goods').append(e)
    }
  }
  function detail(x){
    txt($('dName'),x.name);txt($('dCode'),x.code);art($('dArt'),x.art)
    txt($('facts'),x.spec);txt($('description'),x.body)
    $('editOne').onclick=()=>{$('detail').close();edit(x)}
    $('detail').showModal();$('detail').scrollTop=0
  }
  function pick(n){chosen=n;Array.from($('choice').children).forEach((el,i)=>press(el,i===n))}
  seed.forEach((v,n)=>{
    const b=document.createElement('button'),pic=document.createElement('span')
    b.type='button';b.className='pick';b.setAttribute('aria-label',v.name);pic.setAttribute('aria-hidden','true')
    art(pic,n);b.append(pic);b.onclick=()=>pick(n);$('choice').append(b)
  })
  function edit(x){
    current=x;txt($('editTitle'),x?'Карточка товара':'Новый товар')
    for(const f of textFields){$(f).value=x?x[f]:'';$(f).setCustomValidity('')}
    $('cat').value=x?x.cat:groups[0];$('visible').checked=x?x.visible:true;pick(x?x.art:0)
    $('edit').showModal();$('edit').scrollTop=0
  }
  for(const f of textFields)$(f).oninput=()=>$(f).setCustomValidity('')
  $('productForm').onsubmit=e=>{
    e.preventDefault()
    const item={art:chosen,visible:$('visible').checked,cat:$('cat').value}
    for(const k of textFields){
      item[k]=$(k).value.trim()
      if(!item[k]){$(k).setCustomValidity('Заполните поле.');$(k).reportValidity();return}
    }
    const error=validate(items,item,current)
    if(error){const [field,message]=error;$(field).setCustomValidity(message);$(field).reportValidity();return}
    if(current)items=items.map(x=>x===current?item:x);else items.unshift(item)
    store();$('edit').close()
    admin=true;resetView();$('editor').focus();window.scrollTo(0,0)
    flash(item.visible?'Сохранено в демоверсии':'Товар скрыт из каталога')
  }
  $('new').onclick=()=>edit(null)
  $('q').oninput=render
  $('editor').onclick=()=>{if(!admin){admin=true;resetView()}}
  $('buyer').onclick=()=>{if(admin){admin=false;resetView()}}
  document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close())
  $('reset').onclick=()=>$('resetBox').showModal()
  $('resetOK').onclick=()=>{items=seed.slice();store();$('resetBox').close();admin=false;resetView();$('buyer').focus();window.scrollTo(0,0);flash('Исходные товары восстановлены')}
  draw()
}
if(typeof document!=='undefined')boot()
if(typeof module!=='undefined')module.exports={select,validate,validItem,seed,norm}
