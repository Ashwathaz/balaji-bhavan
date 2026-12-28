import { mkdir, writeFile } from 'node:fs/promises';
const titles = ['Dosa (food)','Masala dosa','Rava dosa','Idli','Rava idli','Vada (food)','Medu vada','Dahi vada','Uttapam','Puri (food)','Pongal (dish)','Upma','Idiyappam','Appam','Thali','Chapati','Parotta','Kottu','Curd rice','Lemon rice','Pulihora','Tomato rice','Coconut rice','Vegetable biryani','Biryani','Korma','Avial','Palak paneer','Matar paneer','Shahi paneer','Paneer tikka masala','Paneer bhurji','Paneer makhani','Kadai paneer','Aloo gobi','Aloo mutter','Jeera aloo','Bhindi masala','Chana masala','Dal makhani','Dal','Rajma','Chole bhature','Jeera rice','Pilaf','Naan','Paratha','Kulcha','Fried rice','Chow mein','Hakka noodles','Manchurian (dish)','Chilli paneer','Spring roll','Sweet corn soup','Hot and sour soup','Manchow soup','Indian filter coffee','Coffee','Masala chai','Tea','Green tea','Hot chocolate','Badam milk','Turmeric milk','Orange juice','Watermelon juice','Pineapple juice','Pomegranate juice','Apple juice','Grape juice','Mango juice','Carrot juice','Lemonade','Sharbat','Buttermilk','Lassi','Milkshake','Kheer','Chocolate cake','Black Forest gateau','Red velvet cake','Fruitcake','Chocolate brownie','Falooda','Ice cream','Kulfi','Sundae','Banana split','Gulab jamun','Ras malai','Rasgulla','Gajar ka halwa','Halva','Kesari bat','Mysore pak','Jalebi','Fruit salad'];
await mkdir('public/menu-photos', {recursive:true});
const catalog = {};
async function getJson(url) {
  for(let attempt=0;attempt<6;attempt++){
    await new Promise(resolve=>setTimeout(resolve, attempt ? 15000 : 3000));
    const response=await fetch(url); const body=await response.text();
    try{return JSON.parse(body);}catch{console.log('API busy; retrying batch');}
  }
  throw new Error('Photo source unavailable');
}
for(let offset=0;offset<titles.length;offset+=12){
  const url = new URL('https://en.wikipedia.org/w/api.php');
  url.search = new URLSearchParams({action:'query',format:'json',prop:'pageimages',piprop:'thumbnail|name',pithumbsize:'640',redirects:'1',titles:titles.slice(offset,offset+12).join('|')});
  const data=await getJson(url);
  const redirects = [...(data.query.normalized||[]),...(data.query.redirects||[])];
  const metadataUrl = new URL('https://commons.wikimedia.org/w/api.php');
  metadataUrl.search=new URLSearchParams({action:'query',format:'json',prop:'imageinfo',iiprop:'extmetadata|url',titles:Object.values(data.query.pages).filter(p=>p.pageimage).map(p=>`File:${p.pageimage}`).join('|')});
  const meta=await getJson(metadataUrl);
  for(const page of Object.values(data.query.pages)){
    if(!page.thumbnail || !page.pageimage) continue;
    const key = page.title.toLowerCase().replace(/[^a-z0-9]+/g,'-');
    const source = page.thumbnail.source.split('?')[0];
    try {
      const response=await fetch(source); if(!response.ok) throw new Error(response.status);
      const bytes = Buffer.from(await response.arrayBuffer());
      const mime = response.headers.get('content-type') || ''; if(!mime.startsWith('image/')) throw new Error(mime);
      const ext=mime.includes('png')?'png':mime.includes('webp')?'webp':'jpg';
      const local=`/menu-photos/${key}.${ext}`;
      await writeFile(`public${local}`,bytes);
      const fileTitle=`File:${page.pageimage}`.replaceAll('_',' ');
      const info=Object.values(meta.query.pages).find(p=>p.title===fileTitle)?.imageinfo?.[0];
      const clean=s=>(s||'').replace(/<[^>]*>/g,'').replace(/&amp;/g,'&');
      const record={photo:local,photoFile:fileTitle,photoSubject:page.title,photoSource:info?.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(fileTitle)}`,photoAuthor:clean(info?.extmetadata?.Artist?.value),photoLicense:clean(info?.extmetadata?.LicenseShortName?.value),photoLicenseUrl:info?.extmetadata?.LicenseUrl?.value || ''};
      catalog[page.title]=record;
      for(const original of titles.slice(offset,offset+12)){let target=original;for(let i=0;i<4;i++){const redirect=redirects.find(r=>r.from===target);if(redirect)target=redirect.to;}if(target===page.title)catalog[original]=record;}
      console.log(`Saved ${page.title}`);
    }catch(error){console.log(`Missing ${page.title}: ${error.message}`);}
  }
  await writeFile('src/photo-catalog.json',JSON.stringify(catalog,null,2)+'\n');
}
await writeFile('src/photo-catalog.json',JSON.stringify(catalog,null,2)+'\n');
console.log(`Photo catalog: ${Object.keys(catalog).length} entries`);
