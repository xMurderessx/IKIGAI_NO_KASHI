import {initTheme} from '../../services/theme.js';
import {trapDialogFocus} from '../../components/dialog.js';
import {initEntranceVideo} from '../../services/entrance-video.js';
import {readContext} from '../../utils/catalog-context.js';
initTheme();
initEntranceVideo();
const last=readContext('ikigai-last-catalog')?.url;
if(last&&/\/(lectura|postres|gorros)\.html(?:\?|$)/.test(last)){
 document.querySelector('[data-entrance-cart]').href=last+'#carrito';
 document.querySelector('[data-entrance-account]').href=last+'#perfil';
}
const dialog=document.querySelector('#entrance-dialog'),toggle=document.querySelector('#entrance-menu');
function close(){dialog.close();toggle.setAttribute('aria-expanded','false');toggle.focus({preventScroll:true})}
toggle.addEventListener('click',()=>{dialog.showModal();toggle.setAttribute('aria-expanded','true');document.querySelector('#entrance-close').focus()});
document.querySelector('#entrance-close').addEventListener('click',close);
dialog.addEventListener('cancel',event=>{event.preventDefault();close()});
dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)close()});
trapDialogFocus(dialog);
