/* Fanorona – Madagascar's national game, in the series "Världens spel" (Skolappar).
   Board graph and captures: hopp-motor.js (shared with Alquerque). Points are numbered
   row * 9 + column, row 0 at the top; on a tall screen the board stands up.
   Test hook: window.__fa (see README). */
'use strict';
(function () {
  var TEXT = {
    valj: 'Ingen kan slå. Tryck på en sten och flytta den ett steg.',
    maste: 'Du kan slå – då måste du! Tryck på en sten som kan slå.',
    slaVart: 'Gå mot en rad av motståndarens stenar, eller bort från en. Tryck dit stenen ska.',
    stegVart: 'Tryck dit den ska – ett steg längs en linje.',
    slaIgen: 'Samma sten kan slå igen! Tryck dit den ska – eller på Klar.',
    valjRad: 'Både mot och från går! Tryck på den rad du vill ta.',
    valjRadFel: 'Tryck på den första stenen i en av raderna som lyser.',
    inteDin: 'Den stenen är inte din.',
    masteAnnan: 'Du måste slå när du kan. Välj en sten som kan slå.',
    fast: 'Den stenen kan inte flytta just nu.',
    valjForst: 'Tryck först på en av dina stenar.',
    slaFel: 'Stenen måste gå mot en rad eller bort från en, så att den tar något.',
    ettSteg: 'Ett steg längs en linje, till en tom punkt.',
    ljusSlut: 'De ljusa stenarna är slut.',
    morkSlut: 'De mörka stenarna är slut.',
    ljusFast: 'De ljusa stenarna kan inte flytta.',
    morkFast: 'De mörka stenarna kan inte flytta.',
    lugnt: 'Ingen har tagit en sten på 40 drag.'
  };
  var E = HOPP.fanorona({ quietLimit: 40, text: TEXT, ord: { en: 'sten', flera: 'stenar' } });
  var P = E.position;
  var start = E.initial().board, bild = [];
  for (var i = 0; i < start.length; i++) if (start[i]) bild.push([i, start[i]]);

  VARLDEN.start({
    id: 'fanorona', hook: '__fa', motor: E,
    ord: { en: 'sten', flera: 'stenar' },
    namn: { 1: 'Ljus', 2: 'Mörk' },
    nivaer: ['snall', 'klurig', 'mastare'],
    visaValbara: true,
    bild: bild,
    farg: { ljus: ['#fff9ee', '#d7c6a2'], mork: ['#5a463c', '#1b1310'], brade: ['#dcae80', '#a8714a'] },
    text: { kottenTanker: 'Hmm … jag tänker.', kottenTog: 'Där tog jag några av dina!', dinTur: 'Din tur!' },
    lektion: [
      { text: 'I fanorona tar man stenar genom att gå mot dem. Gå ett steg mot de två mörka stenarna – då tas hela raden!',
        hint: [31, 22],
        lage: function () { return P([31, 36], [13, 4, 8]); },
        mal: function (m) { return m.hows && m.hows[0] === 'a'; },
        bra: 'Där försvann raden! Det kallas att närma sig.' },
      { text: 'Man kan också dra sig undan: gå bort från en mörk sten som står precis bredvid. Då tas raden bakom dig! Gå till den lysande punkten.',
        hint: [22, 31],
        lage: function () { return P([22, 36], [13, 4, 0]); },
        mal: function (m) { return m.hows && m.hows[0] === 'w'; },
        bra: 'Bra! Det kallas att dra sig undan.' },
      { text: 'Ibland går båda! Gå till den lysande punkten och välj sedan rad: stenen du går mot, eller raden du går ifrån.',
        hint: [22, 31],
        lage: function () { return P([22], [13, 4, 40, 8]); },
        mal: function (m) { return m.takes > 0 && m.choice; },
        bra: 'Du valde själv! Tänk på vilken rad som är farligast för dig.' },
      { text: 'Efter ett slag får samma sten slå igen – men inte i samma riktning som nyss. Slå två gånger med stenen som lyser!',
        hint: [31],
        lage: function () { return P([31], [13, 24, 0]); },
        mal: function (m) { return m.hows && m.hows.length >= 2; },
        bra: 'Två slag i ett drag! Man får fortsätta så länge det går – eller sluta med Klar.' },
      { text: 'Kan ingen av dina stenar slå? Då flyttar du bara ett steg längs en linje. Prova!',
        lage: function () { return P([40, 36], [0, 8]); },
        mal: function (m) { return m.takes === 0; },
        bra: 'Bra! Men kan man slå, då måste man.' },
      { text: 'Kotten har bara en sten kvar. Ta den så vinner du!',
        hint: [29],
        lage: function () { return P([29], [11]); },
        mal: function (m, after) { return E.result(after).winner === 1; },
        bra: 'Du vann! Den som tar alla motståndarens stenar vinner. Nu kan du spela!' }
    ],
    ursprung: {
      plats: [47.52, -18.91],
      platsNamn: 'Madagaskar',
      varldsdel: 'Afrika, en ö i Indiska oceanen',
      ar: { ar: 1600, text: 'Kung Ralambo?', osakert: true },
      tidText: 'Ingen vet säkert hur gammalt spelet är. En legend knyter det till kung Ralambo, som enligt berättelserna levde för ungefär 400 år sedan. I dag är fanorona Madagaskars nationalspel.',
      osakert: 'Legenden om kung Ralambo och hans söner finns i flera versioner. Det är en berättelse – forskarna vet inte om den är sann.',
      fakta: [
        { text: 'Fanorona är Madagaskars nationalspel. Det spelas överallt – på gatan, hemma och i stora turneringar.' },
        { text: 'En legend berättar att kungen lät den son som kom först få tronen. Den äldste kom för sent – han ville inte sluta mitt i ett parti fanorona!' },
        { text: 'Fanorona är släkt med alquerque. Brädet är som två alquerquebräden bredvid varandra.' }
      ],
      ord: { ord: 'Madagasikara', lang: 'mg', forklaring: 'Madagaskar på malagassiska, språket på Madagaskar. Spelets namn, fanorona, är också ett malagassiskt ord.', uttal: 'ma-da-gas-kar, med tryck på gas' },
      slakt: 'Hoppspelen: Fanorona är släkt med Alquerque från arabvärlden och Spanien. Kōnane på Hawaiʻi är ett annat spel där man tar stenar genom att hoppa.'
    }
  });
})();
