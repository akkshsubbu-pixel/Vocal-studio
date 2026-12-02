(function(){
  'use strict';
  const $=id=>document.getElementById(id);
  const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch(_){return fallback}};
  function render(){
    const vocalHistory=read('vs-history',[]),warmups=read('vs-warmups',[]);
    const vocal=$('vocal-dash-sessions');if(vocal)vocal.textContent=String(vocalHistory.length+warmups.length);
    const danceData=read('vs-dance-progress-v1',{logs:[]});
    const dance=$('dance-dash-sessions');if(dance)dance.textContent=String((danceData.logs||[]).length);
    const rapData=read('vs-rap-progress-v1',{logs:[]});
    const rap=$('rap-dash-sessions');if(rap)rap.textContent=String((rapData.logs||[]).length);
  }
  window.refreshSpaceDashboards=render;
  $('rap-dash-log')?.addEventListener('click',()=>{
    const minutes=Math.max(5,Math.min(180,Number($('rap-dash-minutes')?.value)||15));
    const focus=$('rap-dash-focus')?.value||'Rhythm & timing';
    const today=new Date().getFullYear()+'-'+String(new Date().getMonth()+1).padStart(2,'0')+'-'+String(new Date().getDate()).padStart(2,'0');
    const data=read('vs-rap-progress-v1',{logs:[]});data.logs=Array.isArray(data.logs)?data.logs:[];
    data.logs.push({date:today,focus,minutes});localStorage.setItem('vs-rap-progress-v1',JSON.stringify(data));
    const status=$('rap-dash-status');if(status)status.textContent='Practice saved — '+focus+' · '+minutes+' min.';
    render();
  });
  $('dance-log-add')?.addEventListener('click',()=>window.setTimeout(render,0));
  render();
})();