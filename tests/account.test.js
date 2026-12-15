import test from 'node:test';
import assert from 'node:assert/strict';
import {validateAccount,cleanProfile,escapeText,accountError} from '../src/utils/account.js';
test('registro valida confirmación, consentimiento y usuario; login conserva contraseñas existentes',()=>{
 const valid={name:'Nombre',username:'lector_1',email:'lector@example.invalid',password:'Clave12345',confirm_password:'Clave12345',terms:'on'};
 assert.deepEqual(validateAccount('register',valid),{});
 assert.ok(validateAccount('register',{...valid,confirm_password:'Otra'}).confirm_password);
 assert.ok(validateAccount('register',{...valid,terms:''}).terms);
 assert.ok(validateAccount('register',{...valid,username:'<script>'}).username);
 assert.deepEqual(validateAccount('login',{email:valid.email,password:'123456'}),{});
});
test('perfil limita datos, decoraciones y biografía sin permitir HTML ejecutable',()=>{
 const valid={username:'lector_1',display_name:'Nombre',bio:'Texto',profile_theme:'manga',accent_color:'#780606',avatar_frame:'ink',favorite_genres:['Música','Música']};
 assert.deepEqual(cleanProfile(valid).favorite_genres,['Música']);
 for(const bad of [{username:'aa'},{bio:'x'.repeat(281)},{profile_theme:'desconocido'},{accent_color:'url(x)'},{avatar_frame:'evil'}])assert.throws(()=>cleanProfile({...valid,...bad}));
 assert.equal(escapeText('<img onerror="x">'),'&lt;img onerror=&quot;x&quot;&gt;');
 assert.match(accountError({code:'invalid_credentials'}),/incorrectos/);
 assert.match(accountError({code:'not_configured'}),/no está conectado/);
});
