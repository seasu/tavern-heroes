// Venue gallery: original illustrative covers are not photos of real businesses.
// No third-party photographs are hotlinked or redistributed without permission.
import { VENUES } from './venues.js';
const palette = {
 bar:['#425773','#c17a46'], rooftop:['#23546b','#e2b977'],
 izakaya:['#60414f','#d88750'], speakeasy:['#34455a','#bfa274'],
 bistro:['#435d4f','#e0ae75']
};
const safeURI = x => 'data:image/svg+xml,' + encodeURIComponent(x).replace(/'/g,'%27');
const cache = new Map();
export function venueCover(v){
 if (!v) return '';
 if (cache.has(v.id)) return cache.get(v.id);
 const [accent,warm] = palette[v.type] || palette.bar, seed = Number(v.id)||1;
 const skyline = Array.from({length:11},(_,i)=>{
   const x= i*83, h=65 + ((seed*17+i*73)%140);
   return '<rect x="'+x+'" y="'+(340-h)+'" width="72" height="'+h+'" rx="3" fill="#24394b"/>'+
   Array.from({length:4},(_,j)=>'<rect x="'+(x+9+j*15)+'" y="'+(350-h)+'" width="5" height="10" fill="#7594a5" opacity=".48"/>').join('');
 }).join('');
 const lamps=Array.from({length:5},(_,i)=>{
   const x=212+i*120;
   return '<path d="M'+x+' 148v55" stroke="#394b5e" stroke-width="4"/><path d="M'+(x-19)+' 210q19-29 38 0v15h-38z" fill="'+warm+'"/><ellipse cx="'+x+'" cy="223" rx="30" ry="19" fill="'+warm+'" opacity=".12"/>';
 }).join('');
 const tile=Array.from({length:8},(_,i)=>'<path d="M'+(108+i*94)+' 408l-60 152h115z" fill="'+accent+'" opacity=".15"/>').join('');
 const glasses=Array.from({length:7},(_,i)=>{const x=315+i*48, y=281+(i%2)*10; return '<path d="M'+x+' '+y+'h18l-3 18h-12z M'+(x+9)+' '+(y+18)+'v12h-6m6 0h6" fill="none" stroke="#c5e4ed" stroke-width="2" opacity=".75"/>';}).join('');
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 600"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#101b34"/><stop offset="1" stop-color="'+accent+'"/></linearGradient><linearGradient id="wall" x2="0" y2="1"><stop stop-color="#203044"/><stop offset="1" stop-color="#0f1d2d"/></linearGradient><radialGradient id="light"><stop stop-color="'+warm+'" stop-opacity=".6"/><stop offset="1" stop-color="'+warm+'" stop-opacity="0"/></radialGradient></defs><rect width="960" height="600" fill="url(#sky)"/><circle cx="765" cy="90" r="38" fill="#e6d4ab" opacity=".75"/>'+skyline+'<path d="M0 340h960v260H0z" fill="#142638"/>'+tile+'<path d="M105 150h750v300H105z" fill="url(#wall)" stroke="'+accent+'" stroke-width="8"/><rect x="135" y="180" width="690" height="245" rx="6" fill="#101e31" stroke="#55677b" stroke-width="4"/><ellipse cx="480" cy="280" rx="350" ry="150" fill="url(#light)"/><path d="M200 245h560v10H200z M200 320h560v8H200z" fill="#627287"/>'+glasses+'<path d="M170 355h620v34H170z" fill="'+warm+'"/><path d="M188 389h584v36H188z" fill="'+accent+'"/><path d="M104 147h752l-24-37H128z" fill="'+warm+'"/><path d="M135 184v241m690-241v241" stroke="#52687b" stroke-width="6"/>'+lamps+Array.from({length:5},(_,i)=>{const x=236+i*122;return '<ellipse cx="'+x+'" cy="421" rx="38" ry="11" fill="#a87c52"/><path d="M'+x+' 430v49m-23 0h46" stroke="#597080" stroke-width="7" stroke-linecap="round"/>';}).join('')+'<path d="M105 450h750" stroke="#d1a878" stroke-width="4"/><rect x="22" y="22" width="916" height="556" rx="18" fill="none" stroke="#c9d9e2" opacity=".3" stroke-width="2"/><path d="M44 44h70m732 0h70M44 556h70m732 0h70" stroke="'+warm+'" stroke-width="4"/></svg>';
 const result=safeURI(svg);cache.set(v.id,result);return result;
}
export const venueMapsURL = v => 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent([v.name,v.address||[v.city,v.district].join(' ')].join(' '));
const strings={
 zh:{illustration:'遊戲插畫・非店家實景',venue:'店家資料：QQTaro',maps:'查看店家實際照片／地圖',coordinates:'座標：臺北市門牌資料'},
 en:{illustration:'Game illustration · not a venue photograph',venue:'Venue information: QQTaro',maps:'View venue photos / map',coordinates:'Coordinates: Taipei address dataset'},
 ja:{illustration:'ゲーム用イラスト・実店舗の写真ではありません',venue:'店舗情報：QQTaro',maps:'実店舗の写真・地図を見る',coordinates:'座標：台北市住所データ'}
};
export function venueGallery(v, lang='zh'){
 if (!v) return null;
 const copy=strings[lang]||strings.zh;
 return {src:'venue',name:v.name,url:v.source,images:[{file:venueCover(v),subject:copy.illustration}],copy,maps:venueMapsURL(v),geoSource:v.geoSource};
}
