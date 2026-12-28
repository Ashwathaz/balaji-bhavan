import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {menu} from '../src/menu.js';
import {enrichDish} from '../src/dish-details.js';
const dishes=[...new Map(menu.flatMap(c=>c.groups.flatMap(g=>g.dishes)).map(d=>[d.name,d])).values()];
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const clean=s=>(s||'').replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
await mkdir('scripts/.photo-cache',{recursive:true});
await mkdir('public/menu-photos/dishes',{recursive:true});
const rules=[
 [/paneer bhurji/i,['Paneer bhurji']], [/bhindi/i,['Bhindi masala','Okra dishes of India']],
 [/kofta/i,['Malai kofta','Vegetarian kofta']], [/paratha/i,['Paratha']],
 [/pulao/i,['Pulao','Vegetable pulav']], [/jeera rice|basmati rice/i,['Jeera rice','Cooked rice']],
 [/mushroom.*biryani/i,['Mixed vegetable biryani','Vegetarian biryani']], [/paneer.*biryani/i,['Mixed vegetable biryani','Vegetarian biryani']],
 [/rava.*dosa/i,['Rava dosa']],
 [/masala dosa/i,['Masala dosas','Dosa with sambar and chutney']],
 [/rasam rice/i,['Rasam']], [/tomato rice/i,['Tomato rice']], [/sambar rice/i,['Sambar rice']],
 [/mushroom.*(?:masala|curry)|kadai mushroom/i,['Mushroom dishes of India']],
 [/semiya/i,['Vermicelli upma']], [/fried idli|chilli idli/i,['Fried idli']],
 [/masala vada/i,['Masala Vada','Vada']], [/sambar vada|rasam vada/i,['Medu Vada']],
 [/dosa|adai/i,['Dosa','Masala dosa','Dosa with sambar and chutney','Rava dosa']],
 [/idli/i,['Idli','Idli-sambar','Fried idli','Rava idli']],
 [/vada/i,['Medu vadas','Dahi vadas','Dal vada']],
 [/uttapam/i,['Uttapam']],
 [/poori|bhature/i,['Puri','Chole bhature']],
 [/pongal/i,['Pongal (dish)']], [/upma|kichadi/i,['Upma']], [/idiyappam/i,['Idiyappam']], [/appam/i,['Appam']],
 [/kothu|kaima/i,['Vegetarian kottu']], [/parotta/i,['Parotta']], [/meals|thali|mini tiffin/i,['Thali','Vegetarian thali']],
 [/biryani|pulao/i,['Mixed vegetable biryani','Vegetarian biryani']], [/fried rice/i,['Vegetable fried rice']], [/noodles|chow mein/i,['Vegetarian noodles','Chow mein']],
 [/spring roll/i,['Vegetarian spring rolls']], [/soup/i,['Vegetable soups','Sweet corn soup','Manchow soup']],
 [/chilli paneer/i,['Chilli Paneer']], [/manchurian|chilli mushroom|chilli gobi|chilli potato|crispy baby corn/i,['Gobi Manchurian','Manchurian (dish)','Chilli potatoes']],
 [/rice/i,['Rice dishes of India']],
 [/chapati|phulka|roti/i,['Chapati','Roti']], [/naan|kulcha|paratha/i,['Naan','Paratha','Kulcha']],
 [/dal|rajma|chana/i,['Dal tadka','Dal makhani','Chana masala','Rajma']],
 [/paneer|kofta/i,['Paneer dishes','Paneer makhani','Shahi paneer','Palak paneer']],
 [/kurma|korma|kootu|avial|curry|jalfrezi|^mushroom|^kadai mushroom|^aloo|^jeera aloo|^bhindi/i,['Vegetable curries','Vegetable korma','Mushroom dishes']],
 [/falooda/i,['Falooda']], [/payasam|kheer/i,['Kheer','Payasam']], [/milkshake/i,['Milkshakes']], [/lassi/i,['Lassi']], [/buttermilk/i,['Chaas']],
 [/juice/i,['Fruit juices','Orange juice','Mango juice','Watermelon juice','Beetroot juice','Papaya juice','Muskmelon juice']],
 [/soda|cooler|sharbat/i,['Lemonade','Sharbat']], [/coffee/i,['Indian filter coffee','Cups of coffee','Iced coffee']], [/tea/i,['Masala chai','Cups of black tea','Green tea']],
 [/milk|hot chocolate/i,['Badam milk','Rose milk','Hot chocolate','Turmeric milk']], [/cake|brownie/i,['Chocolate cakes','Black Forest cakes','Strawberry cakes','Red velvet cakes','Pineapple cakes','Chocolate brownies']],
 [/kulfi/i,['Kulfi']], [/ice cream|sundae|fudge|banana split/i,['Ice cream scoops','Ice cream sundaes','Chocolate ice cream','Strawberry ice cream']],
 [/gulab jamun/i,['Gulab jamun']], [/rasmalai/i,['Ras malai']], [/rasgulla/i,['Rasgulla']], [/halwa|kesari/i,['Gajar ka halwa','Kesari bat','Badam halwa']], [/mysore pak/i,['Mysore pak']], [/jalebi/i,['Jalebi']], [/fruit salad/i,['Fruit salads']]
];
async function api(params){for(let i=0;i<5;i++){await pause(i?12000:3200);try{const r=await fetch('https://commons.wikimedia.org/w/api.php?'+new URLSearchParams({action:'query',format:'json',...params}));const data=await r.json();if(data.error)throw Error(data.error.code);return data;}catch{console.log('Retrying Commons request');}}return {};}
const poolCache=new Map();
async function pool(category){
 if(poolCache.has(category))return poolCache.get(category);
 const path=`scripts/.photo-cache/${category.replace(/[^a-z0-9]/gi,'-')}.json`;
 let pages;
 try{pages=JSON.parse(await readFile(path,'utf8'));}catch{
   const data=await api({generator:'categorymembers',gcmtitle:`Category:${category}`,gcmnamespace:'6',gcmlimit:'50',prop:'imageinfo',iiprop:'url|extmetadata|size',iiurlwidth:'640'});
   pages=Object.values(data.query?.pages||{});await writeFile(path,JSON.stringify(pages));
 }
 const valid=pages.filter(p=>{const i=p.imageinfo?.[0],m=i?.extmetadata;const text=clean(`${p.title} ${m?.ImageDescription?.value} ${m?.Categories?.value}`);return i?.thumburl && i.width>=600 && i.height>=400 && i.width/i.height<2.7 && i.height/i.width<2.4 && /CC BY|CC0|Public domain/i.test(m?.LicenseShortName?.value||'') && !/chicken|mutton|beef|pork|fish|shrimp|prawn|egg fried|non.veg|meat|AI.generated|AI-generated|illustration|drawing|logo|map of|diagram|sculpture|clay model/i.test(text) && /\.(jpg|jpeg|png|webp)$/i.test(p.title);});
 poolCache.set(category,valid);console.log(`${category}: ${valid.length} usable photographs`);return valid;
}
let overrides={};try{overrides=JSON.parse(await readFile('src/dish-photos.json','utf8'));}catch{}
const rejected=/CHINESE NOODLES|Cholam|Aate ka|Ballonvine|Avarebele|Dosa chaat|Dragon idli|Idly upma|Lemon rice and bhajiya|quick lunch lemon rice|Guliappa|Jackfruit Tikka|Dal Makhni & Shahi|Chole with stuffed naan|Temple|Tower|bell-|Mushroom Masala Dosa/i;
for(const [name,p] of Object.entries(overrides))if(rejected.test(p.photoFile))delete overrides[name];
const used=new Set(Object.values(overrides).map(p=>p.photoFile));
const hashes=new Set();
// Reserve existing exact photographs for their names, and retain one occurrence
// of each established family photo. New images never reuse a source file.
for(const dish of dishes){if(overrides[dish.name])continue;const current=enrichDish(dish,false);if(!used.has(current.photoFile)){overrides[dish.name]={...current};used.add(current.photoFile);}}
function score(page,name){
 const text=clean(`${page.title} ${page.imageinfo[0].extmetadata.ImageDescription?.value}`).toLowerCase();
 const tokens=name.toLowerCase().replace(/veg(etarian|etable)?|plain|fresh|with|and|mini|dry|gravy/g,'').split(/\W+/).filter(t=>t.length>2);
 let score=tokens.reduce((s,t)=>s+(text.includes(t)?6:0),0);
 for(const modifier of ['paneer','mushroom','cheese','rava','onion','chocolate','strawberry','mango','orange','pineapple','beetroot','watermelon','papaya','pomegranate','carrot','apple','grape','black','coffee','rose','vanilla'])if(text.includes(modifier)&&!name.toLowerCase().includes(modifier))score-=10;
 const info=page.imageinfo[0];score+=Math.min(info.width*info.height/1e6,6);if(info.width>info.height)score+=3;
 return score;
}
for(const dish of dishes){
 if(overrides[dish.name])continue;
 let categories=rules.find(([re])=>re.test(dish.name))?.[1]||[];
 if(/juice/i.test(dish.name))categories=[dish.name.replace('Juice','juice')];
 if(/ice cream/i.test(dish.name)&&!/(with|salad|brownie)/i.test(dish.name))categories=[dish.name.replace('Ice Cream','ice cream')];
 if(/milkshake/i.test(dish.name))categories=[dish.name.replace('Milkshake','milkshakes'),'Milkshakes'];
 let candidates=[];
 for(const category of categories){candidates.push(...await pool(category));if(candidates.filter(p=>!used.has(p.title)).length>=6)break;}
 candidates=[...new Map(candidates.map(p=>[p.title,p])).values()].filter(p=>!used.has(p.title)).sort((a,b)=>score(b,dish.name)-score(a,dish.name));
 for(const page of candidates){
  try{
   const info=page.imageinfo[0],meta=info.extmetadata;
   if(rejected.test(page.title))continue;
   const description=clean(`${page.title} ${meta.ImageDescription?.value} ${meta.Categories?.value}`).toLowerCase();
   const essential=/juice|ice cream|milkshake|cake/i.test(dish.name)?dish.name.toLowerCase().split(' ')[0]:null;
   if(essential&&!['fresh','mixed','fruit','hot','dry','tender','cookies'].includes(essential)&&!description.includes(essential))continue;
   await pause(450);const response=await fetch(info.thumburl);if(!response.ok)continue;
   const bytes=Buffer.from(await response.arrayBuffer());const hash=createHash('sha256').update(bytes).digest('hex');if(hashes.has(hash))continue;
   const mime=response.headers.get('content-type')||'';if(!mime.startsWith('image/'))continue;
   const ext=mime.includes('png')?'png':mime.includes('webp')?'webp':'jpg';const local=`/menu-photos/dishes/${page.pageid}.${ext}`;await writeFile(`public${local}`,bytes);
   overrides[dish.name]={photo:local,photoFile:page.title,photoSubject:categories[0],photoSource:info.descriptionurl,photoAuthor:clean(meta.Artist?.value),photoLicense:clean(meta.LicenseShortName?.value),photoLicenseUrl:meta.LicenseUrl?.value||'',photoDescription:clean(meta.ImageDescription?.value),photoMatch:'family'};
   used.add(page.title);hashes.add(hash);console.log(`Matched ${dish.name}: ${page.title}`);break;
  }catch(error){console.log(`Photo failed: ${error.message}`);}
 }
 await writeFile('src/dish-photos.json',JSON.stringify(overrides,null,2)+'\n');
 if(!overrides[dish.name])console.log(`UNRESOLVED: ${dish.name}`);
}
await writeFile('src/dish-photos.json',JSON.stringify(overrides,null,2)+'\n');
console.log(`Individual photos: ${Object.keys(overrides).length}/${dishes.length}`);
