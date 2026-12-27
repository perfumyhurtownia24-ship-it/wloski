// Klocki do rysowania obrazków (pole 380 x 270)
const R=(x,y,w,h,f,rx=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}"/>`;
const C=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const E=(x,y,a,b,f)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"/>`;
const P=(d,f)=>`<path d="${d}" fill="${f}"/>`;
const L=(d,s,w=4)=>`<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const T=(x,y,t,s=20,f='#2b1a12')=>`<text x="${x}" y="${y}" font-size="${s}" font-weight="700" text-anchor="middle" fill="${f}" font-family="'Baloo 2',Nunito,sans-serif">${t}</text>`;
const G=(t,s)=>`<g transform="${t}">${s}</g>`;
const eye=(x,y,r=8)=>C(x,y,r,'#fff')+C(x+r*.2,y+r*.1,r*.55,'#1d1412');
const face=(x,y,s=1)=>eye(x-15*s,y,8*s)+eye(x+15*s,y,8*s)+L(`M${x-12*s} ${y+17*s}q${12*s} ${12*s} ${24*s} 0`,'#1d1412',3.5*s);
const room=(w,f,y=190)=>R(0,0,380,270,w)+R(0,y,380,270-y,f);
const fish=(b,d,l)=>P('M182 60Q224 24 262 8Q252 60 264 108Q222 96 182 72Z',d)+P('M80 22Q112 -16 150 26Z',d)+P('M0 62Q22 8 96 8Q160 10 200 64Q156 112 88 112Q18 112 0 62Z',b)+P('M8 80Q90 102 192 70Q150 112 88 112Q26 112 8 80Z',l)+L('M66 22Q84 60 66 98M100 40q10 9 0 18M124 38q10 9 0 18M112 60q10 9 0 18M138 62q10 9 0 18',d,3);

const kid=(x,y,s,hair,shirt,mouth)=>G(`translate(${x} ${y}) scale(${s})`,P('M-62 118Q-58 50 0 50T62 118Z',shirt)+R(-11,34,22,24,'#E0A878')+C(0,0,44,'#F3C39B')+P('M-45 0Q-50 -52 0 -52T45 0Q34 -26 2 -24T-45 0Z',hair)+eye(-15,2,9)+eye(16,2,9)+mouth);
const smile=L('M-14 20q14 14 28 0','#7A2A20',4);
const pig=(x,y,s)=>G(`translate(${x} ${y}) scale(${s})`,P('M-32 -14L-34 -42L-10 -30ZM32 -14L34 -42L10 -30Z','#E77F9A')+C(0,0,36,'#F7A8BC')+C(-13,-8,7,'#fff')+C(13,-8,7,'#fff')+C(-12,-7,4,'#1d1412')+C(14,-7,4,'#1d1412')+E(0,10,17,12,'#E77F9A')+E(-6,10,3,5,'#8E3B52')+E(6,10,3,5,'#8E3B52')+L('M-9 26q9 6 18 0','#8E3B52',3));
const open_=E(0,24,11,12,'#7A2A20'),sad=L('M-13 28q13 -12 26 0','#7A2A20',4);
const bub=(x,y,w,h,t,s=28,tx=x+w/2)=>R(x,y,w,h,'#fff',14)+P(`M${tx-10} ${y+h-2}L${tx} ${y+h+18}L${tx+12} ${y+h-2}Z`,'#fff')+T(x+w/2,y+h/2+s*.34,t,s,'#7E1528');
const arm=(d,c,x,y)=>L(d,c,18)+C(x,y,12,'#F3C39B');
