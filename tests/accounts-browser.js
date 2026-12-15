import {expect} from '@playwright/test';
import assert from 'node:assert/strict';
import {verifyAccountInterface} from './account-ui-mock.js';
export async function verifyAccounts(p,{base,width}){
 if(![390,1440].includes(width))return;
 await p.goto(base+'lectura.html');await p.locator('header button[aria-label=Perfil]').click();
 await expect(p.locator('#panel h2')).toHaveText('Iniciar sesión');
 await p.locator('.account-intro img').evaluate(image=>image.decode());assert.ok(await p.locator('.account-intro img').evaluate(image=>image.naturalWidth>0));
 await p.locator('[name=password]').fill('No es una cuenta real');await p.getByRole('button',{name:'Mostrar contraseña',exact:true}).click();await expect(p.locator('[name=password]')).toHaveAttribute('type','text');await p.getByRole('button',{name:'Ocultar contraseña',exact:true}).click();await expect(p.locator('[name=password]')).toHaveAttribute('type','password');
 await p.getByRole('button',{name:'¿No tienes cuenta? Regístrate',exact:true}).click();
 await p.locator('#account-form [type=submit]').click();await expect(p.locator('#error-terms')).not.toBeEmpty();
 for(const [key,value]of Object.entries({name:'Prueba de interfaz',username:'lector_test',email:'interfaz@example.invalid',password:'Password123',confirm_password:'NoCoincide'}))await p.locator(`[name=${key}]`).fill(value);
 await p.locator('[name=terms]').check();await p.locator('#account-form [type=submit]').click();await expect(p.locator('#error-confirm_password')).toContainText('no coinciden');
 await p.screenshot({path:`test-results/multipagina/registro-validacion-${width}.png`,fullPage:true,animations:'disabled'});
 await p.getByRole('button',{name:'¿Ya tienes cuenta? Inicia sesión',exact:true}).click();await p.getByRole('button',{name:'¿Olvidaste tu contraseña?',exact:true}).click();await p.locator('#account-form [type=submit]').click();await expect(p.locator('#error-email')).not.toBeEmpty();
 await p.keyboard.press('Escape');await expect(p.locator('dialog')).not.toBeVisible();
 for(const [file,query]of [['lectura','Miura'],['postres','cafe'],['gorros','rose']]){
  await p.goto(base+file+'.html');if(file==='postres')await p.locator('.pastry-search summary').click();
  await p.locator('#search').fill(query);await p.locator('.search-submit').click();await expect(p.locator('#catalog')).not.toContainText('Sin coincidencias');
  const first=await p.locator('#search-status').textContent();await p.locator('#search').press('Enter');await expect(p.locator('#search-status')).toHaveText(first);await p.locator('#clear-search').click();await expect(p.locator('#search')).toHaveValue('');
  assert.equal(await p.locator('.search-submit svg').count(),1);
 }
 await p.goto(base+'lectura.html');await p.locator('#search').fill('Berserk');await p.getByRole('button',{name:'Ver Berserk',exact:true}).click();await p.getByRole('button',{name:'Ampliar imagen',exact:true}).click();await expect(p.locator('.product-gallery img')).toBeVisible();await p.getByRole('button',{name:'Volver al producto',exact:true}).click();await p.keyboard.press('Escape');await expect(p.locator('#search')).toHaveValue('Berserk');
 if(width===390&&!await p.evaluate(()=>Boolean(JSON.parse(document.querySelector('#ikigai-public-config')?.textContent||'{}').VITE_SUPABASE_URL)))await verifyAccountInterface(p.context().browser(),base);
}
