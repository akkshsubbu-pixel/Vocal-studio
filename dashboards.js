(function(){
  'use strict';
  const $=id=>document.getElementById(id);
  const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch(_){return fallback}};
  const keyFor=date=>date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0')+'-'+String(date.getDate()).padStart(2,'0');
  const weekKeys=()=>{const today=new Date();return Array.from({length:7},(_,i)=>{const d=new Date(today.getFullYear(),today.getMonth(),today.getDate()-6+i,12);return keyFor(d)})};
  function paintWeek(id,dates){const host=$(id);if(!host)return;const done=new Set(dates||[]),keys=weekKeys();host.innerHTML=keys.map((key,i)=>{const d=new Date(key+'T12:00:00'),label=new Intl.DateTimeFormat(undefined,{weekday:'short'}).format(d).slice(0,2);return '<span class="space-week-day '+(done.has(key)?'done ':'')+(i===6?'today':'')+'" title="'+key+(done.has(key)?' · practiced':' · no session logged')+'"><span>'+label+'</span><i></i></span>'}).join('')}
  function statsFor(state){const stats=VocalRewards.streakStats(state.practiceDates,new Date(),state.longestStreak);return{days:state.practiceDates.length,current:stats.current,best:stats.longest,dates:state.practiceDates}}
  function paint(prefix,sessions,state){const values=statsFor(state);const fields={sessions,days:values.days,current:values.current,best:values.best};Object.entries(fields).forEach(([name,value])=>{const node=$(prefix+'-'+name);if(node)node.textContent=String(value)});paintWeek(prefix+'-week',values.dates)}
  function vocalState(){return VocalRewards.normalizeState(read('vs-streak-rewards-v1',VocalRewards.emptyState()))}
  function danceState(){const saved=read('vs-dance-streak-rewards-v1',null);if(saved)return VocalRewards.normalizeState(saved);const data=read('vs-dance-progress-v1',{logs:[]});return VocalRewards.normalizeState({practiceDates:[...new Set((data.logs||[]).map(x=>x.date).filter(Boolean))]})}
  function rapState(){const saved=read('vs-rap-streak-rewards-v1',null);if(saved)return VocalRewards.normalizeState(saved);return VocalRewards.normalizeState({practiceDates:[]})}
  function render(){
    const vocalHistory=read('vs-history',[]),warmups=read('vs-warmups',[]);paint('vocal-dash',vocalHistory.length+warmups.length,vocalState());
    const danceData=read('vs-dance-progress-v1',{logs:[]});paint('dance-dash',(danceData.logs||[]).length,danceState());
    const rapData=read('vs-rap-progress-v1',{logs:[]});paint('rap-dash',(rapData.logs||[]).length,rapState());
  }
  window.refreshSpaceDashboards=render;
  $('rap-dash-log')?.addEventListener('click',()=>{
    const minutes=Math.max(5,Math.min(180,Number($('rap-dash-minutes')?.value)||15));
    const focus=$('rap-dash-focus')?.value||'Rhythm & timing',today=keyFor(new Date());
    const data=read('vs-rap-progress-v1',{logs:[]});data.logs=Array.isArray(data.logs)?data.logs:[];
    data.logs.push({date:today,focus,minutes});localStorage.setItem('vs-rap-progress-v1',JSON.stringify(data));
    const state=VocalRewards.normalizeState(read('vs-rap-streak-rewards-v1',VocalRewards.emptyState()));
    const result=VocalRewards.recordPractice(state,today);localStorage.setItem('vs-rap-streak-rewards-v1',JSON.stringify(result.state));
    const status=$('rap-dash-status');if(status)status.textContent='Practice saved — '+focus+' · '+minutes+' min. '+(result.duplicate?'Today is already counted in your streak.':'Your streak has been updated.');
    render();
  });
  $('dance-log-add')?.addEventListener('click',()=>window.setTimeout(render,0));
  render();
})();