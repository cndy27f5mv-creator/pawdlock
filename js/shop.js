/* ===== Links von Pawdlock =====
   Hier stehen absichtlich keine Preise und keine Bestellfunktion. Verkauft wird nur auf Etsy.
   artikel: sobald ein Etsy-Artikel online ist, den Link zwischen die Anführungszeichen setzen.
            Solange er leer ist, führt der Knopf zur Shop-Seite. */
const SHOP = {
  gedruckt: false,       // auf true setzen, sobald die gedruckten Truhen und Bären auf Etsy online sind
  offen: true,           // seit dem 1. Januar 2027: digitale Truhen und Kids sind auf Etsy
  etsy: 'https://www.etsy.com/shop/Pawdlock',
  mail: 'info@pawdlock.com',
  artikel: { truhe: '', special: '', abenteuer: '', premium: '', atelier: '', edition: '', digital: 'https://www.etsy.com/shop/Pawdlock', kids: 'https://www.etsy.com/ch/listing/4651787246/schatztruhe-zum-ausdrucken-fur-kinder', malbuch: 'https://www.etsy.com/ch/listing/4652423472/pawdlock-malbuch-zum-ausdrucken-33', baer: '', kids3d: '' },
  /* Digitale Truhen: Artikelnummer bei Etsy je Welt */
  welt: { labor: 4648802604, schiff: 4651087718, winter: 4651097199, casino: 4651097399, gummi: 4651088654, detektiv: 4651097761, tempel: 4651097953, orakel: 4651098123 },
  digital: w => 'https://www.etsy.com/ch/listing/' + SHOP.welt[w],
  /* Was gibt es jetzt schon? */
  da: a => (SHOP.gedruckt && a !== 'kids3d') || /^(digital|kids|malbuch)$/.test(a) || !!SHOP.artikel[a],
  marke: a => SHOP.da(a) ? '<i class="mk da">Jetzt erhältlich</i>' : '<i class="mk">Kommt bald</i>',
};
