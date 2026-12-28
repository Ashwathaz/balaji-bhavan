import {readFile,writeFile} from 'node:fs/promises';
const catalog=JSON.parse(await readFile('src/photo-catalog.json','utf8'));
const files={
  'Chilli paneer':'File:ChilliPaneer HomeMade Mumbai.jpg',
  'Mango juice':'File:Mango juice.JPG',
  'Coconut rice':'File:Coconut rice.jpg',
  'Fried rice':'File:Vegetable fried rice.jpg',
  'Korma':'File:Vegetable korma (3329167060).jpg',
  'Dal':'File:Dal- tadka.JPG',
  'Badam milk':'File:Badam milk.jpg',
  'Sweet corn soup':'File:Veg Sweet Corn Soup1.jpg',
  'Tea':'File:Black-tea.jpg',
  'Breakfast platter':'File:Taste with only south indian food.jpg'
};
let data;
for(let i=0;i<8;i++){
  const response=await fetch(`https://commons.wikimedia.org/w/api.php?${new URLSearchParams({action:'query',format:'json',prop:'imageinfo',iiprop:'url|extmetadata',iiurlwidth:'640',titles:Object.values(files).join('|')})}`);
  try{data=await response.json();if(data.query)break;}catch{}
  await new Promise(r=>setTimeout(r,10000));
}
for(const [key,title] of Object.entries(files)){
  if(catalog[key]?.photoFile === title && catalog[key]?.photoLicense)continue;
  const info=Object.values(data.query.pages).find(p=>p.title===title)?.imageinfo?.[0];if(!info)throw Error(title);
  let response;
  for(let i=0;i<5;i++){response=await fetch(info.thumburl||info.url);if(response.ok)break;await new Promise(r=>setTimeout(r,10000));}
  if(!response.ok)throw Error(`Download ${title}`);
  const local=`/menu-photos/verified-${key.toLowerCase().replaceAll(' ','-')}.jpg`;
  await writeFile(`public${local}`,Buffer.from(await response.arrayBuffer()));
  const clean=s=>(s||'').replace(/<[^>]*>/g,'').replace(/&amp;/g,'&');
  catalog[key]={photo:local,photoSubject:key,photoFile:title,photoSource:info.descriptionurl,photoAuthor:clean(info.extmetadata?.Artist?.value),photoLicense:clean(info.extmetadata?.LicenseShortName?.value),photoLicenseUrl:info.extmetadata?.LicenseUrl?.value||''};
  console.log(`Saved ${key}`);
}
delete catalog['Turmeric milk'];
delete catalog['Paneer tikka masala'];
await writeFile('src/photo-catalog.json',JSON.stringify(catalog,null,2)+'\n');
