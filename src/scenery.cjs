'use strict';
module.exports=function landscape(){
 let z=4127;
 const rand=()=>((z=(Math.imul(z,1664525)+1013904223)>>>0)/4294967296);
 const n=x=>Math.round(x*10)/10;
 const many=(count,draw)=>Array.from({length:count},(_,i)=>draw(i)).join('');
 const pine=(x,y,h,c)=>'<path fill="'+c+'" transform="translate('+n(x)+' '+n(y)+') scale('+n(h/25)+')" d="M0 -25 4 -16 2 -16 6 -10 3 -10 8 -3 1 -3 1 0 -1 0 -1 -3 -8 -3 -3 -10 -6 -10 -2 -16 -4 -16Z"/>';
 const group=(x,y,w,h)=>many(7,i=>'<rect x="'+n(x+rand()*w)+'" y="'+n(y+rand()*h)+'" width="'+n(rand()*2+.9)+'" height="1.6" fill="#ffc681"/>');
 const sky=many(112,i=>{
   const x=n(9+rand()*1200),y=n(4+rand()*101);
   return i%12?'<circle cx="'+x+'" cy="'+y+'" r="'+n(.25+rand()*.82)+'" fill="#fff5cd" opacity="'+n(.3+rand()*.64)+'"/>':'<path transform="translate('+x+','+y+')" fill="#fff5cd" d="M-2.4 0 -0.6 -0.6 0 -3.5 .6 -.6 2.5 0 .6 .6 0 3.5 -.6 .6Z"/>'
 });
 const forest=(a,w,height,size,col,count)=>many(count,i=>{
   let x=a+(i+rand())*w/count;
   return pine(x,height(x),size*(.43+.67*rand()),col)
 });
 const wagon=idx=>{
   let x=442+idx*104;
   return '<g transform="translate('+x+' 0)"><rect x="-2" y="138" width="106" height="10" fill="#121935"/><rect y="119" width="101" height="24" rx="4" fill="#e64b33"/><path fill="#ff9060" d="M1 124Q2 119 8 119H94Q98 119 100 124Z"/><path fill="#ffdfac" d="M0 124H101V136H0Z"/><rect x="5" y="125" width="7" height="16" rx="1" fill="#972f39"/><rect x="6" y="126" width="5" height="7" rx="1" fill="#ffb552"/>'+many(9,i=>'<rect x="'+(16+i*9)+'" y="126" width="7" height="8" rx="1" fill="#433849"/><rect x="'+(17+i*9)+'" y="127" width="5" height="6" rx=".5" fill="'+(rand()>.17?'#ffbf54':'#6f4d53')+'"/>')+'<path d="M0 140H101" stroke="#ffc378"/><rect x="23" y="116" width="13" height="3" fill="#15233a"/><rect x="72" y="116" width="9" height="3" fill="#15233a"/></g>'
 };
 return `<svg viewBox="0 0 1200 224" preserveAspectRatio="xMaxYMid slice" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
 <defs>
 <linearGradient id="sky" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#111a47"/><stop offset=".43" stop-color="#655b91"/><stop offset=".71" stop-color="#fc876b"/><stop offset="1" stop-color="#f6bf8f"/></linearGradient>
 <linearGradient id="haze" x1="0" x2="1" y1="0" y2=".06"><stop stop-color="#101c3d"/><stop offset=".21" stop-color="#132346" stop-opacity=".96"/><stop offset=".48" stop-color="#172247" stop-opacity=".25"/><stop offset=".63" stop-color="#172247" stop-opacity="0"/></linearGradient>
 <linearGradient id="ravine" x1="0" x2=".4" y1="0" y2="1"><stop stop-color="#726893"/><stop offset="1" stop-color="#283962"/></linearGradient>
 <linearGradient id="beam"><stop stop-color="#ffe499" stop-opacity=".7"/><stop offset="1" stop-color="#ffe499" stop-opacity="0"/></linearGradient>
 </defs>
 <path fill="url(#sky)" d="M0 0H1200V224H0Z"/>${sky}
 <circle cx="930" cy="68" r="52" fill="#ffbd8d" opacity=".09"/><circle cx="930" cy="68" r="44" fill="#ffe8aa" opacity=".12"/>
 <circle cx="930" cy="68" r="37" fill="#ffe8b6"/><path fill="#ffcd91" d="M844 69h81l-10 3h-94zM906 92h87l22 2H913Z"/>
 <path fill="#dd9b92" opacity=".74" d="M477 78h109l-11 2H464ZM694 48h140l-17 1.9h-93ZM1020 30h116l-6 1h-85ZM808 85h90l-12 2h-60Z"/>
 <path fill="#7871a0" d="M233 121 388 70 444 102 487 74 545 111 658 62 710 87 802 38 832 59 842 56 914 111 973 82 995 88 1080 49 1161 94 1200 59V198H233Z"/>
 <path fill="#ffc2a5" d="m728 78 74-40 30 21 10-3 21 16-20-7-9 5-28-16-7 7-8-4-15 9 13-16zM1042 66l38-17 29 16-21-6-8 4-8-6Z"/>
 <path fill="#505885" d="m802 40 1 12 28 22-11-3 43 24-12 10-26-10-26-28-29 9 9-11-33 17zM501 136l146-77 34 21 45 16 32-12 75 43 96-24 92 24 115-84 64 42v126H501Z"/>
 <path fill="#f2af98" d="m608 80 39-21 34 21-25-8-10 2-7-5-8 5-6-1Zm490-10 38-27 36 24-24-10-11 3-8-7-10 11z"/>
 <path fill="#34436a" d="M0 46 216 85 338 32 388 72 449 36 515 44 602 96 649 78 695 111 733 95 796 129 929 137 1079 84 1100 91 1200 57V224H0Z"/>
 <path fill="url(#ravine)" d="m446 142 95-51 96 44 53-17 44 15 54-5 105 36 154-50 74 26 79 15v69H446z"/>
 ${forest(455,229,x=>121+(x-500)*.19,43,'#263659',49)}
 ${forest(939,261,x=>160-(x-939)*.29,39,'#233359',54)}
 <path fill="#14274a" d="M0 92 254 53 492 88 630 151 719 184 774 224H0Zm1200 1-87 23-90 59-96 49h273z"/>
 ${group(700,149,70,14)}${group(857,155,43,15)}${group(931,128,76,20)}
 <g transform="rotate(-3 780 150)">
 <path d="M400 147h767v8H400Z" fill="#0c1c38"/>
 <path d="M427 150h734M427 154h734" stroke="#8a626e" stroke-width="1.5"/>
 ${many(12,i=>'<path transform="translate('+(418+i*62)+' 155)" d="M0 0h62v124H57V42C57 -2 5 -2 5 42v82H0Z" fill="#132345"/><path d="M'+(418+i*62)+' 156h48" stroke="#253553" stroke-width="3"/>')}
 ${many(5,wagon)}
 <path fill="#ff6841" d="M962 142v-19q0-5 5-5h64c18 0 37 13 45 23l-5 4H962Z"/><path fill="#ffd79d" d="M962 124h88l18 11H962Z"/><path fill="#622f48" d="M1037 123h11l14 9h-18Z"/>
 <path stroke="#ffbe68" d="M962 140h103"/><path fill="#0c1c38" d="M960 144h112l-5 3H960Z"/>
 ${many(6,i=>'<rect x="'+(969+i*10)+'" y="126" width="8" height="7" rx="1.5" fill="#472d43"/><path d="M'+(970+i*10)+' 127h6v5h-6Z" fill="#ffc45b"/>')}
 <path fill="#fffad4" d="M1066 136h6l3 3h-8Z"/><path d="m1074 138 126 -26v42Z" fill="url(#beam)"/>
 </g>
 ${forest(270,331,x=>131+(x-389)*.42,94,'#0f203e',32)}
 ${forest(983,238,x=>240-(x-983)*.38,72,'#0d203c',27)}
 <path fill="#0d203c" d="M1200 143 993 224h207ZM0 1l395 109 171 114H0Z"/>
 ${pine(1168,178,139,'#0d203c')}${pine(1119,193,71,'#0d203c')}${pine(474,196,128,'#0d203c')}
 <path fill="url(#haze)" d="M0 0h1200v224H0Z"/>
 </svg>`
};
