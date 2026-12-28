import {readFile,writeFile} from 'node:fs/promises';
const catalog=JSON.parse(await readFile('src/photo-catalog.json','utf8'));
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function query(host,params){for(let attempt=0;attempt<8;attempt++){await pause(attempt?12000:4000);const response=await fetch(`https://${host}/w/api.php?${new URLSearchParams({action:'query',format:'json',...params})}`);try{const result=JSON.parse(await response.text());if(result.error)throw Error(result.error.code);return result;}catch{console.log('Retrying photo API');}}throw Error('API unavailable');}
const titles=[...new Set(Object.values(catalog).filter(p=>!p.photoLicense).map(p=>p.photoSubject))];
for(let i=0;i<titles.length;i+=30){
  const pages=await query('en.wikipedia.org',{prop:'pageimages',piprop:'name',titles:titles.slice(i,i+30).join('|')});
  const fileMap=Object.fromEntries(Object.values(pages.query.pages).filter(p=>p.pageimage).map(p=>[p.title,`File:${p.pageimage}`.replaceAll('_',' ')]));
  const files=await query('commons.wikimedia.org',{prop:'imageinfo',iiprop:'extmetadata|url',titles:Object.values(fileMap).join('|')});
  for(const record of Object.values(catalog)){
    const filename=fileMap[record.photoSubject]; if(!filename)continue;
    const info=Object.values(files.query.pages).find(p=>p.title===filename)?.imageinfo?.[0];if(!info)continue;
    const clean=s=>(s||'').replace(/<[^>]*>/g,'').replace(/&amp;/g,'&');
    Object.assign(record,{photoFile:filename,photoSource:info.descriptionurl,photoAuthor:clean(info.extmetadata?.Artist?.value),photoLicense:clean(info.extmetadata?.LicenseShortName?.value),photoLicenseUrl:info.extmetadata?.LicenseUrl?.value || ''});
  }
}
const requests=[['Fried rice','vegetable fried rice'],['Chow mein','vegetable noodles'],['Korma','vegetable korma'],['Dal','dal tadka'],['Sweet corn soup','vegetarian sweet corn soup'],['Badam milk','badam milk'],['Turmeric milk','turmeric milk'],['Tea','black tea cup'],['Gajar ka halwa','gajar ka halwa'],['Breakfast platter','idli dosa sambar']];
for(const [key,term] of requests){
  if(catalog[key]?.photo.includes('/verified-'))continue;
  const data=await query('commons.wikimedia.org',{generator:'search',gsrsearch:`${term} -chicken -beef -pork -mutton -fish`,gsrnamespace:'6',gsrlimit:'3',prop:'imageinfo',iiprop:'url|extmetadata',iiurlwidth:'640'});
  const page=Object.values(data.query?.pages||{}).sort((a,b)=>a.index-b.index).find(p=>p.imageinfo?.[0]?.thumburl);
  if(!page){console.log(`No result: ${key}`);continue;}
  const info=page.imageinfo[0];const response=await fetch(info.thumburl);if(!response.ok){console.log(`Download failed: ${key}`);continue;}
  const local=`/menu-photos/verified-${key.toLowerCase().replaceAll(' ','-')}.jpg`;
  await writeFile(`public${local}`,Buffer.from(await response.arrayBuffer()));
  const clean=s=>(s||'').replace(/<[^>]*>/g,'').replace(/&amp;/g,'&');
  catalog[key]={photo:local,photoFile:page.title,photoSubject:key,photoSource:info.descriptionurl,photoAuthor:clean(info.extmetadata?.Artist?.value),photoLicense:clean(info.extmetadata?.LicenseShortName?.value),photoLicenseUrl:info.extmetadata?.LicenseUrl?.value||''};
  console.log(`Refined ${key}: ${page.title}`);
  await writeFile('src/photo-catalog.json',JSON.stringify(catalog,null,2)+'\n');
}
await writeFile('src/photo-catalog.json',JSON.stringify(catalog,null,2)+'\n');
