import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
const SUPABASE_URL='https://uvtrkkylpmxgizdusumi.supabase.co';
const SUPABASE_PUBLISHABLE_KEY='sb_publishable_RUEHbxe2IdvidOzbo2gGYg_uErBSKr7';
const supabase=createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY);
const $=id=>document.getElementById(id);
const panel=$('vs-auth-panel'),form=$('vs-auth-form'),status=$('vs-auth-status');
let mode='login';
function say(message,error=false){status.textContent=message;status.dataset.error=String(error);}
function open(){panel.hidden=false;document.body.classList.add('vs-auth-open');}
function close(){panel.hidden=true;document.body.classList.remove('vs-auth-open');}
function setMode(next){mode=next; $('vs-auth-title').textContent=({login:'Welcome back',signup:'Create your account',magic:'Sign in with a magic link',reset:'Reset your password'})[mode];$('vs-auth-submit').textContent=({login:'Sign in',signup:'Create account',magic:'Send magic link',reset:'Send reset email'})[mode];$('vs-auth-password-wrap').hidden=mode==='magic';$('vs-auth-confirm-wrap').hidden=mode!=='signup';$('vs-auth-links').hidden=mode==='reset';$('vs-auth-password').required=mode==='login'||mode==='signup';$('vs-auth-confirm').required=mode==='signup';say('');}
$('vs-auth-google').addEventListener('click',async()=>{
 $('vs-auth-google').disabled=true;say('Connecting to Google…');
 try{
  const {error}=await supabase.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname}});
  if(error)throw error;
 }catch(err){say(err.message||'Google sign-in could not start.',true);$('vs-auth-google').disabled=false;}
});
$('vs-auth-open').addEventListener('click',open);
$('vs-auth-close').addEventListener('click',close);
$('vs-auth-guest').addEventListener('click',close);
$('vs-auth-magic').addEventListener('click',()=>setMode('magic'));
$('vs-auth-forgot').addEventListener('click',()=>setMode('reset'));
$('vs-auth-switch').addEventListener('click',()=>setMode(mode==='signup'?'login':'signup'));
$('vs-auth-form').addEventListener('submit',async e=>{
 e.preventDefault();const email=$('vs-auth-email').value.trim(),password=$('vs-auth-password').value,confirm=$('vs-auth-confirm').value;
 $('vs-auth-submit').disabled=true;say('Please wait…');
 try{
  let result;
  if(mode==='signup'){if(password!==confirm)throw new Error('Your passwords do not match.');result=await supabase.auth.signUp({email,password,options:{emailRedirectTo:location.origin+location.pathname}});}
  else if(mode==='login')result=await supabase.auth.signInWithPassword({email,password});
  else if(mode==='magic')result=await supabase.auth.signInWithOtp({email,options:{emailRedirectTo:location.origin+location.pathname}});
  else result=await supabase.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});
  if(result.error)throw result.error;
  if(mode==='signup')say(result.data.session?'Account created. You are signed in.':'Account created! Check your email to verify your address.');
  else if(mode==='magic')say('Magic link sent. Check your email.');
  else if(mode==='reset')say('Password reset email sent. Check your inbox.');
  else {say('Signed in successfully.');}
 }catch(err){say(err.message||'Something went wrong. Please try again.',true);}
 finally{$('vs-auth-submit').disabled=false;}
});
$('vs-auth-switch').textContent='Create an account';
supabase.auth.onAuthStateChange((_event,session)=>{
 const user=session?.user;
 $('vs-auth-open').textContent=user?(user.email||'Account'):'Log in';
 $('vs-auth-user').hidden=!user;
 $('vs-auth-logout').hidden=!user;
 if(user){$('vs-auth-user').textContent='Signed in as '+user.email; if(!panel.hidden)say('You are signed in.');}
});
$('vs-auth-logout').addEventListener('click',async()=>{const {error}=await supabase.auth.signOut();if(error)say(error.message,true);else{say('Signed out.');setMode('login');}});
$('vs-auth-switch').addEventListener('click',()=>{$('vs-auth-switch').textContent=mode==='signup'?'I already have an account':'Create an account';});
const params=new URLSearchParams(location.search);if(params.has('code')||location.hash.includes('access_token')){say('Finishing your email sign-in…');supabase.auth.getSession().then(({data,error})=>say(error?error.message:(data.session?'Email sign-in complete.':'Check your email to continue.')));}
setMode('login');
