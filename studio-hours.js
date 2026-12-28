'use strict';
// Google listing, 26 Dec 2026: ordinary hours Mon–Fri 10:00–17:00.
// Not a live reservation calendar. Local Prague time and holiday uncertainty.
(() => {
  const format = new Intl.DateTimeFormat('en-GB', {
    timeZone:'Europe/Prague', year:'numeric', month:'2-digit', day:'2-digit',
    hour:'2-digit', minute:'2-digit', hourCycle:'h23'
  });
  const holidayDates = new Set(['01-01','05-01','05-08','07-05','07-06','09-28','10-28','11-17','12-24','12-25','12-26']);
  const dayLabels = ['ne','po','út','st','čt','pá','so'];
  const dateKey = d => d.toISOString().slice(5,10);
  // Gregorian Easter calculation, in UTC calendar days to avoid DST arithmetic.
  function easter(y) {
    const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,
      f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,
      i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),
      n=h+l-7*m+114;
    return new Date(Date.UTC(y,Math.floor(n/31)-1,n%31+1));
  }
  function holiday(date) {
    if(holidayDates.has(dateKey(date))) return true;
    const days=(date-easter(date.getUTCFullYear()))/86400000;
    return days===-2||days===1;
  }
  function getStatus(now) {
    const p=Object.fromEntries(format.formatToParts(now).map(x=>[x.type,x.value]));
    const date=new Date(Date.UTC(+p.year,+p.month-1,+p.day)), day=date.getUTCDay();
    const minute=+p.hour*60 + +p.minute;
    if(holiday(date)) return {state:'unknown',text:'Svátek · ověř návštěvu'};
    if(day>=1&&day<=5&&minute>=600&&minute<1020) return {state:'open',text:'Otevřeno · do 17:00'};
    if(day>=1&&day<=5&&minute<600)return {state:'closed',text:'Zavřeno · dnes v 10:00'};
    const next=new Date(date);
    do {next.setUTCDate(next.getUTCDate()+1)} while(next.getUTCDay()===0||next.getUTCDay()===6||holiday(next));
    return {state:'closed',text:'Zavřeno · '+dayLabels[next.getUTCDay()]+' v 10:00'};
  }
  if(typeof module!=='undefined'&&module.exports) {module.exports={getStatus};return}
  const link=document.querySelector('#studio-status'), text=document.querySelector('#status-value');
  if(!link||!text)return;
  let timer=0;
  function refresh() {
    clearTimeout(timer);
    try {
      const current=getStatus(new Date());
      link.dataset.state=current.state;
      if(text.textContent!==current.text) text.textContent=current.text;
    } catch {link.dataset.state='unknown';text.textContent='Ověř návštěvu'}
    if(!document.hidden) timer=setTimeout(refresh,60000-Date.now()%60000+100);
  }
  document.addEventListener('visibilitychange',refresh);
  refresh();
})();
