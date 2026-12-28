import photos from './photo-catalog.json' with { type: 'json' };
import dishPhotos from './dish-photos.json' with { type: 'json' };

// Typical portions, not restaurant recipes. Ranges deliberately account for
// variation in portion size, oil, dairy and sugar. No lab-tested claims.
const profiles = [
  [/dosa|adai/i, 'Dosa (food)', '1 dosa, without accompaniments', 220, ['rice', 'urad dal', 'oil', 'salt']],
  [/idli/i, 'Idli', '2 idlis, without accompaniments', 140, ['rice', 'urad dal', 'salt']],
  [/vada/i, 'Medu vada', '2 pieces', 280, ['urad dal', 'onion', 'curry leaves', 'spices', 'frying oil']],
  [/uttapam/i, 'Uttapam', '1 medium uttapam', 240, ['rice', 'urad dal', 'oil', 'salt']],
  [/poori|bhature/i, 'Puri (food)', '2 breads with curry', 550, ['wheat flour', 'oil', 'potato or chickpea curry', 'spices']],
  [/pongal/i, 'Pongal (dish)', '1 bowl (200 g)', 300, ['rice', 'moong dal', 'ghee', 'pepper', 'cumin', 'cashews']],
  [/upma|kichadi/i, 'Upma', '1 bowl (200 g)', 280, ['semolina', 'vegetables', 'oil', 'mustard seeds', 'curry leaves']],
  [/idiyappam/i, 'Idiyappam', '3 nests with accompaniment', 320, ['rice flour', 'salt', 'coconut milk or vegetable kurma']],
  [/appam/i, 'Appam', '2 appams with kurma', 380, ['rice', 'coconut', 'yeast', 'vegetables', 'spices']],
  [/kothu|kaima/i, 'Kottu', '1 plate (300 g)', 600, ['parotta', 'vegetables', 'onion', 'tomato', 'oil', 'spices']],
  [/parotta/i, 'Parotta', '2 parottas with kurma', 580, ['refined wheat flour', 'oil', 'vegetables', 'coconut', 'spices']],
  [/meals|thali|mini tiffin/i, 'Thali', '1 assorted plate', 750, ['rice or breads', 'lentils', 'vegetable curries', 'chutney or pickle', 'curd', 'oil', 'spices']],
  [/biryani|pulao/i, 'Pilaf', '1 bowl (250 g)', 400, ['basmati rice', 'vegetables', 'onion', 'oil', 'whole spices']],
  [/fried rice/i, 'Fried rice', '1 plate (250 g)', 430, ['rice', 'vegetables', 'oil', 'soy sauce', 'pepper']],
  [/noodles|chow mein/i, 'Chow mein', '1 plate (250 g)', 430, ['wheat noodles', 'vegetables', 'oil', 'soy sauce']],
  [/spring roll/i, 'Spring roll', '2 rolls', 300, ['wheat wrappers', 'cabbage', 'carrot', 'soy sauce', 'frying oil']],
  [/soup/i, 'Sweet corn soup', '1 bowl (200 ml)', 110, ['vegetable stock', 'vegetables', 'cornflour', 'salt', 'pepper']],
  [/manchurian|chilli paneer|chilli mushroom|chilli gobi|chilli potato|crispy baby corn/i, 'Manchurian (dish)', '1 plate (200 g)', 380, ['vegetables', 'cornflour', 'wheat flour', 'soy sauce', 'chilli sauce', 'oil']],
  [/rice/i, 'Jeera rice', '1 bowl (200 g)', 290, ['rice', 'oil', 'salt', 'spices']],
  [/chapati|phulka|roti/i, 'Chapati', '2 breads, without curry', 220, ['whole wheat flour', 'water', 'salt']],
  [/naan|kulcha|paratha/i, 'Naan', '1 bread, without curry', 280, ['wheat flour', 'yogurt', 'oil', 'salt']],
  [/dal|rajma|chana/i, 'Dal', '1 bowl (200 g)', 280, ['lentils or beans', 'onion', 'tomato', 'oil', 'spices']],
  [/paneer|kofta/i, 'Shahi paneer', '1 bowl (200 g), without bread or rice', 380, ['paneer', 'onion', 'tomato', 'oil', 'spices']],
  [/^(?!.*(?:tea|buttermilk|falooda)).*(?:kurma|korma|kootu|avial|curry|jalfrezi|masala|aloo)/i, 'Korma', '1 bowl (200 g)', 260, ['vegetables', 'onion', 'oil', 'spices']],
  [/falooda/i, 'Falooda', '1 glass (300 ml)', 450, ['milk', 'vermicelli', 'basil seeds', 'rose syrup', 'ice cream']],
  [/payasam|kheer/i, 'Kheer', '1 cup (150 ml)', 230, ['milk', 'sugar', 'cardamom', 'cashews']],
  [/milkshake/i, 'Milkshake', '1 glass (250 ml)', 330, ['milk', 'ice cream', 'sugar']],
  [/lassi/i, 'Lassi', '1 glass (250 ml)', 200, ['yogurt', 'water', 'sugar']],
  [/buttermilk/i, 'Buttermilk', '1 glass (250 ml)', 70, ['yogurt', 'water', 'salt']],
  [/juice/i, 'Orange juice', '1 glass (250 ml), no added sugar', 120, ['fresh fruit']],
  [/soda|cooler|sharbat/i, 'Lemonade', '1 glass (250 ml)', 100, ['water', 'sugar', 'lime juice']],
  [/coffee/i, 'Indian filter coffee', '1 cup (150 ml)', 90, ['coffee', 'milk', 'sugar']],
  [/tea/i, 'Masala chai', '1 cup (150 ml)', 80, ['tea leaves', 'milk', 'sugar']],
  [/milk|hot chocolate/i, 'Badam milk', '1 cup (200 ml)', 170, ['milk', 'sugar']],
  [/cake|brownie/i, 'Chocolate cake', '1 slice (80 g)', 300, ['wheat flour', 'sugar', 'butter or oil', 'milk', 'raising agent']],
  [/kulfi/i, 'Kulfi', '1 serving (80 g)', 180, ['milk', 'sugar', 'cardamom']],
  [/ice cream|sundae|fudge|banana split/i, 'Ice cream', '1 serving (100 g)', 230, ['milk', 'cream', 'sugar']],
  [/gulab jamun/i, 'Gulab jamun', '2 pieces', 300, ['milk solids', 'flour', 'sugar syrup', 'frying oil']],
  [/rasmalai/i, 'Ras malai', '2 pieces with milk', 250, ['chhena', 'milk', 'sugar', 'cardamom']],
  [/rasgulla/i, 'Rasgulla', '2 pieces', 190, ['chhena', 'sugar syrup']],
  [/halwa|kesari/i, 'Kesari bat', '1 portion (100 g)', 300, ['semolina', 'ghee', 'sugar', 'cardamom']],
  [/mysore pak/i, 'Mysore pak', '2 small pieces (60 g)', 310, ['gram flour', 'ghee', 'sugar']],
  [/jalebi/i, 'Jalebi', '3 small pieces (60 g)', 250, ['refined wheat flour', 'sugar syrup', 'frying oil']],
  [/fruit salad/i, 'Fruit salad', '1 bowl (200 g)', 120, ['mixed fresh fruit']]
];
const photoRules = [
  [/rava.*dosa/i,'Rava dosa'], [/masala dosa/i,'Masala dosa'], [/rava idli/i,'Rava idli'], [/curd vada/i,'Dahi vada'],
  [/palak paneer/i,'Palak paneer'], [/matar paneer/i,'Matar paneer'], [/paneer butter/i,'Paneer makhani'], [/kadai paneer/i,'Kadai paneer'], [/tikka/i,'Paneer tikka masala'], [/bhurji/i,'Paneer bhurji'],
  [/aloo gobi/i,'Aloo gobi'], [/aloo matar/i,'Aloo mutter'], [/jeera aloo/i,'Jeera aloo'], [/bhindi/i,'Bhindi masala'], [/chana/i,'Chana masala'], [/dal makhani/i,'Dal makhani'], [/rajma/i,'Rajma'], [/chole bhature/i,'Chole bhature'],
  [/curd rice/i,'Curd rice'], [/lemon rice/i,'Lemon rice'], [/tamarind rice/i,'Pulihora'], [/tomato rice/i,'Tomato rice'], [/coconut rice/i,'Coconut rice'], [/avial/i,'Avial'],
  [/paratha/i,'Paratha'], [/kulcha/i,'Kulcha'], [/chilli paneer/i,'Chilli paneer'], [/hot.*sour soup/i,'Hot and sour soup'], [/manchow/i,'Manchow soup'],
  [/black coffee/i,'Coffee'], [/green tea/i,'Green tea'], [/black tea|lemon tea/i,'Tea'], [/hot chocolate/i,'Hot chocolate'], [/turmeric/i,'Turmeric milk'],
  [/orange juice/i,'Orange juice'], [/pineapple juice/i,'Pineapple juice'], [/pomegranate juice/i,'Pomegranate juice'], [/apple juice/i,'Apple juice'], [/grape juice/i,'Grape juice'], [/carrot juice/i,'Carrot juice'],
  [/sharbat/i,'Sharbat'], [/black forest/i,'Black Forest gateau'], [/red velvet/i,'Red velvet cake'], [/fruit cake/i,'Fruitcake'], [/brownie/i,'Chocolate brownie'], [/sundae|fudge/i,'Sundae'], [/banana split/i,'Banana split'], [/carrot halwa/i,'Gajar ka halwa']
];
const additions = [
  [/ghee/i,'ghee',45], [/butter/i,'butter',40], [/cheese/i,'cheese',70], [/paneer/i,'paneer',80], [/mushroom/i,'mushrooms',15], [/gobi/i,'cauliflower',15], [/podi/i,'lentil spice powder',35], [/onion/i,'onion',10], [/tomato/i,'tomato',10], [/garlic/i,'garlic',5], [/coriander/i,'coriander',0], [/palak/i,'spinach',10], [/schezwan/i,'Schezwan sauce',30], [/masala dosa/i,'spiced potato filling',100], [/mysore/i,'red chutney',30], [/chocolate/i,'cocoa',20], [/strawberry/i,'strawberries',15], [/mango/i,'mango',30], [/banana/i,'banana',50], [/pista/i,'pistachios',35], [/badam/i,'almonds',40], [/dry fruit/i,'mixed nuts and dried fruit',60], [/rose/i,'rose syrup',30], [/kesar/i,'saffron',0], [/vanilla/i,'vanilla',0], [/cardamom/i,'cardamom',0], [/ginger|sukku/i,'ginger',0], [/mint/i,'mint',0], [/lemon|lime/i,'lime or lemon',0], [/coconut/i,'coconut',30], [/sweet corn/i,'sweet corn',20], [/baby corn/i,'baby corn',15]
];
export function enrichDish(dish, useOverrides = true) {
  const name = dish.name;
  const profile = profiles.find(([re]) => re.test(name));
  if (!profile) throw new Error(`Missing dish profile: ${name}`);
  let [,subject,serving,calories,base] = profile;
  let ingredients = [...base];
  for(const [re,ingredient,extra] of additions) if(re.test(name) && !ingredients.includes(ingredient)){ingredients.push(ingredient);calories+=extra;}
  if(/rava/i.test(name)){ingredients=ingredients.filter(x=>x!=='rice');ingredients.push('semolina');}
  if(/sambar|rasam/i.test(name)){ingredients.push(/sambar/i.test(name)?'sambar (lentils, tamarind, vegetables)':'rasam (tomato, tamarind, spices)');calories+=50;}
  if(/curd/i.test(name))ingredients.push('yogurt');
  if(/country sugar/i.test(name))ingredients=ingredients.map(x=>x==='sugar'?'unrefined cane sugar':x);
  if(/black coffee|black tea|green tea|lemon tea/i.test(name)){ingredients=ingredients.filter(x=>!['milk','sugar'].includes(x));calories=/country sugar/i.test(name)?35:5;serving='1 cup (150 ml), without milk';}
  if(/salt lassi/i.test(name)){ingredients=ingredients.filter(x=>x!=='sugar');ingredients.push('salt');calories=120;}
  if(/salt lime soda/i.test(name)){ingredients=['carbonated water','lime juice','salt'];calories=10;}
  if(/juice/i.test(name)){ingredients=[name.replace(/ Juice$/,'').toLowerCase()];}
  if(/semiya payasam/i.test(name))ingredients.push('vermicelli');
  if(/paal payasam/i.test(name))ingredients.push('rice');
  if(/paruppu payasam/i.test(name))ingredients.push('moong dal','jaggery');
  if(/sago payasam/i.test(name))ingredients.push('tapioca pearls');
  if(/aval payasam/i.test(name))ingredients.push('flattened rice');
  if(/wheat payasam/i.test(name))ingredients.push('broken wheat');
  if(/carrot halwa/i.test(name))ingredients=ingredients.map(x=>x==='semolina'?'carrot':x);
  if(/badam halwa/i.test(name))ingredients=ingredients.map(x=>x==='semolina'?'almonds':x);
  if(/chana|chole/i.test(name))ingredients.push('chickpeas');
  if(/rajma/i.test(name))ingredients=ingredients.map(x=>x==='lentils or beans'?'kidney beans':x);
  if(/bhindi/i.test(name))ingredients.push('okra');
  if(/aloo/i.test(name))ingredients.push('potato');
  if(/matar|peas/i.test(name))ingredients.push('green peas');
  if(/oreo|cookies/i.test(name))ingredients.push('chocolate sandwich cookies');
  const exact = Object.keys(photos).find(key => key.toLowerCase() === name.toLowerCase());
  const match = photoRules.find(([re,key])=>re.test(name)&&photos[key]);
  const candidates = [useOverrides ? dishPhotos[name] : null, photos[exact], photos[match?.[1]], photos[subject]];
  const photo = candidates.find(p => p && !/chicken|mutton|beef|pork|fish/i.test(p.photoSubject));
  if(!photo) throw new Error(`Missing photo family: ${subject} (${name})`);
  return {...dish,...photo,serving,calories:`${Math.max(0,Math.round(calories*.75/10)*10)}–${Math.round(calories*1.25/10)*10}`,ingredients:[...new Set(ingredients)],nutrition:'Estimated calories for a typical recipe and portion, not measured restaurant nutrition. Ingredients are typical and may differ. Ask the restaurant about allergens and dietary requirements.',photoCaption:`Public photo: ${photo.photoSubject}. The exact preparation and toppings may differ.`};
}
