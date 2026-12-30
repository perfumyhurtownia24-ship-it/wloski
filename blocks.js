// Zdania do zmieniania: zdanie | po polsku | po polsku z „nie” | pytanie do kogoś | po polsku
const TURNS=`Voglio un caffè|Chcę kawę|Nie chcę kawy|Vuoi un caffè|Chcesz kawę
Voglio acqua|Chcę wody|Nie chcę wody|Vuoi acqua|Chcesz wody
Voglio una casa|Chcę mieć dom|Nie chcę mieć domu|Vuoi una casa|Chcesz mieć dom
Voglio un amico|Chcę mieć przyjaciela|Nie chcę mieć przyjaciela|Vuoi un amico|Chcesz mieć przyjaciela
Voglio mangiare|Chcę jeść|Nie chcę jeść|Vuoi mangiare|Chcesz jeść
Voglio mangiare a casa|Chcę jeść w domu|Nie chcę jeść w domu|Vuoi mangiare a casa|Chcesz jeść w domu
Voglio fare un caffè|Chcę zrobić kawę|Nie chcę robić kawy|Vuoi fare un caffè|Chcesz zrobić kawę
Ho un caffè|Mam kawę|Nie mam kawy|Hai un caffè|Masz kawę
Ho acqua|Mam wodę|Nie mam wody|Hai acqua|Masz wodę
Ho una casa|Mam dom|Nie mam domu|Hai una casa|Masz dom
Ho un amico|Mam przyjaciela|Nie mam przyjaciela|Hai un amico|Masz przyjaciela
Ho un lavoro|Mam pracę|Nie mam pracy|Hai un lavoro|Masz pracę
Ho tempo|Mam czas|Nie mam czasu|Hai tempo|Masz czas
Ho tempo oggi|Mam dzisiaj czas|Nie mam dzisiaj czasu|Hai tempo oggi|Masz dzisiaj czas
Posso mangiare|Mogę jeść|Nie mogę jeść|Puoi mangiare|Możesz jeść
Posso mangiare adesso|Mogę teraz jeść|Nie mogę teraz jeść|Puoi mangiare adesso|Możesz teraz jeść
Posso fare un caffè|Mogę zrobić kawę|Nie mogę zrobić kawy|Puoi fare un caffè|Możesz zrobić kawę
Sono a casa|Jestem w domu|Nie jestem w domu|Sei a casa|Jesteś w domu
Sono qui|Jestem tutaj|Nie jestem tutaj|Sei qui|Jesteś tutaj
Sono con un amico|Jestem z przyjacielem|Nie jestem z przyjacielem|Sei con un amico|Jesteś z przyjacielem`.split('\n').flatMap(l=>{const f=l.split('|'),was=f[0]+'.';return[
  {s:['Non '+f[0][0].toLowerCase()+f[0].slice(1)+'.',f[2]+'.'],was,lead:'Zmień zdanie na „nie”'},
  {s:[f[3]+'?',f[4]+'?'],was,lead:'Zapytaj o to kogoś'}]});
