// Decoraciones SVG originales: no son fotografías ni personajes de terceros.
import {escapeText as e,profileThemes,avatarFrames} from '../utils/account.js';
export const themes={sakura:['Sakura','#f6b7c8','#633e33'],manga:['Manga clásico','#e8e2d4','#161216'],tokio:['Tokio nocturno','#190d18','#cc0000'],kawaii:['Kawaii','#ffe0bb','#ff4998'],gotico:['Gótico japonés','#150d12','#780606'],minimalista:['Minimalista','#fef0d5','#292229']};
const svg=(body,w=800,h=250)=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`);
export function bannerArt(theme='manga'){
 const [,bg,ink]=themes[theme]||themes.manga;
 const petals=Array.from({length:16},(_,i)=>`<ellipse cx="${35+i*49}" cy="${25+(i%4)*60}" rx="18" ry="7" transform="rotate(${i*23} ${35+i*49} ${25+(i%4)*60})" fill="${ink}" opacity=".3"/>`).join('');
 return svg(`<rect width="800" height="250" fill="${bg}"/><path d="M0 210 Q170 65 310 195T800 150" fill="none" stroke="${ink}" stroke-width="18" opacity=".22"/>${theme==='manga'?'<path d="M30 20h250v155H30zm285 0h185v210H315zm220 40h235v140H535" fill="none" stroke="#161216" stroke-width="5"/>':petals}<path d="M570 75h145m-125 20h105m-88 0v110m70-110v110" fill="none" stroke="${ink}" stroke-width="9" opacity=".65"/>`);
}
export function avatarArt(preset='ink'){
 const shapes={ink:'<path d="M35 95 Q65 15 110 70T160 110M45 145q90-100 115 0" fill="none" stroke="#780606" stroke-width="18" stroke-linecap="round"/>',cat:'<path d="m48 78 2-45 38 23q20-10 36 0l30-23 4 45q30 92-57 90-83 0-53-90" fill="#231c20"/><path d="m72 101 15 1m30 0 15-1m-35 25h11" stroke="#fef0d5" stroke-width="6" stroke-linecap="round"/>',mochi:'<path d="M30 135Q25 48 100 45t70 90Z" fill="#ffb4c9"/><circle cx="76" cy="102" r="5"/><circle cx="124" cy="102" r="5"/><path d="M90 119q10 12 20 0" fill="none" stroke="#633e33" stroke-width="4"/>',torii:'<path d="M28 50q72 20 144 0M43 80h114M62 65v105m76-105v105" stroke="#780606" stroke-width="13" fill="none"/>'};
 return svg(`<rect width="200" height="200" rx="100" fill="#fef0d5"/>${shapes[preset]||shapes.ink}`,200,200);
}
export function profileCard(data={},signed={}){
 const theme=profileThemes.includes(data.profile_theme)?data.profile_theme:'manga',frame=avatarFrames.includes(data.avatar_frame)?data.avatar_frame:'none',accent=/^#[0-9a-f]{6}$/i.test(data.accent_color||'')?data.accent_color:'#780606';
 const avatar=signed.avatar_url||avatarArt(data.avatar_url?.split(':')[1]),banner=signed.banner_url||bannerArt(data.banner_url?.startsWith('preset:')?data.banner_url.split(':')[1]:theme);
 return `<div class="personal-profile" style="--profile-accent:${accent}" data-frame="${frame}" data-profile-theme="${theme}"><img class="profile-banner" src="${e(banner)}" width="800" height="250" alt="Portada personal"><img class="profile-avatar" src="${e(avatar)}" width="120" height="120" alt="Avatar de ${e(data.display_name||'usuario')}"><div class="profile-copy"><h3>${e(data.display_name||'Tu nombre')}</h3><p>@${e(data.username||'tu_usuario')}</p><p class="profile-bio">${e(data.bio||'Tu rincón personal de manga y cultura japonesa.')}</p><div class="genre-chips">${(data.favorite_genres||[]).map(g=>'<span>'+e(g)+'</span>').join('')}</div></div></div>`;
}
