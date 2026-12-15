export const escapeText=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const profileThemes=['sakura','manga','tokio','kawaii','gotico','minimalista'];
export const avatarFrames=['none','ink','sakura','torii'];
export function accountError(error){
 const code=error?.code||'',message=String(error?.message||'');
 if(code==='not_configured')return 'El servicio de cuentas aún no está conectado. Puedes seguir comprando como invitado.';
 if(code==='invalid_credentials'||/Invalid login credentials/i.test(message))return 'Correo o contraseña incorrectos.';
 if(code==='email_not_confirmed')return 'Confirma tu correo antes de iniciar sesión. Revisa también la carpeta de spam.';
 if(code==='email_address_not_authorized')return 'No se pudo enviar el correo. El servicio de correo de la tienda aún necesita configuración.';
 if(code==='user_already_exists')return 'No se pudo crear la cuenta. Prueba iniciar sesión o recuperar la contraseña.';
 if(code==='weak_password')return 'Elige una contraseña más segura, de al menos 8 caracteres.';
 if(code==='over_email_send_rate_limit'||code==='over_request_rate_limit'||error?.status===429)return 'Hay demasiados intentos. Espera unos minutos y vuelve a intentarlo.';
 if(code==='23505')return 'Ese nombre de usuario ya está ocupado. Elige otro.';
 if(code==='42501')return 'No tienes permiso para guardar esos datos. Vuelve a iniciar sesión.';
 if(/bucket not found/i.test(message))return 'El almacenamiento de perfiles aún requiere configuración. Tu selección se conserva.';
 if(['42P01','42703','PGRST205','PGRST204','PGRST202'].includes(code))return 'El servicio de perfiles todavía requiere configuración. Tu sesión se conserva; inténtalo de nuevo más tarde.';
 if(/fetch|network|offline|timeout/i.test(message))return 'No se pudo conectar. Revisa tu conexión e inténtalo de nuevo.';
 if(code==='session_not_found'||/session missing/i.test(message))return 'Inicia sesión para continuar.';
 if(/Abre la página con Vite/i.test(message))return 'Para iniciar sesión, abre la web con Vite o Live Server, o utiliza la página publicada.';
 return 'No se pudo completar la solicitud. Inténtalo de nuevo. Si continúa, contacta con la tienda.';
}
export function validateAccount(mode,data){
 const errors={};
 if(mode==='register'){
  if(!String(data.name||'').trim()||String(data.name).length>80)errors.name='Escribe tu nombre (máximo 80 caracteres).';
  if(!/^[a-z0-9_]{3,24}$/.test(data.username||''))errors.username='Usa de 3 a 24 letras minúsculas, números o guion bajo.';
  if(data.terms!=='on')errors.terms='Debes aceptar los términos y condiciones.';
 }
 if(!['password','settings'].includes(mode)&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(data.email||'').trim()))errors.email='Escribe un correo válido.';
 if(mode==='login'&&!data.password)errors.password='Escribe tu contraseña.';
 if(['register','password'].includes(mode)&&String(data.password||'').length<8)errors.password='La contraseña debe tener al menos 8 caracteres.';
 if(['register','password'].includes(mode)&&data.password!==data.confirm_password)errors.confirm_password='Las contraseñas no coinciden.';
 return errors;
}
export function cleanProfile(input){
 const username=String(input.username||'').trim().toLowerCase();
 if(!/^[a-z0-9_]{3,24}$/.test(username))throw new Error('El nombre de usuario debe tener de 3 a 24 letras, números o guion bajo.');
 const display_name=String(input.display_name||'').trim(),bio=String(input.bio||'').trim();
 if(!display_name||display_name.length>80)throw new Error('El nombre visible debe tener de 1 a 80 caracteres.');
 if(bio.length>280)throw new Error('La biografía permite hasta 280 caracteres.');
 if(!profileThemes.includes(input.profile_theme)||!avatarFrames.includes(input.avatar_frame))throw new Error('Selecciona una decoración disponible.');
 if(!/^#[0-9a-f]{6}$/i.test(input.accent_color))throw new Error('Selecciona un color válido.');
 const favorite_genres=[...new Set(input.favorite_genres||[])];
 if(favorite_genres.length>8||favorite_genres.some(g=>typeof g!=='string'||g.length>40))throw new Error('Selecciona hasta ocho géneros.');
 return {username,display_name,bio,favorite_genres,profile_theme:input.profile_theme,accent_color:input.accent_color,avatar_frame:input.avatar_frame};
}
