const plans = {
  Pokhara: {
    image:"/images/pokhara.jpg", region:"Gandaki Province", intro:"A lakeside base for mountain views, gentle adventures and relaxed evenings.",
    balanced:[["Lakeside arrival","Settle in around Phewa Lake, explore the waterfront and enjoy sunset views from the lakeside promenade.","Easy arrival day"],["Views & viewpoints","Start early for a Sarangkot sunrise if weather allows, then explore the World Peace Pagoda area and the lake.","Nature + scenery"],["Caves & old town","Visit one or two local cave or waterfall attractions, then leave time for a relaxed meal and departure.","Flexible finish"]],
    nature:[["Lake and mountain air","Walk beside Phewa Lake and take a boat ride when conditions are safe. Keep the afternoon open for rest.","Outdoor start"],["Sunrise and trails","Choose Sarangkot or a nearby viewpoint for early mountain scenery; add a short local walk suited to your fitness.","Early start"],["Waterfall and green spaces","Explore the Davis Falls area and nearby green spaces, checking local access and conditions.","Nature day"]],
    culture:[["Lakeside and local life","Explore the waterfront, local markets and neighbourhood cafés to get oriented.","Gentle introduction"],["Heritage and reflection","Visit the World Peace Pagoda area and local cultural sites; dress respectfully at religious places.","Culture day"],["Old Pokhara","Explore older neighbourhoods and local food traditions before departure.","Local flavour"]],
    relaxed:[["Arrive and unwind","Check in, take a gentle lakeside stroll and enjoy an unhurried evening.","Low effort"],["A slow lake day","Choose a short boat outing if conditions permit, with plenty of time for cafés and rest.","Easy pace"],["Free-choice morning","Keep the morning open for a favourite spot or a late breakfast before departure.","Flexible finish"]]
  },
  Chitwan: {
    image:"/images/chitwan.jpg", region:"Bagmati Province", intro:"A warm lowland escape shaped by river landscapes, community culture and wildlife experiences.",
    balanced:[["Arrive in Sauraha","Travel to Sauraha, settle in and take an evening walk through the village area.","Arrival + local life"],["Nature and wildlife","Choose a licensed, locally guided nature activity and follow park rules and wildlife-distance guidance.","Guided outdoors"],["Culture and departure","Learn about local Tharu culture through a community-led experience, then depart at a comfortable time.","Community-led"]],
    nature:[["River-country arrival","Arrive in Sauraha and enjoy a quiet riverside walk while following local safety advice.","Gentle start"],["Guided nature day","Book a permitted activity with an authorised local guide; wildlife sightings are never guaranteed.","Wildlife etiquette"],["Birds and wetlands","Explore suitable birdwatching or wetland areas with local guidance before departure.","Nature finish"]],
    culture:[["Sauraha and community","Get to know the village and ask local hosts about community-led cultural experiences.","Local welcome"],["Tharu heritage","Choose a respectful, community-run cultural programme and learn about local traditions.","Heritage focus"],["Slow morning","Enjoy a relaxed breakfast and local market time before travelling onward.","Easy finish"]],
    relaxed:[["Arrive and settle","Check in, take a short village walk and keep the evening free.","Unhurried"],["Choose your own pace","Pick one optional guided activity or spend the day resting by the river.","Flexible day"],["Leisurely departure","Enjoy a slow breakfast and leave enough time for your onward journey.","Easy finish"]]
  },
  Lumbini: {
    image:"/images/lumbini.jpg", region:"Lumbini Province", intro:"A reflective journey through one of the world's most important Buddhist pilgrimage landscapes.",
    balanced:[["Arrive in Lumbini","Settle in and orient yourself around the wider pilgrimage area; keep the first afternoon light.","Arrival day"],["Sacred Garden and monasteries","Explore the Sacred Garden and monastery zones respectfully, allowing time for quiet reflection.","Heritage focus"],["Local history and departure","Visit a local museum or heritage stop if open, then plan your onward journey.","Flexible finish"]],
    nature:[["A calm arrival","Arrive and take a gentle walk through the green spaces around the pilgrimage area.","Easy start"],["Gardens and quiet paths","Spend time in the Sacred Garden and surrounding landscaped areas, respecting quiet zones.","Slow outdoors"],["Open morning","Enjoy a final quiet walk before departure.","Gentle finish"]],
    culture:[["Arrival and orientation","Learn about Lumbini's significance and plan visits around local site guidance.","Context first"],["Monastic zone exploration","Explore monastery areas and the Sacred Garden with respectful dress and behaviour.","Culture day"],["Museum and reflection","Visit a museum or interpretation centre if open, then depart.","Heritage finish"]],
    relaxed:[["Arrive and rest","Keep the first day simple and settle into your accommodation.","Low effort"],["A reflective day","Spend unhurried time in the Sacred Garden and selected monastery areas.","Slow pace"],["Open time","Leave the final morning flexible for reflection and departure.","Flexible finish"]]
  },
  Ilam: {
    image:"/images/ilam.jpg", region:"Koshi Province", intro:"A slower eastern-hills escape with tea gardens, green ridgelines and cool highland air.",
    balanced:[["Arrive among the hills","Reach Ilam, settle in and enjoy a gentle walk near the town or tea-growing landscape.","Scenic arrival"],["Tea gardens and viewpoints","Explore local tea gardens and nearby viewpoints, checking access with local hosts.","Highland scenery"],["Local flavours and departure","Try local produce, enjoy a final viewpoint and leave time for the onward road journey.","Easy finish"]],
    nature:[["Green-hill arrival","Arrive and take a short walk to enjoy the landscape without rushing.","Nature start"],["Tea gardens and trails","Explore tea-growing areas and nearby walking routes with local guidance.","Outdoor day"],["Sunrise or viewpoint","Choose a nearby viewpoint if weather and road conditions allow, then depart.","Scenic finish"]],
    culture:[["Town and local life","Explore Ilam town and learn about the region's tea-growing communities.","Local introduction"],["Tea culture","Visit a tea garden or producer that welcomes visitors; ask before entering private fields.","Community focus"],["Food and departure","Enjoy regional flavours and a relaxed final morning.","Local finish"]],
    relaxed:[["Settle into Ilam","Arrive, rest and enjoy the cooler hill atmosphere.","Low effort"],["A slow tea-country day","Spend an unhurried day around tea gardens and scenic stops.","Slow pace"],["Flexible morning","Keep plans light and allow extra time for road travel.","Easy finish"]]
  },
  Kathmandu: {
    image:"", region:"Bagmati Province", intro:"A layered valley of historic squares, living traditions, temples and neighbourhood food.",
    balanced:[["Arrive and explore","Get oriented around your chosen neighbourhood and enjoy an easy evening walk.","Arrival + food"],["Heritage squares","Choose a UNESCO-listed heritage area such as Kathmandu Durbar Square or Patan, checking current entry details.","Architecture + history"],["Temple and local lanes","Explore a major temple area and local markets respectfully, then depart or extend your stay.","Living heritage"]],
    nature:[["Valley orientation","Take a gentle walk in a green space or hill-edge neighbourhood.","Easy start"],["Hill and viewpoint day","Choose a nearby valley viewpoint or nature walk after checking weather and access.","Outdoors"],["Garden morning","Spend time in a garden or open space before departure.","Gentle finish"]],
    culture:[["Old city introduction","Explore a historic neighbourhood with a local guide if you want deeper context.","Heritage start"],["Patan or Bhaktapur","Choose one historic city area and allow time for courtyards, temples and local craft traditions.","Culture focus"],["Temple traditions","Visit a major religious site respectfully and check visitor rules before arrival.","Living culture"]],
    relaxed:[["Arrive and settle","Keep the first day neighbourhood-based and enjoy local food.","Low effort"],["Choose one heritage area","Explore one historic area slowly rather than rushing between sites.","Slow pace"],["Free morning","Leave the final morning open for a café, market or garden visit.","Flexible finish"]]
  }
};
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const extensions = {
  Pokhara:[["Adventure choice","Add a guided activity such as paragliding or a short hike only after checking operator credentials and weather.","Optional activity"],["Mountain day","Keep a full day for a locally guided day walk or a nearby viewpoint.","Flexible outdoors"],["Local food trail","Explore local cafés and regional food at an unhurried pace.","Food + neighbourhoods"],["Buffer and departure","Keep a weather and road-condition buffer before your onward journey.","Travel buffer"]],
  Chitwan:[["Community experience","Add another community-led experience or a conservation learning visit where available.","Local connection"],["Nature at a slower pace","Choose a second permitted guided nature activity; wildlife sightings are not guaranteed.","Guided outdoors"],["Village and food day","Spend more time with local hosts and regional food traditions.","Local connection"],["Buffer and departure","Keep a buffer for road conditions and your onward journey.","Travel buffer"]],
  Lumbini:[["Monastery discovery","Explore another monastery area at a respectful pace, following visitor guidance.","Heritage extension"],["Museum and learning","Add time for interpretation, history and learning if visitor facilities are open.","Culture extension"],["Quiet reflection","Leave a day intentionally unstructured for reflection and rest.","Slow pace"],["Buffer and departure","Keep a buffer for onward transport and local conditions.","Travel buffer"]],
  Ilam:[["Tea country extension","Visit another tea-growing area with permission from local hosts.","Highland scenery"],["Nearby viewpoint","Choose a nearby viewpoint after checking weather and road access.","Scenic extension"],["Local produce and crafts","Spend time with local producers and small businesses where visitor access is welcomed.","Community focus"],["Buffer and departure","Allow extra time for hill roads and your onward journey.","Travel buffer"]],
  Kathmandu:[["Neighbourhood day","Choose a neighbourhood and explore its food, craft and everyday life slowly.","Local discovery"],["Valley excursion","Add a nearby heritage or nature excursion after checking current access and transport.","Flexible excursion"],["Food and craft","Explore local food traditions and craft markets with time to browse.","Local discovery"],["Buffer and departure","Keep a buffer for city traffic and onward travel.","Travel buffer"]]
};
const destinationProfiles={
  "Bhaktapur":{region:"Bagmati Province",image:"",intro:"A heritage city of brick lanes, pagoda temples, courtyards and traditional craft." ,highlights:["Durbar Square","Nyatapola Temple","Pottery Square"]},
  "Lalitpur (Patan)":{region:"Bagmati Province",image:"",intro:"Discover Patan's celebrated architecture, courtyards, metalwork and living Newari culture.",highlights:["Patan Durbar Square","Golden Temple","Traditional crafts"]},
  "Nagarkot":{region:"Bagmati Province",image:"",intro:"A peaceful hill escape known for Himalayan viewpoints, sunrise possibilities and short walks.",highlights:["Sunrise viewpoints","Hill walks","Mountain scenery"]},
  "Bandipur":{region:"Gandaki Province",image:"",intro:"Slow down in a preserved hilltop bazaar with traditional architecture and wide mountain views.",highlights:["Old bazaar","Mountain panoramas","Local culture"]},
  "Gorkha":{region:"Gandaki Province",image:"",intro:"Explore Nepal's historic hill country, heritage landmarks and surrounding landscapes.",highlights:["Gorkha Durbar","Local heritage","Hill scenery"]},
  "Jomsom":{region:"Gandaki Province",image:"",intro:"A high Himalayan gateway to the Kali Gandaki valley and Mustang landscapes.",highlights:["Kali Gandaki","Mountain views","Mustang gateway"]},
  "Mustang":{region:"Gandaki Province",image:"",intro:"Discover dramatic trans-Himalayan scenery, ancient settlements and distinctive local heritage.",highlights:["Lo Manthang region","High-altitude landscapes","Monasteries"]},
  "Manang":{region:"Gandaki Province",image:"",intro:"A Himalayan settlement surrounded by high peaks and trekking trails in the Annapurna region.",highlights:["Annapurna Circuit","Mountain trails","Highland culture"]},
  "Lukla":{region:"Koshi Province",image:"",intro:"A mountain gateway for journeys into the Everest region; flights and trails are weather dependent.",highlights:["Everest gateway","Mountain flights","Trekking routes"]},
  "Everest Region":{region:"Koshi Province",image:"",intro:"Plan carefully for high-altitude trails, Sherpa communities and spectacular Himalayan landscapes.",highlights:["Sagarmatha region","Sherpa culture","High-altitude trekking"]},
  "Rara Lake":{region:"Karnali Province",image:"",intro:"A remote alpine lake experience surrounded by forests, quiet trails and mountain wilderness.",highlights:["Rara National Park","Alpine lake","Nature trails"]},
  "Bardiya":{region:"Lumbini Province",image:"",intro:"Explore western Terai nature and community-led conservation experiences with local guidance.",highlights:["Bardiya National Park","Wildlife conservation","Tharu culture"]},
  "Koshi Tappu":{region:"Koshi Province",image:"",intro:"A wetland landscape known for birdlife, river habitats and conservation-focused visits.",highlights:["Birdwatching","Wetlands","Wildlife conservation"]},
  "Janakpur":{region:"Madhesh Province",image:"/images/janakpur.jpg",intro:"Experience Mithila art, sacred heritage and the distinctive cultural life of the eastern Terai.",highlights:["Janaki Mandir","Mithila culture","Heritage walks"]},
  "Dharan":{region:"Koshi Province",image:"/images/dharan.jpg",intro:"A lively eastern city and a convenient base for local food, viewpoints and nearby hill escapes.",highlights:["Local food","Bhedetar gateway","Eastern Nepal"]},
  "Biratnagar":{region:"Koshi Province",image:"/images/biratnagar.jpg",intro:"Explore a major eastern Nepal hub, local markets and nearby cultural and nature destinations.",highlights:["Eastern gateway","Local markets","Regional connections"]},
  "Butwal":{region:"Lumbini Province",image:"",intro:"A growing gateway city linking the western Terai with hill towns and heritage destinations.",highlights:["Siddharthanagar gateway","Local markets","Western connections"]},
  "Hetauda":{region:"Bagmati Province",image:"",intro:"A relaxed central Nepal city connecting the Terai, forested foothills and nearby heritage routes.",highlights:["Makwanpur","Central Nepal","Foothill scenery"]},
  "Tansen":{region:"Lumbini Province",image:"",intro:"A historic hill town with old bazaars, traditional crafts and scenic views across Palpa.",highlights:["Rani Mahal","Old bazaar","Palpa culture"]},
  "Nepalgunj":{region:"Lumbini Province",image:"",intro:"A western Nepal travel hub and starting point for journeys into remote mountain regions.",highlights:["Bageshwori Temple","Local markets","Western gateway"]},
  "Dhangadhi":{region:"Sudurpashchim Province",image:"",intro:"Discover far-western Nepal's urban life, regional food and gateways to protected landscapes.",highlights:["Far-west culture","Local food","Shuklaphanta gateway"]},
  "Bhedetar":{region:"Koshi Province",image:"",intro:"A cool eastern hill station with viewpoints, fresh air and easy access to local food stops.",highlights:["Viewpoints","Mountain air","Local food"]}
};
const genericExtensions={};
for(const [name,profile] of Object.entries(destinationProfiles)){
  const h=profile.highlights;
  const intro=profile.intro;
  plans[name]={
    image:profile.image,region:profile.region,intro,
    balanced:[[ "Arrive and get oriented","Arrive in "+name+", settle in and explore a nearby neighbourhood or viewpoint at an easy pace.","Arrival day"],["Explore the highlights","Choose from "+h[0]+", "+h[1]+" and other locally recommended stops. Check access and opening information before setting out.","Main discovery day"],["Local flavour and onward travel","Enjoy "+h[2]+", try regional food and leave a comfortable buffer for your onward journey.","Flexible finish"]],
    nature:[["A gentle arrival","Settle in and enjoy the surrounding landscape with a short walk suited to the weather and your ability.","Easy start"],["Nature and scenery","Explore local outdoor highlights such as "+h[1]+" with local guidance; check trail, road and weather conditions.","Outdoor day"],["Slow scenic morning","Choose a quiet viewpoint or nature stop around "+h[2]+" before departure.","Nature finish"]],
    culture:[["Local orientation","Get to know "+name+" through its neighbourhoods, food and everyday life.","Local introduction"],["Heritage and community","Explore "+h[0]+" and "+h[1]+" respectfully, ideally with a knowledgeable local guide.","Culture day"],["Craft, food and stories","Spend time learning about local traditions and regional food before travelling onward.","Heritage finish"]],
    relaxed:[["Arrive and unwind","Check in, rest and enjoy an unhurried first look at "+name+".","Low effort"],["A slow day in "+name,"Choose one or two favourite stops from "+h.join(", ")+" and leave plenty of time for rest.","Slow pace"],["Flexible departure morning","Enjoy a relaxed breakfast and allow extra time for road, weather or flight conditions.","Easy finish"]]
  };
  genericExtensions[name]=[["Explore beyond the centre","Ask a local host about a nearby viewpoint, community experience or short walk that suits current conditions.","Local discovery"],["A flexible extra day","Choose an additional highlight from "+h.join(", ")+", or keep the day free for rest.","Optional day"],["Food and neighbourhoods","Try regional dishes and spend time with local businesses and communities.","Local flavour"],["Buffer and departure","Keep a buffer for changing road, weather and transport conditions before your onward journey.","Travel buffer"]];
}
const form = document.getElementById("plannerForm");
const destination = document.getElementById("destination");
const requestedDestination = new URLSearchParams(location.search).get("destination");
if(requestedDestination && Object.prototype.hasOwnProperty.call(plans,requestedDestination)) destination.value=requestedDestination;
const nearbyAttractions={
  "Pokhara":[["Phewa Lake & Tal Barahi","Lakeside waterfront and island temple; check boat conditions"],["Sarangkot","Popular sunrise and Himalayan viewpoint; weather dependent"],["World Peace Pagoda","Hilltop stupa and lake views"],["Davis Falls & Gupteshwor Cave","Paired city attractions; check local opening/access"]],
  "Chitwan":[["Chitwan National Park","Protected-area experiences with authorised guides and permits"],["Tharu Cultural Museum","Learn about local Tharu heritage; check opening hours"],["Bishazari Tal","Wetland and birdlife area; local access guidance advised"],["Rapti River waterfront","Riverside walks around Sauraha; follow wildlife safety guidance"]],
  "Lumbini":[["Maya Devi Temple","Sacred Garden and birthplace tradition site"],["Ashoka Pillar","Historic pillar within the sacred complex"],["World Peace Pagoda","Peace pagoda and monastic landscape"],["International Monastic Zone","Monasteries representing different Buddhist traditions"]],
  "Ilam":[["Kanyam Tea Garden","Tea estates and rolling green hills"],["Antu Danda","Sunrise viewpoint; visibility depends on weather"],["Mai Pokhari","Ramsar wetland and forested surroundings"],["Fikkal Bazaar","Local market and tea-country gateway"]],
  "Kathmandu":[["Pashupatinath Temple","Major Hindu temple complex; observe visitor rules"],["Boudhanath Stupa","Large Buddhist stupa and surrounding lanes"],["Swayambhunath","Hilltop stupa with valley views"],["Kathmandu Durbar Square","Historic palace square and living heritage"]],
  "Bhaktapur":[["Bhaktapur Durbar Square","Historic palace square and temples"],["Nyatapola Temple","Five-storey pagoda at Taumadhi Square"],["Pottery Square","Traditional pottery workshops and lanes"],["Dattatreya Square","Historic temples, woodwork and courtyards"]],
  "Lalitpur (Patan)":[["Patan Durbar Square","Historic palace complex and courtyards"],["Patan Museum","Nepalese art and cultural collections"],["Golden Temple (Hiranya Varna Mahavihar)","Historic Buddhist monastery"],["Kumbheshwar Temple","Traditional temple complex"]],
  "Nagarkot":[["Nagarkot View Tower","Panoramic Himalayan viewpoint; weather dependent"],["Nagarkot Nature Trail","Short walks through hill villages"],["Kali Devi Temple","Local hilltop shrine"],["Changunarayan Temple","Historic temple site on the nearby ridge"]],
  "Bandipur":[["Bandipur Bazaar","Preserved hill-town streets and Newari architecture"],["Thani Mai Temple","Hilltop viewpoint above Bandipur"],["Siddha Cave","Large cave; visit with local guidance"],["Tundikhel","Open ridge with mountain views"]],
  "Gorkha":[["Gorkha Durbar","Historic palace and temple complex"],["Gorakhnath Cave","Religious cave below the palace"],["Manakamana Temple","Popular hilltop temple; cable car access varies"],["Ligligkot","Historic ridge and viewpoint"]],
  "Jomsom":[["Marpha Village","Traditional stone houses and apple orchards"],["Kagbeni","Historic village near the Kali Gandaki corridor"],["Dhumba Lake","High-altitude lake near Jomsom"],["Thini Village","Traditional settlement and mountain views"]],
  "Mustang":[["Muktinath Temple","Important pilgrimage site; high-altitude conditions apply"],["Lo Manthang","Walled historic settlement; permits and access rules apply"],["Kagbeni","Historic gateway village"],["Chhoser Cave","Cave complex; local access and permits may apply"]],
  "Manang":[["Bhraka Monastery","Historic monastery near Manang village"],["Gangapurna Lake","Glacial lake and mountain scenery"],["Manang village","Traditional Himalayan settlement"],["Ice Lake (Kicho Tal)","High-altitude hike; acclimatisation essential"]],
  "Lukla":[["Lukla Bazaar","Gateway town and trekking services"],["Chheplung Village","Traditional village on the trail"],["Phakding","Riverside village on the Everest trail"],["Namche Bazaar","Major Sherpa town; reached by trek, not a nearby road trip"]],
  "Everest Region":[["Namche Bazaar","Sherpa hub and acclimatisation stop"],["Tengboche Monastery","Famous monastery with mountain views"],["Hotel Everest View area","High-altitude viewpoint; access depends on route and weather"],["Sagarmatha National Park","Protected Himalayan landscape; permits required"]],
  "Rara Lake":[["Rara Lake","Alpine lake inside Rara National Park"],["Murma Top","Panoramic viewpoint; hike and weather dependent"],["Rara National Park","Protected area with local conservation rules"],["Talcha Airport area","Regional access point; flights are weather dependent"]],
  "Bardiya":[["Bardiya National Park","Wildlife experiences with authorised guides"],["Tharu villages","Community-led cultural experiences"],["Karnali River","River landscape and local activities"],["Babai Valley","Scenic protected-area landscape; access restrictions apply"]],
  "Koshi Tappu":[["Koshi Tappu Wildlife Reserve","Wetland reserve and birdwatching"],["Koshi Barrage","River and wetland viewpoint"],["Arjundhara","Regional temple stop"],["Local wetlands","Seasonal birdlife; use local guides"]],
  "Janakpur":[["Janaki Mandir","Landmark temple dedicated to Sita"],["Ram Mandir","Historic temple near the central market"],["Dhanush Sagar","Sacred pond near Janaki Mandir"],["Ram Sita Vivah Mandap","Temple complex associated with the Ramayana"]],
  "Dharan":[["Budha Subba Temple","Popular local shrine"],["Dantakali Temple","Hilltop religious site"],["Pindeshwor Temple","Historic temple in central Dharan"],["Bhedetar","Nearby hill station and viewpoints"]],
  "Biratnagar":[["Baraha Kshetra","Important pilgrimage area; allow road-transfer time"],["Biratnagar Jute Mills area","Industrial heritage context; access may be restricted"],["Koshi Tappu Wildlife Reserve","Wetland reserve reached by road transfer"],["Haat Bazaar","Local market experience; market days vary"]],
  "Butwal":[["Manimukunda Sen Park","Historic garden and archaeological area"],["Siddha Baba Temple","Temple on the Butwal-Palpa road"],["Jitgadhi Fort","Historic fort site"],["Tilaurakot","Ancient archaeological site; longer regional transfer"]],
  "Hetauda":[["Makwanpur Gadhi","Historic fort and hilltop setting"],["Martyr Memorial Park","Memorial park and gardens"],["Churia foothills","Nature and forest landscapes; local access advised"],["Indrasarovar","Reservoir area requiring a road transfer"]],
  "Tansen":[["Rani Mahal","Historic palace beside the Kali Gandaki River; road/foot access varies"],["Tansen Durbar","Historic town landmark"],["Srinagar Hill","Town and Himalayan viewpoint"],["Amar Narayan Temple","Traditional pagoda-style temple"]],
  "Nepalgunj":[["Bageshwori Temple","Major regional temple"],["Jungeshwar Mahadev","Local religious site"],["Banke National Park","Protected forest and wildlife area; guided access advised"],["Tharu cultural areas","Community-led cultural experiences"]],
  "Dhangadhi":[["Shuklaphanta National Park","Grassland and wildlife reserve; permits and guide advised"],["Jokhar Lake","Local wetland and nature area"],["Ghodaghodi Lake","Ramsar wetland; longer regional transfer"],["Behada Baba Temple","Popular regional shrine"]],
  "Bhedetar":[["Charles Point","Hilltop viewpoint"],["Namaste Falls","Waterfall near the hill station; seasonal flow"],["Pathibhara Temple (Dharan)","Regional shrine requiring a road transfer"],["Dharan Bazaar","Nearby city markets and food stops"]]
};
// Destination-specific planning profiles and local highlights for the V149 nationwide planner.
const expandedNepalProfiles={
 "Dhulikhel":{region:"Bagmati Province",image:"",intro:"A historic hill town with Himalayan panoramas, Newari heritage and relaxed ridge walks.",spots:[["Old Dhulikhel town","Traditional Newari lanes, temples and historic houses"],["Kali Temple viewpoint","Hilltop viewpoint; mountain visibility depends on weather"],["Namobuddha","Important Buddhist pilgrimage site; allow a separate road transfer"],["Panauti heritage town","Nearby historic settlement; plan a separate local transfer"]]},
 "Panauti":{region:"Bagmati Province",image:"/images/panauti.jpg",intro:"A heritage settlement shaped by Newari architecture, riverside shrines and traditional festivals.",spots:[["Indreshwar Mahadev Temple","Historic pagoda-style temple and courtyard"],["Panauti Durbar Square","Traditional town core and heritage streets"],["Roshi river confluence","Riverside sacred landscape; respect local customs"],["Brahmayani Temple","Historic temple area and local pilgrimage site"]]},
 "Kirtipur":{region:"Bagmati Province",image:"",intro:"A hilltop Newari town known for historic temples, traditional lanes and Kathmandu Valley views.",spots:[["Bagh Bhairab Temple","Historic temple and local cultural centre"],["Uma Maheshwar Temple","Hilltop shrine and valley views"],["Chilancho Stupa","Historic Buddhist monument"],["Newari food lanes","Local eateries and traditional dishes"]]},
 "Pharping":{region:"Bagmati Province",image:"",intro:"A spiritual destination south of Kathmandu with monasteries, sacred caves and quiet hill surroundings.",spots:[["Asura Cave","Sacred cave; observe monastery and visitor guidance"],["Dakshinkali Temple","Important Hindu pilgrimage site; check festival-day crowding"],["Yangleshö Cave","Buddhist sacred site in the Pharping area"],["Monastery visits","Respect prayer schedules, dress and photography guidance"]]},
 "Ghandruk":{region:"Gandaki Province",image:"/images/ghandruk-village.jpg",intro:"A Gurung village in the Annapurna region with stone lanes, cultural heritage and mountain views.",spots:[["Gurung Museum","Local cultural history; check opening times"],["Annapurna viewpoints","Mountain visibility depends on weather"],["Traditional village lanes","Stone-built settlement and local architecture"],["Kimche trail access","Trekking route access; confirm current trail and transport conditions"]]},
 "Ghorepani":{region:"Gandaki Province",image:"/images/pokhara.jpg",intro:"A classic Annapurna trekking stop and gateway to the Poon Hill sunrise viewpoint.",spots:[["Poon Hill","Popular sunrise viewpoint; trekking access and permits may apply"],["Ghorepani village","Mountain lodge settlement and trail junction"],["Rhododendron forests","Seasonal blooms and forest trails"],["Deurali ridge","Trekking viewpoint; use local trail guidance"]]},
 "Besisahar":{region:"Gandaki Province",image:"",intro:"A road gateway to the Annapurna Circuit and the Marshyangdi valley.",spots:[["Annapurna Circuit gateway","Confirm current roadhead and trail conditions"],["Marshyangdi river valley","River landscapes and local settlements"],["Besisahar bazaar","Local market and transport services"],["Khudi area","Nearby village and river corridor; check local access"]]},
 "Damauli":{region:"Gandaki Province",image:"",intro:"A central Nepal town at the meeting of river valleys and a useful base for nearby hill journeys.",spots:[["Madi and Seti rivers","River confluence landscape"],["Damauli bazaar","Local market and regional food"],["Bandipur road connection","Plan separate transfer to the hilltop heritage town"],["Vyas cave area","Local religious and cultural site; confirm access"]]},
 "Kanyam":{region:"Koshi Province",image:"/images/ilam.jpg",intro:"Eastern Nepal's tea-country landscape of rolling green estates, viewpoints and cool hill air.",spots:[["Kanyam tea gardens","Tea estates; enter private areas only with permission"],["Antu Danda","Sunrise viewpoint; visibility depends on weather"],["Fikkal bazaar","Local market and tea-country gateway"],["Shree Antu lake area","Scenic highland landscape; check road conditions"]]},
 "Birtamod":{region:"Koshi Province",image:"",intro:"An eastern Terai transport hub connecting travellers to tea country and the eastern hills.",spots:[["Local markets","Regional food and everyday market life"],["Kanyam tea-country route","Longer onward journey into Ilam hills"],["Damak town","Nearby commercial centre"],["Eastern transport hub","Bus connections vary by operator and date"]]},
 "Itahari":{region:"Koshi Province",image:"",intro:"A major eastern junction for journeys between the Terai, Dharan, Biratnagar and hill districts.",spots:[["Itahari chowk","Central junction and local food"],["Dharan road connection","Transfer route to eastern hill destinations"],["Koshi Tappu region","Wetland reserve requires a separate road journey"],["Local markets","Regional produce and everyday city life"]]},
 "Phidim":{region:"Koshi Province",image:"",intro:"A hill-town base for exploring Panchthar's tea-growing slopes and eastern highland communities.",spots:[["Phidim bazaar","Local market and transport hub"],["Panchthar viewpoints","Hill scenery; weather dependent"],["Tea-growing communities","Arrange visits with local hosts"],["Limbu cultural experiences","Community-led visits by prior arrangement"]]},
 "Taplejung":{region:"Koshi Province",image:"",intro:"A remote eastern Himalayan gateway for the Kanchenjunga region; trekking logistics need advance planning.",spots:[["Taplejung bazaar","District centre and trek logistics"],["Kanchenjunga trekking gateway","Permits, guide and route planning required"],["Limbu cultural heritage","Seek community-led local interpretation"],["Pathibhara approach","Mountain road and trail access; check conditions"]]},
 "Pathibhara":{region:"Koshi Province",image:"",intro:"A highland pilgrimage destination in Taplejung reached by a demanding mountain journey.",spots:[["Pathibhara Devi Temple","High-altitude pilgrimage site"],["Deurali trail section","Mountain trail; weather and fitness matter"],["Phungling bazaar","Regional base for supplies and transport"],["Highland viewpoints","Visibility and access depend on weather"]]},
 "Bardibas":{region:"Madhesh Province",image:"",intro:"A central-eastern Terai junction linking highway journeys with nearby hill destinations.",spots:[["East-West Highway junction","Transport connection; check operator schedules"],["Local markets","Madhesh food and daily commerce"],["Bardibas town centre","Local services and rest stop"],["Nearby forest-edge areas","Visit only with local access guidance"]]},
 "Jaleshwar":{region:"Madhesh Province",image:"/images/janakpur.jpg",intro:"A southern Madhesh town with Mithila cultural connections and local religious heritage.",spots:[["Jaleshwar Mahadev Temple","Important local religious site"],["Mithila traditions","Explore local art and cultural practices respectfully"],["Local bazaar","Regional food and everyday market life"],["Janakpur heritage area","Separate road transfer; check local transport"]]},
 "Malangwa":{region:"Madhesh Province",image:"",intro:"A district-centre town in Sarlahi offering a window into everyday Madhesh market life.",spots:[["Malangwa bazaar","Local market and food"],["Sarlahi district centre","Regional services and cultural context"],["Mithila region","Local art and traditions"],["Local pond and temple areas","Ask locally about access and customs"]]},
 "Gaur":{region:"Madhesh Province",image:"",intro:"A southern Terai town with regional markets and cultural connections across the borderland.",spots:[["Gaur bazaar","Local market and regional food"],["Rautahat district centre","Everyday Terai town life"],["Madhesh cultural sites","Visit with local context and respect"],["Gaur town waterfront areas","Check local conditions and access"]]},
 "Tilaurakot":{region:"Lumbini Province",image:"/images/lumbini.jpg",intro:"An important archaeological landscape associated with ancient Kapilavastu and the early life of Siddhartha Gautama.",spots:[["Tilaurakot archaeological site","Ancient fortified settlement and archaeological remains"],["Ancient Kapilavastu","Historic landscape; use official site interpretation"],["Museum and heritage area","Check opening hours and visitor rules"],["Lumbini Sacred Garden","Separate transfer; allow time for the wider heritage circuit"]]},
 "Ramgram":{region:"Lumbini Province",image:"/images/lumbini.jpg",intro:"A Buddhist heritage destination associated with the ancient Ramagrama stupa and the wider Lumbini landscape.",spots:[["Ramagrama Stupa","Important Buddhist heritage site"],["Buddhist heritage landscape","Explore respectfully and follow site guidance"],["Rupandehi countryside","Rural landscape and local communities"],["Lumbini heritage circuit","Plan a separate transfer and check opening information"]]},
 "Devdaha":{region:"Lumbini Province",image:"/images/lumbini.jpg",intro:"A heritage area associated in Buddhist tradition with the maternal family of Siddhartha Gautama.",spots:[["Devdaha archaeological area","Heritage sites; check local interpretation"],["Buddhist heritage sites","Respectful visits and local guidance"],["Community landscape","Local villages and rural surroundings"],["Lumbini","Separate transfer to the Sacred Garden and monasteries"]]},
 "Kapilvastu":{region:"Lumbini Province",image:"/images/lumbini.jpg",intro:"A historic district of archaeological sites and Buddhist heritage in Nepal's southern plains.",spots:[["Ancient Kapilavastu region","Historic and archaeological landscape"],["Tilaurakot","Archaeological site; allow separate travel time"],["Buddhist heritage","Follow site-specific visitor guidance"],["Local museum and interpretation","Check opening times before travel"]]},
 "Swargadwari":{region:"Lumbini Province",image:"",intro:"A hilltop pilgrimage destination in Pyuthan; road access and walking conditions should be checked locally.",spots:[["Swargadwari temple complex","Important hilltop pilgrimage site"],["Pilgrimage trail","Walking route; assess fitness and weather"],["Pyuthan hill landscapes","Mountain and valley scenery"],["Local villages","Community visits with local guidance"]]},
 "Jumla":{region:"Karnali Province",image:"/images/rara-lake.jpg",intro:"A highland district known for distinctive local culture, apple-growing valleys and access to remote Karnali landscapes.",spots:[["Jumla bazaar","Regional market and highland town centre"],["Chandannath Temple","Historic local religious site"],["Sinja Valley","Separate journey to the historic Khasa valley"],["Apple-growing villages","Seasonal agriculture and local produce"]]},
 "Sinja Valley":{region:"Karnali Province",image:"/images/rara-lake.jpg",intro:"A historic Karnali valley associated with the medieval Khasa civilisation and the development of the Nepali language.",spots:[["Khasa heritage sites","Historic settlement and archaeological landscape"],["Kanakasundari area","Local cultural and religious sites"],["Historic valley landscape","Remote rural scenery"],["Jumla","Regional gateway; road access varies by season"]]},
 "Shey Phoksundo":{region:"Karnali Province",image:"/images/phoksundo-lake.jpg",intro:"A spectacular high-altitude lake and protected landscape in Dolpo, requiring careful access and trekking preparation.",spots:[["Phoksundo Lake","High-altitude alpine lake"],["Ringmo village","Traditional settlement near the lake"],["Shey Phoksundo National Park","Protected area; follow permits and conservation rules"],["Phoksundo waterfall","Scenic waterfall near the lake outlet"]]},
 "Dolpo":{region:"Karnali Province",image:"/images/rara-lake.jpg",intro:"A remote trans-Himalayan region of high passes, monasteries and traditional settlements; permits and specialist logistics may apply.",spots:[["Shey Gompa region","Remote monastery and high-altitude route"],["Phoksundo landscapes","Protected lake and mountain scenery"],["Traditional Dolpo settlements","Respect local customs and arrange experienced guides"],["Upper Dolpo routes","Restricted-area permits and specialist logistics may apply"]]},
 "Simikot":{region:"Karnali Province",image:"/images/rara-lake.jpg",intro:"A remote mountain gateway for journeys into Humla and the culturally distinctive Limi Valley.",spots:[["Humla district centre","Remote mountain town and air access"],["Limi Valley gateway","Specialist trekking logistics and permits may apply"],["Simikot airstrip","Weather-dependent flight access"],["Local heritage walks","Arrange with knowledgeable local guides"]]},
 "Khaptad National Park":{region:"Sudurpashchim Province",image:"/images/khaptad.jpg",intro:"A highland plateau of meadows, forests and pilgrimage sites with seasonal trekking conditions.",spots:[["Khaptad plateau","Open meadows and highland scenery"],["Khaptad Baba Ashram","Pilgrimage and spiritual heritage"],["Sahasralinga","Hilltop religious site and viewpoint"],["Forest and meadow trails","Use designated routes and local guidance"]]},
 "Dadeldhura":{region:"Sudurpashchim Province",image:"/images/khaptad.jpg",intro:"A far-western hill town with historic sites, ridge views and access to the Mahabharat range.",spots:[["Amargadhi Fort","Historic fort and local heritage"],["Ugratara Temple","Important regional religious site"],["Hilltop viewpoints","Far-western ridge scenery"],["Local bazaar","Regional food and daily life"]]},
 "Tikapur":{region:"Sudurpashchim Province",image:"",intro:"A western Terai town near the Karnali river landscape and community-managed natural areas.",spots:[["Tikapur Park","Large riverside park and recreation area"],["Karnali river region","River landscape; follow local safety guidance"],["Tharu community culture","Community-led cultural experiences"],["Local markets","Regional food and produce"]]},
 "Shuklaphanta":{region:"Sudurpashchim Province",image:"/images/khaptad.jpg",intro:"A protected grassland landscape known for wildlife and open-country scenery; visit with authorised local guides.",spots:[["Shuklaphanta National Park","Protected grassland and wildlife reserve"],["Shuklaphanta grassland","Wide open habitat and seasonal wildlife"],["Mahakali river region","Riverine landscape; local access guidance advised"],["Authorised nature guides","Book only permitted activities and follow park rules"]]},
 "Api Nampa":{region:"Sudurpashchim Province",image:"/images/api-himal.jpg",intro:"A remote protected Himalayan landscape in far-western Nepal where access, weather and guide arrangements need advance checks.",spots:[["Api Himal","Remote Himalayan peak and protected landscape"],["Nampa Himal","High mountain scenery"],["Protected mountain landscapes","Conservation rules and local permissions apply"],["Darchula gateway","Arrange experienced guides and check road/seasonal access"]]},
 "Doti":{region:"Sudurpashchim Province",image:"/images/khaptad.jpg",intro:"A historic far-western hill district with traditional settlements, river valleys and regional heritage.",spots:[["Doti heritage sites","Historic regional architecture and cultural context"],["Seti river valley","River and hill landscapes"],["Far-western hill culture","Local traditions and community experiences"],["Silgadhi area","District-town heritage and local market"]]}
};
Object.entries(expandedNepalProfiles).forEach(([name,p])=>{
 const h=p.spots.map(x=>x[0]);
 plans[name]={image:p.image,region:p.region,intro:p.intro,
  balanced:[["Arrive and orient", "Arrive in "+name+", settle in and confirm local transport, site access and weather with your host.","Arrival day"],["Explore the destination", "Visit "+h[0]+" and "+h[1]+". Check opening times, local access and visitor guidance before setting out.","Main discovery"],["Local culture and onward travel","Explore "+h[2]+" or a locally recommended experience, then keep a comfortable buffer for onward travel.","Flexible finish"]],
  nature:[["Gentle arrival","Settle in and enjoy the surrounding landscape with a short walk suited to current conditions.","Easy start"],["Nature and scenery","Explore "+h[1]+" and nearby outdoor areas with local guidance; check weather, trails and road conditions.","Outdoor day"],["Slow scenic morning","Choose "+h[2]+" or a quiet viewpoint before departure.","Nature finish"]],
  culture:[["Local orientation","Get to know "+name+" through its neighbourhoods, food and everyday life.","Local introduction"],["Heritage and community","Explore "+h[0]+" and "+h[1]+" respectfully, following local customs and site rules.","Culture day"],["Local stories and food","Spend time with local businesses and community experiences before travelling onward.","Heritage finish"]],
  relaxed:[["Arrive and unwind","Check in, rest and enjoy an unhurried first look at "+name+".","Low effort"],["A slow day in "+name,"Choose one favourite stop such as "+h[0]+" and leave plenty of time for rest.","Slow pace"],["Flexible departure","Enjoy a relaxed breakfast and allow extra time for road, weather or flight conditions.","Easy finish"]]};
 nearbyAttractions[name]=p.spots;
});

function renderPlan(shouldScroll){
  const origin=document.getElementById("origin").value;
  const dest=destination.value;
  const days=Math.max(2,Math.min(7,Number(document.getElementById("days").value)||3));
  const style=document.getElementById("style").value;
  const genericDays=[['Arrive and get oriented','Arrive in '+dest+' and check local transport, accommodation and visitor information with your host.','Arrival and local orientation'],['Explore local highlights','Choose a locally recommended cultural, nature or heritage stop and confirm access before setting out.','Local discovery'],['Flexible departure day','Leave time for a relaxed breakfast, a final local stop and your onward journey.','Flexible finish']];
  const data=plans[dest]||{image:'',region:'Nepal',intro:'A flexible starting point for discovering '+dest+' and its surrounding communities. Confirm local access, seasonal conditions and travel arrangements before departure.',balanced:genericDays,nature:genericDays,culture:genericDays,relaxed:genericDays};
  const items=data[style]||data.balanced;
  const selected=[];
  const extraDays=extensions[dest]||genericExtensions[dest]||[];
  for(let i=0;i<days;i++) selected.push(i<items.length?items[i]:(extraDays.length?extraDays[(i-items.length)%extraDays.length]:items[i%items.length]));
  const label=style==="nature"?"Nature & outdoors":style==="culture"?"Culture & heritage":style==="relaxed"?"Slow & relaxed":"A little of everything";
  const photo=data.image ? "background-image:linear-gradient(90deg,#102a4310,#102a4366),url('"+data.image+"')" : "background-image:linear-gradient(135deg,#174b63,#18a999)";
  const daysHtml=selected.map((item,i)=>'<article class="day" style="animation-delay:'+(i*.06)+'s"><div class="day-number">D'+(i+1)+'</div><div><h3>'+esc(item[0])+'</h3><p>'+esc(item[1])+'</p><small>'+esc(item[2])+'</small></div></article>').join("");
  const nearby=nearbyAttractions[dest]||[];
  const nearbyHtml=nearby.map((p,i)=>'<article class="nearby-item"><span class="day-number" style="width:30px;height:30px;font-size:11px">'+(i+1)+'</span><div style="flex:1"><b>'+esc(p[0])+'</b><small>'+esc(p[1])+'</small></div><button type="button" class="wish-btn" data-place="'+esc(p[0])+'">＋ Wishlist</button></article>').join("");
  const busOrigin=origin==="Chitwan"?"Sauraha":origin;
  const busDest=dest==="Chitwan"?"Sauraha":dest==="Kathmandu"?"Kathmandu":dest;
  const supportedBusDest=["Sauraha","Pokhara","Kathmandu","Butwal","Biratnagar","Dharan"];
  const hasDirectRoute=busOrigin==="Kathmandu"&&supportedBusDest.includes(busDest)&&busDest!=="Kathmandu";
  const busUrl=hasDirectRoute?"/?from="+encodeURIComponent(busOrigin)+"&to="+encodeURIComponent(busDest):"/";
  const busLabel=hasDirectRoute?"Check Kathmandu bus search →":"Browse bus search (availability varies) →";
  const serviceUrl="/explore.html?city="+encodeURIComponent(dest==="Chitwan"?"Sauraha":dest);
  document.getElementById("tripResult").innerHTML='<div class="sectionhead"><div><h2>Your suggested itinerary</h2><p>Use this as a flexible starting point and adapt it to your dates.</p></div><span class="step">'+days+' DAYS · '+esc(label.toUpperCase())+'</span></div><div class="trip-summary"><div class="summary-photo" role="img" aria-label="'+esc(dest)+' landscape" style="'+photo+'"></div><div class="summary-copy"><div class="eyebrow">'+esc(data.region)+' · NEPAL</div><h3>'+esc(dest==="Kathmandu"?"Kathmandu Valley":dest)+'</h3><p>'+esc(data.intro)+'</p><div class="summary-meta"><span class="meta-pill">Starting from '+esc(origin)+'</span><span class="meta-pill">'+days+' day outline</span><span class="meta-pill">'+esc(label)+'</span></div></div></div><div class="days">'+daysHtml+'</div><div class="actions"><a class="action primary" href="'+busUrl+'">'+busLabel+'</a><a class="action secondary" href="'+serviceUrl+'">Browse local travel services →</a></div>';
  const resultRoot=document.getElementById("tripResult");
  resultRoot.querySelector(".actions").insertAdjacentHTML("beforeend",`<button type="button" class="action secondary" id="saveTripBtn">Save this trip</button><button type="button" class="action secondary" id="shareTripBtn" disabled>Share trip link</button><button type="button" class="action secondary" id="printTripBtn">Export / Print PDF</button><a class="action secondary" href="/saved-trips.html">My saved trips</a>`);
  resultRoot.querySelector(".days").insertAdjacentHTML("afterend",'<div class="connection-grid"><section class="connection-panel"><div class="connection-kicker">Explore around your destination</div><h3>Famous places nearby</h3><p>Suggested attractions to help shape each day. Check distances and opening hours locally.</p><div class="nearby-grid">'+(nearbyHtml||'<div class="inventory-empty">Ask a local host for nearby highlights.</div>')+'</div></section><section class="connection-panel"><div class="connection-kicker">Stay & transport</div><h3>Hotels and stays</h3><p>Published partner stays with upcoming availability, when listed.</p><div class="inventory-list" id="planStays"><div class="inventory-empty">Checking partner stays…</div></div><div style="margin-top:12px"><h3>Bus options</h3><p>Upcoming schedules for your selected starting city and destination.</p><div class="inventory-list" id="planBuses"><div class="inventory-empty">Checking bus schedules…</div></div></div></section></div>');
  const budgetMarkup='<section class="budget-panel" id="tripBudget"><div class="budget-head"><div><h3>Estimate your trip budget</h3><p>Adjust these planning assumptions to match your group and comfort level.</p></div><span class="budget-tag">LIVE ESTIMATE · NPR</span></div><div class="budget-fields"><div class="budget-field"><label for="budgetPeople">Travellers</label><input id="budgetPeople" type="number" min="1" max="30" step="1" value="2"></div><div class="budget-field"><label for="budgetNights">Hotel nights</label><input id="budgetNights" type="number" min="1" max="30" step="1" value="'+Math.max(1,days-1)+'"></div><div class="budget-field"><label for="budgetBus">Return bus / person</label><input id="budgetBus" type="number" min="0" max="100000" step="100" value="3000"></div><div class="budget-field"><label for="budgetHotel">Hotel / room / night</label><input id="budgetHotel" type="number" min="0" max="100000" step="100" value="3000"></div><div class="budget-field"><label for="budgetFood">Meals / person / day</label><input id="budgetFood" type="number" min="0" max="50000" step="50" value="1200"></div><div class="budget-field"><label for="budgetLocal">Local transport / person / day</label><input id="budgetLocal" type="number" min="0" max="50000" step="50" value="700"></div><div class="budget-field"><label for="budgetActivities">Activities / person</label><input id="budgetActivities" type="number" min="0" max="100000" step="100" value="1000"></div></div><div class="budget-total"><div><small>Estimated group total</small><strong id="budgetGrand">NPR 0</strong></div><div><small>Estimated per person</small><strong id="budgetPerPerson">NPR 0</strong></div><div class="grand"><small>Hotel rooms needed</small><strong id="budgetRooms">1 room</strong></div></div><p class="budget-note">Estimate only: bus fares, hotel rates, room occupancy, meals, local transfers, entry fees and activity costs are editable assumptions, not supplier quotes or confirmed availability. Hotel rooms are estimated at two travellers per room. Add contingency for permits, flights, guides and seasonal surcharges.</p><div class="budget-actions"><button type="button" id="budgetReset">Reset estimate</button><button type="button" id="budgetCopy">Copy budget summary</button></div></section>';
  resultRoot.insertAdjacentHTML("beforeend",budgetMarkup);
  resultRoot.insertAdjacentHTML("beforeend",`<section class="budget-panel" id="actualSpendPanel"><div class="budget-head"><div><h3>Track actual spending</h3><p>Record what you really spend and compare it with your estimate.</p></div><span class="budget-tag">SPENDING TRACKER</span></div><div class="budget-fields"><div class="budget-field"><label for="actualBus">Actual bus (NPR)</label><input id="actualBus" type="number" min="0" value="0"></div><div class="budget-field"><label for="actualHotel">Actual hotel (NPR)</label><input id="actualHotel" type="number" min="0" value="0"></div><div class="budget-field"><label for="actualFood">Actual meals (NPR)</label><input id="actualFood" type="number" min="0" value="0"></div><div class="budget-field"><label for="actualLocal">Actual local transport (NPR)</label><input id="actualLocal" type="number" min="0" value="0"></div><div class="budget-field"><label for="actualActivities">Actual activities (NPR)</label><input id="actualActivities" type="number" min="0" value="0"></div></div><div class="budget-total"><div><small>Actual spend</small><strong id="actualGrand">NPR 0</strong></div><div><small>Estimated budget</small><strong id="actualEstimate">NPR 0</strong></div><div class="grand"><small>Over / under budget</small><strong id="actualVariance">NPR 0</strong></div></div></section>`);
  setupTripBudget(days);
  setupTripActions(origin,dest,days,style);
  setupActualSpend();
  loadTripConnections(busOrigin,busDest,dest);
  if(shouldScroll) document.getElementById("tripResult").scrollIntoView({behavior:"smooth",block:"start"});
}
function setupTripBudget(tripDays){
  const ids=["budgetPeople","budgetNights","budgetBus","budgetHotel","budgetFood","budgetLocal","budgetActivities"];
  const defaults={budgetPeople:2,budgetNights:Math.max(1,tripDays-1),budgetBus:3000,budgetHotel:3000,budgetFood:1200,budgetLocal:700,budgetActivities:1000};
  const number=id=>Math.max(0,Number(document.getElementById(id)?.value)||0);
  const money=value=>"NPR "+Math.round(value).toLocaleString("en-IN");
  const calculate=()=>{
    const people=Math.max(1,Math.min(30,number("budgetPeople")));
    const nights=Math.max(1,Math.min(30,number("budgetNights")));
    const days=nights+1;
    const rooms=Math.ceil(people/2);
    const bus=number("budgetBus")*people;
    const hotel=number("budgetHotel")*rooms*nights;
    const food=number("budgetFood")*people*days;
    const local=number("budgetLocal")*people*days;
    const activities=number("budgetActivities")*people;
    const total=bus+hotel+food+local+activities;
    document.getElementById("budgetGrand").textContent=money(total);
    document.getElementById("budgetPerPerson").textContent=money(total/people);
    document.getElementById("budgetRooms").textContent=rooms+" "+(rooms===1?"room":"rooms");
    const summary={destination:document.getElementById("destination").value,travellers:people,nights,rooms,returnBus:bus,hotel,meals:food,localTransport:local,activities,total,perPerson:Math.round(total/people)};
    document.getElementById("budgetCopy").dataset.summary=JSON.stringify(summary);
  };
  ids.forEach(id=>document.getElementById(id).addEventListener("input",calculate));
  document.getElementById("budgetReset").addEventListener("click",()=>{ids.forEach(id=>document.getElementById(id).value=defaults[id]);calculate();});
  document.getElementById("budgetCopy").addEventListener("click",async event=>{
    const s=JSON.parse(event.currentTarget.dataset.summary||"{}");
    const message="YATRIO trip budget estimate — "+s.destination+"\nTravellers: "+s.travellers+"\nHotel nights: "+s.nights+" · Rooms: "+s.rooms+"\nReturn bus: "+money(s.returnBus)+"\nHotel: "+money(s.hotel)+"\nMeals: "+money(s.meals)+"\nLocal transport: "+money(s.localTransport)+"\nActivities: "+money(s.activities)+"\nEstimated group total: "+money(s.total)+"\nEstimated per person: "+money(s.perPerson)+"\nPlanning estimate only; not supplier quotes.";
    try{await navigator.clipboard.writeText(message);event.currentTarget.textContent="Copied!";}catch(error){event.currentTarget.textContent="Copy unavailable";} 
  });
  calculate();
}
function setupActualSpend(){
 const ids=["actualBus","actualHotel","actualFood","actualLocal","actualActivities"];
 const money=n=>"NPR "+Math.round(n).toLocaleString("en-IN");
 const update=()=>{const actual=ids.reduce((s,id)=>s+Math.max(0,Number(document.getElementById(id).value)||0),0);const estimate=Number(JSON.parse(document.getElementById("budgetCopy").dataset.summary||"{}").total||0);document.getElementById("actualGrand").textContent=money(actual);document.getElementById("actualEstimate").textContent=money(estimate);document.getElementById("actualVariance").textContent=(actual>estimate?"+":"")+money(actual-estimate);};
 ids.forEach(id=>document.getElementById(id).addEventListener("input",update));["budgetPeople","budgetNights","budgetBus","budgetHotel","budgetFood","budgetLocal","budgetActivities"].forEach(id=>document.getElementById(id).addEventListener("input",update));document.getElementById("budgetCopy").addEventListener("click",update);update();
}
function setupTripActions(origin,dest,days,style){
 const root=document.getElementById("tripResult");
 root.onclick=e=>{const btn=e.target.closest(".wish-btn");if(!btn)return;btn.classList.toggle("active");btn.textContent=btn.classList.contains("active")?"✓ Added":"＋ Wishlist";};
 document.getElementById("printTripBtn").addEventListener("click",()=>window.print());
 const saveBtn=document.getElementById("saveTripBtn"),shareBtn=document.getElementById("shareTripBtn");
 saveBtn.addEventListener("click",async()=>{
  saveBtn.disabled=true;saveBtn.textContent="Saving…";
  try{
   const budget=JSON.parse(document.getElementById("budgetCopy").dataset.summary||"{}");
   const actual={bus:Number(document.getElementById("actualBus").value)||0,hotel:Number(document.getElementById("actualHotel").value)||0,meals:Number(document.getElementById("actualFood").value)||0,localTransport:Number(document.getElementById("actualLocal").value)||0,activities:Number(document.getElementById("actualActivities").value)||0};
   const itinerary=[...root.querySelectorAll(".day")].map(x=>({title:x.querySelector("h3")?.textContent||"",description:x.querySelector("p")?.textContent||"",note:x.querySelector("small")?.textContent||""}));
   const wishlist=[...root.querySelectorAll(".wish-btn.active")].map(x=>x.dataset.place);
   const title=prompt("Name this trip",dest+" getaway");
   if(!title){saveBtn.disabled=false;saveBtn.textContent="Save this trip";return;}
   const payload={title,origin,destination:dest,trip_days:days,travel_style:style,itinerary,budget,wishlist,actual_spend:actual};
   if(window.yatrioSavedTripId)payload.id=window.yatrioSavedTripId;
   const r=await fetch("/api/saved-trips",{method:window.yatrioSavedTripId?"PUT":"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
   const d=await r.json();if(r.status===401){location.href="/login.html?next="+encodeURIComponent(location.pathname+location.search);return;}if(!r.ok)throw new Error(d.error||"Could not save trip.");
   window.yatrioSavedTripId=d.trip.id;saveBtn.textContent="Saved ✓";shareBtn.disabled=false;
  }catch(e){alert(e.message);saveBtn.textContent="Save this trip";}finally{saveBtn.disabled=false;}
 });
 shareBtn.addEventListener("click",async()=>{
  if(!window.yatrioSavedTripId){alert("Save this trip first.");return;}
  const r=await fetch("/api/saved-trips-share",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:window.yatrioSavedTripId})});
  const d=await r.json();if(!r.ok){alert(d.error||"Could not create share link.");return;}
  try{await navigator.clipboard.writeText(d.url);shareBtn.textContent="Link copied ✓";}catch{prompt("Copy your share link",d.url);}
 });
}
async function loadSavedTrip(){
 const id=new URLSearchParams(location.search).get("trip");if(!id)return;
 try{
  const r=await fetch("/api/saved-trips?id="+encodeURIComponent(id));const d=await r.json();if(r.status===401){location.href="/login.html?next="+encodeURIComponent(location.pathname+location.search);return;}if(!r.ok)throw new Error(d.error||"Could not load saved trip.");
  const t=d.trip;window.yatrioSavedTripId=t.id;window.yatrioLoadedWishlist=t.wishlist||[];
  document.getElementById("origin").value=t.origin;document.getElementById("destination").value=t.destination;document.getElementById("days").value=String(Math.min(7,t.trip_days));document.getElementById("style").value=t.travel_style;
  renderPlan(false);
  const b=t.budget||{};const values={budgetPeople:b.travellers,budgetNights:b.nights,budgetBus:b.travellers?b.returnBus/b.travellers:undefined,budgetHotel:b.rooms&&b.nights?b.hotel/(b.rooms*b.nights):undefined,budgetFood:b.travellers&&b.nights!==undefined?b.meals/(b.travellers*(b.nights+1)):undefined,budgetLocal:b.travellers&&b.nights!==undefined?b.localTransport/(b.travellers*(b.nights+1)):undefined,budgetActivities:b.travellers?b.activities/b.travellers:undefined};
  Object.entries(values).forEach(([k,v])=>{if(v!==undefined&&Number.isFinite(Number(v)))document.getElementById(k).value=String(v);});
  document.getElementById("budgetPeople").dispatchEvent(new Event("input"));
  const actual=t.actual_spend||{};Object.entries({actualBus:actual.bus,actualHotel:actual.hotel,actualFood:actual.meals,actualLocal:actual.localTransport,actualActivities:actual.activities}).forEach(([k,v])=>{if(v!==undefined)document.getElementById(k).value=v;});
  document.querySelectorAll(".wish-btn").forEach(btn=>{if((t.wishlist||[]).includes(btn.dataset.place)){btn.classList.add("active");btn.textContent="✓ Added";}});document.getElementById("actualBus").dispatchEvent(new Event("input"));
  document.getElementById("saveTripBtn").textContent="Update saved trip";document.getElementById("shareTripBtn").disabled=false;
 }catch(e){console.warn("Saved trip could not be loaded",e);alert(e.message);}
}

function restoreLoadedWishlist(container){if(!window.yatrioLoadedWishlist)return;container.querySelectorAll(".wish-btn").forEach(btn=>{if(window.yatrioLoadedWishlist.includes(btn.dataset.place)){btn.classList.add("active");btn.textContent="✓ Added";}});}
async function loadTripConnections(origin,destinationName,displayDestination){
  const stayRoot=document.getElementById("planStays"),busRoot=document.getElementById("planBuses");
  const city=displayDestination==="Chitwan"?"Sauraha":displayDestination==="Lalitpur (Patan)"?"Lalitpur":displayDestination==="Everest Region"?"Lukla":displayDestination;
  const stayUrl="/explore.html?category=stays&city="+encodeURIComponent(city);
  try{
    const response=await fetch("/api/marketplace-listings?category=stays&city="+encodeURIComponent(city));
    const data=await response.json();
    if(!response.ok)throw new Error(data.error||"Stay search unavailable");
    stayRoot.innerHTML=data.listings.length?data.listings.slice(0,3).map(x=>'<article class="inventory-item">'+(x.images&&x.images[0]?'<img src="'+esc(x.images[0].url)+'" alt="'+esc(x.images[0].alt_text||x.title)+'">':'<div class="day-number" style="width:54px;height:54px">⌂</div>')+'<div class="item-copy"><b>'+esc(x.title)+'</b><small>'+esc(x.business_name)+' · '+esc(x.city)+' · '+Number(x.available_quantity||0)+' available</small><div class="price">NPR '+Number(x.price_from).toLocaleString("en-IN")+' / '+esc(x.price_unit.replace("per_",""))+'</div></div><button type="button" class="wish-btn" data-place="Stay: '+esc(x.title)+'">＋ Wishlist</button></article>').join(""):'<div class="inventory-empty">No published hotel or stay listings with upcoming availability in '+esc(city)+' yet. You can still browse the stay category as local partners join. <a href="'+stayUrl+'">Browse stays →</a></div>';
  restoreLoadedWishlist(stayRoot);
  }catch(error){stayRoot.innerHTML='<div class="inventory-empty">Could not load stays right now. <a href="'+stayUrl+'">Open stay search</a>.</div>';}
  try{
    const response=await fetch("/api/search?from="+encodeURIComponent(origin)+"&to="+encodeURIComponent(destinationName));
    const data=await response.json();
    if(!response.ok)throw new Error(data.error||"Bus search unavailable");
    busRoot.innerHTML=data.results.length?data.results.slice(0,3).map(x=>`<article class="inventory-item"><div class="day-number" style="width:54px;height:54px">BUS</div><div class="item-copy"><b>${esc(x.operator_name)} · ${esc(x.bus_name)}</b><small>${esc(x.origin_terminal)} → ${esc(x.destination_terminal)} · ${new Date(x.departure_at).toLocaleString("en-GB",{dateStyle:"medium",timeStyle:"short",timeZone:"Asia/Kathmandu"})}</small><div class="price">NPR ${Number(x.fare).toLocaleString("en-IN")} · ${Number(x.available_seats)} seats shown</div></div><button type="button" class="wish-btn" data-place="Bus: ${esc(x.operator_name)} · ${esc(x.bus_name)}">＋ Wishlist</button></article>`).join(""):'<div class="inventory-empty">No upcoming published bus schedule was found for '+esc(origin)+' → '+esc(destinationName)+'. Try another starting city or <a href="/?from='+encodeURIComponent(origin)+'&to='+encodeURIComponent(destinationName)+'">open bus search →</a>.</div>';
  restoreLoadedWishlist(busRoot);
  }catch(error){busRoot.innerHTML='<div class="inventory-empty">Could not load bus schedules right now. <a href="/?from='+encodeURIComponent(origin)+'&to='+encodeURIComponent(destinationName)+'">Open bus search</a>.</div>';}
}
form.addEventListener("submit",e=>{e.preventDefault();renderPlan(true)});
destination.addEventListener("change",()=>{if(document.getElementById("tripResult").querySelector(".days"))renderPlan(false)});
renderPlan();
loadSavedTrip();
;(()=> {
 const fields=[document.getElementById("origin"),document.getElementById("destination")].filter(Boolean);
 if(!fields.length)return;
 const aliases={"chitwan":{value:"Chitwan",label:"Chitwan · Sauraha gateway"},"lalitpur":{value:"Lalitpur (Patan)",label:"Lalitpur (Patan)"}};
 const escapeText=s=>String(s??"");
 function attach(items){
  const valueOf=d=>aliases[d.slug]?.value||d.name;
  const labelOf=d=>aliases[d.slug]?.label||d.name;
  const popular=["Kathmandu","Pokhara","Chitwan","Biratnagar","Dharan","Butwal","Janakpur","Nepalgunj"];
  fields.forEach(input=>{
   if(input.dataset.autocompleteReady==="true")return;
   input.dataset.autocompleteReady="true";
   const host=input.closest(".field")||input.parentElement;
   host.classList.add("location-autocomplete-host");
   const panel=document.createElement("div");panel.className="location-suggestions";panel.id="planner-suggestions-"+input.id;panel.setAttribute("role","listbox");panel.hidden=true;host.appendChild(panel);
   input.setAttribute("role","combobox");input.setAttribute("aria-autocomplete","list");input.setAttribute("aria-expanded","false");input.setAttribute("aria-controls",panel.id);
   let matches=[],active=-1;
   const close=()=>{panel.hidden=true;input.setAttribute("aria-expanded","false");input.removeAttribute("aria-activedescendant");active=-1;};
   const choose=d=>{input.value=valueOf(d);input.dispatchEvent(new Event("input",{bubbles:true}));input.dispatchEvent(new Event("change",{bubbles:true}));close();};
   const paint=()=>{
    const q=input.value.trim().toLowerCase();
    matches=items.filter(d=>!q||[d.name,d.province,d.tagline,...(d.highlights||[]),labelOf(d)].join(" ").toLowerCase().includes(q));
    matches.sort((a,b)=>{if(!q){const ai=popular.indexOf(valueOf(a)),bi=popular.indexOf(valueOf(b));return (ai<0?99:ai)-(bi<0?99:bi)||a.name.localeCompare(b.name);}const av=valueOf(a).toLowerCase(),bv=valueOf(b).toLowerCase();return (av.startsWith(q)?0:av.includes(q)?1:2)-(bv.startsWith(q)?0:bv.includes(q)?1:2)||a.name.localeCompare(b.name);});
    matches=matches.slice(0,7);active=-1;panel.replaceChildren();
    if(!matches.length){const empty=document.createElement("div");empty.className="location-suggestion-empty";empty.textContent="No matching suggestion. You can continue with your typed location.";panel.appendChild(empty);}
    else matches.forEach((d,i)=>{const button=document.createElement("button");button.type="button";button.className="location-suggestion";button.setAttribute("role","option");button.setAttribute("aria-selected","false");button.id=panel.id+"-"+i;const name=document.createElement("strong"),meta=document.createElement("small");name.textContent=labelOf(d);meta.textContent=d.province+" Province · Nepal";button.append(name,meta);button.addEventListener("pointerdown",e=>{e.preventDefault();choose(d);});panel.appendChild(button);});
    panel.hidden=false;input.setAttribute("aria-expanded","true");
   };
   input.addEventListener("focus",paint);input.addEventListener("input",paint);
   input.addEventListener("keydown",e=>{
    if(panel.hidden&&(e.key==="ArrowDown"||e.key==="ArrowUp")){paint();e.preventDefault();return;}
    if(e.key==="Escape"){close();return;}
    if(e.key==="ArrowDown"&&matches.length){e.preventDefault();active=(active+1)%matches.length;}
    else if(e.key==="ArrowUp"&&matches.length){e.preventDefault();active=(active-1+matches.length)%matches.length;}
    else if(e.key==="Enter"&&!panel.hidden&&active>=0&&matches[active]){e.preventDefault();choose(matches[active]);return;}
    else return;
    [...panel.children].forEach((node,i)=>{node.setAttribute("aria-selected",String(i===active));if(i===active){input.setAttribute("aria-activedescendant",node.id);node.scrollIntoView({block:"nearest"});}});
   });
   input.addEventListener("blur",()=>setTimeout(close,120));
  });
 }
 fetch("/api/marketplace").then(r=>{if(!r.ok)throw new Error("Destination catalogue unavailable");return r.json();}).then(data=>attach(data.destinations||[])).catch(()=>{fields.forEach(input=>input.setAttribute("aria-label",input.getAttribute("aria-label")+" · manual entry available"));});
})();