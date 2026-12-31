/* Gitania · Joyas v3 (vista previa): configurador estilo Ana + catálogo completo + canastita fija con envío y Mercado Pago. ES / EN / FR. */
(function () {
"use strict";
var API = "https://gitania-pagos.netlify.app/api/crear-pago";
var WA = "5215515245147", ENVIO_DESDE = 1499, PRECIO_PIEDRA = 500, MAX_PIEDRAS = 5, KEY = "gitania_canastita_v3";
var L = function () { return (window.gitaniaLang && window.gitaniaLang()) || "es"; };
function t3(o) { if (!o) return ""; if (typeof o === "string") return o; var l = L(); return o[l] || o.es; }
function tr(k) { return t3(S[k]) || k; }
function money(n) { return "$" + Number(n).toLocaleString("es-MX") + " MXN"; }
/* precios dentro de la canastita: en la moneda del país de envío elegido (o la del idioma si aún no se elige) */
function moneyBk(n) { var M = window.GitaniaMoneda; return M && M.fmtCanasta ? M.fmtCanasta(n) : money(n); }
function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
function $(id) { return document.getElementById(id); }

/* ---------- textos ---------- */
var S = {
 "nav.config": {es:"Arma tu joya",en:"Design",fr:"Compose"}, "nav.lecturas": {es:"Lecturas",en:"Readings",fr:"Lectures"}, "nav.joyeria": {es:"Joyería",en:"Jewelry",fr:"Bijoux"}, "nav.cursos": {es:"Cursos",en:"Courses",fr:"Cours"}, "nav.regalos": {es:"Regalos",en:"Gifts",fr:"Cadeaux"}, "nav.blog": {es:"Blog",en:"Blog",fr:"Blog"}, "nav.archivo": {es:"Archivo",en:"Archive",fr:"Archives"}, "nav.cat": {es:"Catálogo",en:"Catalog",fr:"Catalogue"},
 "hero.eyebrow": {es:"Joyería hecha a mano por Gitania",en:"Handmade jewelry by Gitania",fr:"Bijoux faits main par Gitania"},
 "hero.title": {es:"¿Quieres una joya?",en:"Want a piece of jewelry?",fr:"Tu veux un bijou ?"},
 "hero.lead": {es:"Tejo cada pieza a mano, a tu medida. Tú eliges la pieza, el metal y las piedras.",en:"I weave each piece by hand, made to measure. You choose the piece, the metal and the stones.",fr:"Je tisse chaque pièce à la main, sur mesure. Tu choisis la pièce, le métal et les pierres."},
 "hero.cta1": {es:"Arma tu joya",en:"Design your piece",fr:"Compose ton bijou"}, "hero.cta2": {es:"Ver catálogo completo",en:"See the full catalog",fr:"Voir tout le catalogue"},
 "hero.f1": {es:"Cobre · Plata · Oro",en:"Copper · Silver · Gold",fr:"Cuivre · Argent · Or"}, "hero.f2": {es:"27 piedras para elegir",en:"27 stones to choose from",fr:"27 pierres au choix"},
 "hero.f3": {es:"Envío incluido desde $1,499 MXN",en:"Shipping included from $1,499 MXN",fr:"Livraison incluse dès 1 499 MXN"},
 "cfg.kicker": {es:"Arma tu joya",en:"Design your piece",fr:"Compose ton bijou"},
 "cfg.title": {es:"Tres decisiones y la tejo para ti",en:"Three choices, and I weave it for you",fr:"Trois choix, et je le tisse pour toi"},
 "cfg.sub": {es:"Mientras eliges, ves tu pieza y su precio. Si no sabes qué piedra, déjamela a mí.",en:"As you choose, you see your piece and its price. Not sure which stone? Leave it to me.",fr:"Pendant que tu choisis, tu vois ta pièce et son prix. Tu hésites sur la pierre ? Laisse-moi choisir."},
 "s1": {es:"La pieza",en:"The piece",fr:"La pièce"}, "s2": {es:"El metal",en:"The metal",fr:"Le métal"}, "s3": {es:"Las piedras",en:"The stones",fr:"Les pierres"}, "s4": {es:"La intención",en:"The intention",fr:"L'intention"},
 "s3.hint": {es:"Elige hasta cinco. Cada piedra suma $500 MXN.",en:"Choose up to five. Each stone adds $500 MXN.",fr:"Jusqu'à cinq. Chaque pierre ajoute 500 MXN."},
 "s4.hint": {es:"El símbolo que tu pieza va a sostener. La programo con esa intención al tejerla.",en:"The symbol your piece will hold. I program it with that intention as I weave it.",fr:"Le symbole que ton bijou portera. Je le programme avec cette intention en le tissant."},
 "s4.nota": {es:"Para quién es o qué quieres que sostenga (opcional)",en:"Who it's for, or what you want it to hold (optional)",fr:"Pour qui, ou ce que tu veux qu'il porte (facultatif)"},
 "cfg.add": {es:"Agregar a mi canastita",en:"Add to my basket",fr:"Ajouter à mon panier"},
 "cfg.addq": {es:"Agregar para cotizar",en:"Add for a quote",fr:"Ajouter pour un devis"},
 "cfg.added": {es:"Lista en tu canastita",en:"Added to your basket",fr:"Ajouté à ton panier"},
 "cfg.fine": {es:"Cada pieza es única: al pagar te envío fotos de las piedras reales para que elijas.",en:"Every piece is unique: after you pay I send you photos of the real stones to choose from.",fr:"Chaque pièce est unique : après le paiement, je t'envoie des photos des vraies pierres pour choisir."},
 "cat.kicker": {es:"Catálogo",en:"Catalog",fr:"Catalogue"},
 "cat.title": {es:"Piezas que ya salieron de mis manos",en:"Pieces that have already left my hands",fr:"Des pièces déjà sorties de mes mains"},
 "cat.sub": {es:"Este libro es solo una referencia de lo que resulta. Cada joya es única: la que sigue empieza desde cero.",en:"This book is only a reference of what comes out. Every piece is unique: the next one begins from scratch.",fr:"Un livre de pièces déjà sorties de mes mains. Ce n'est qu'une référence de ce qui en résulte : chaque bijou est unique et le suivant commence de zéro."},
 "f.all": {es:"Todas",en:"All",fr:"Tout"},
 "ask": {es:"Preguntar por WhatsApp",en:"Ask on WhatsApp",fr:"Demander sur WhatsApp"},
 "unica": {es:"Pieza única · hecha a mano",en:"One of a kind · handmade",fr:"Pièce unique · faite main"}, "art": {es:"Pieza de arte",en:"Art piece",fr:"Pièce d'art"},
 "bk.title": {es:"Tu canastita",en:"Your basket",fr:"Ton panier"}, "bk.total": {es:"Total",en:"Total",fr:"Total"}, "bk.see": {es:"Ver",en:"View",fr:"Voir"},
 "bk.empty": {es:"Tu canastita está vacía. Arma tu joya y aquí la vas a ver.",en:"Your basket is empty. Build your piece and you will see it here.",fr:"Ton panier est vide. Compose ton bijou et tu le verras ici."},
 "bk.pay": {es:"Ir a pagar",en:"Checkout",fr:"Payer"}, "bk.quote": {es:"Pedir cotización",en:"Request a quote",fr:"Demander un devis"},
 "bk.rm": {es:"Quitar",en:"Remove",fr:"Retirer"},
 "ship.ok": {es:"Envío incluido a todo México.",en:"Shipping within Mexico included.",fr:"Livraison incluse partout au Mexique."},
 "ship.left": {es:"Te faltan {x} para el envío incluido.",en:"{x} more for included shipping.",fr:"Encore {x} pour la livraison incluse."},
 "ship.zero": {es:"Envío incluido desde $1,499 MXN.",en:"Shipping included from $1,499 MXN.",fr:"Livraison incluse dès 1 499 MXN."},
 "ship.calc": {es:"Elige tu país y escribe tu código postal para ver el envío.",en:"Choose your country and enter your postal code to see shipping.",fr:"Choisis ton pays et écris ton code postal pour voir la livraison."},
 "ship.line": {es:"Envío",en:"Shipping",fr:"Livraison"}, "ship.pieces": {es:"Piezas",en:"Pieces",fr:"Pièces"}, "ship.incl": {es:"incluido",en:"included",fr:"incluse"},
 "ship.wa": {es:"Envío por cotizar en WhatsApp",en:"Shipping quoted on WhatsApp",fr:"Livraison sur devis par WhatsApp"},
 "ship.need": {es:"Falta elegir el envío: revisa tu país y tu código postal arriba.",en:"Shipping is missing: check your country and postal code above.",fr:"Il manque la livraison : vérifie ton pays et ton code postal ci-dessus."},
 "env.pais": {es:"País",en:"Country",fr:"Pays"},
 "gold.note": {es:"El oro sólido se cotiza el día de compra: llenas tus datos de envío y te mando la cotización por WhatsApp.",en:"Solid gold is quoted on the day of purchase: fill in your shipping details and I'll send the quote on WhatsApp.",fr:"L'or massif est chiffré le jour de l'achat : remplis tes données de livraison et je t'envoie le devis sur WhatsApp."},
 "env.title": {es:"Datos de envío",en:"Shipping details",fr:"Livraison"}, "env.nombre": {es:"Nombre de quien recibe",en:"Recipient's name",fr:"Nom du destinataire"},
 "env.tel": {es:"Teléfono (10 dígitos)",en:"Phone (10 digits)",fr:"Téléphone (10 chiffres)"}, "env.calle": {es:"Calle y número",en:"Street and number",fr:"Rue et numéro"},
 "env.colonia": {es:"Colonia",en:"Neighborhood (colonia)",fr:"Quartier (colonia)"}, "env.cp": {es:"Código postal",en:"Postal code",fr:"Code postal"},
 "env.ciudad": {es:"Ciudad o municipio",en:"City",fr:"Ville"}, "env.estado": {es:"Estado",en:"State",fr:"État"}, "env.ref": {es:"Referencias (opcional)",en:"Directions (optional)",fr:"Repères (facultatif)"},
 "env.go": {es:"Pagar con Mercado Pago",en:"Pay with Mercado Pago",fr:"Payer avec Mercado Pago"}, "env.goq": {es:"Enviar mi pedido por WhatsApp",en:"Send my order on WhatsApp",fr:"Envoyer ma commande sur WhatsApp"},
 "env.fine": {es:"Pago seguro con Mercado Pago: tarjeta, OXXO o tu cuenta.",en:"Secure payment with Mercado Pago: card, OXXO or your account.",fr:"Paiement sécurisé avec Mercado Pago : carte, OXXO ou ton compte."},
 "env.check": {es:"Revisa: ",en:"Please check: ",fr:"Vérifie : "}, "env.opening": {es:"Abriendo Mercado Pago…",en:"Opening Mercado Pago…",fr:"Ouverture de Mercado Pago…"},
 "env.fallback": {es:"Ahorita no pude abrir Mercado Pago. Para no perder tu pedido, <a href=\"{u}\" target=\"_blank\" rel=\"noopener\">envíamelo por WhatsApp</a> con tus datos y te mando el enlace de pago exacto.",en:"I couldn't open Mercado Pago right now. So your order isn't lost, <a href=\"{u}\" target=\"_blank\" rel=\"noopener\">send it to me on WhatsApp</a> with your details and I'll send the exact payment link.",fr:"Je n'ai pas pu ouvrir Mercado Pago pour l'instant. Pour ne pas perdre ta commande, <a href=\"{u}\" target=\"_blank\" rel=\"noopener\">envoie-la-moi sur WhatsApp</a> avec tes données et je t'envoie le lien de paiement exact."},
 "env.sent": {es:"Listo: se abrió WhatsApp con tu pedido y tus datos.",en:"Done: WhatsApp opened with your order and details.",fr:"C'est fait : WhatsApp s'est ouvert avec ta commande et tes données."},
 "pay.ok": {es:"Gracias, tu pago quedó registrado. Te escribo por WhatsApp para elegir juntas las piedras.",en:"Thank you, your payment went through. I'll message you on WhatsApp to choose the stones together.",fr:"Merci, ton paiement est enregistré. Je t'écris sur WhatsApp pour choisir les pierres ensemble."},
 "pay.proceso": {es:"Tu pago está en proceso. En cuanto se confirme, te escribo.",en:"Your payment is processing. I'll write as soon as it's confirmed.",fr:"Ton paiement est en cours. Je t'écris dès qu'il est confirmé."},
 "pay.error": {es:"El pago no se completó. Puedes intentarlo de nuevo o escribirme por WhatsApp.",en:"The payment didn't go through. You can try again or message me on WhatsApp.",fr:"Le paiement n'a pas abouti. Tu peux réessayer ou m'écrire sur WhatsApp."},
 "f.home": {es:"Inicio",en:"Home",fr:"Accueil"},
 "f.made": {es:"Joyería hecha a mano en Tequisquiapan, Querétaro. Las piedras y los metales se describen por su simbolismo tradicional; no sustituyen atención médica ni psicológica.",en:"Handmade jewelry from Tequisquiapan, Querétaro. Stones and metals are described by their traditional symbolism; they do not replace medical or psychological care.",fr:"Bijoux faits main à Tequisquiapan, Querétaro. Pierres et métaux sont décrits selon leur symbolisme traditionnel ; ils ne remplacent pas un suivi médical ou psychologique."},
 "trad": {es:"Se asocia tradicionalmente con",en:"Traditionally associated with",fr:"Traditionnellement associée à"},
 "intent": {es:"Intención",en:"Intention",fr:"Intention"}, "stones": {es:"Piedras",en:"Stones",fr:"Pierres"}, "metal": {es:"Metal",en:"Metal",fr:"Métal"},
 "nostones": {es:"Sin piedras, solo el tejido",en:"No stones, just the weave",fr:"Sans pierres, seulement le tissage"},
 "quote": {es:"Cotización el día de compra",en:"Quoted on the day of purchase",fr:"Devis le jour de l'achat"},
 "from": {es:"desde",en:"from",fr:"dès"}, "max": {es:"Ya elegiste cinco piedras. Quita una para cambiarla.",en:"You've chosen five stones. Remove one to change it.",fr:"Tu as choisi cinq pierres. Retires-en une pour changer."},
 "s3.hint": {es:"Arrastra las piedras al dibujo o tócalas para agregarlas. Puedes repetir la misma piedra, hasta cinco en total. Cada piedra suma $500 MXN.",en:"Drag the stones onto the drawing, or tap them to add. You can repeat the same stone, up to five in total. Each stone adds $500 MXN.",fr:"Fais glisser les pierres sur le dessin, ou touche-les pour les ajouter. Tu peux répéter la même pierre, jusqu'à cinq au total. Chaque pierre ajoute 500 MXN."},
 "drag.drop": {es:"Suelta aquí la piedra",en:"Drop the stone here",fr:"Dépose la pierre ici"},
 "drag.placed": {es:"Piedras en tu pieza",en:"Stones on your piece",fr:"Pierres sur ta pièce"},
 "drag.rm": {es:"Quitar",en:"Remove",fr:"Retirer"},
 "drag.move": {es:"Arrástrala para moverla o sacarla",en:"Drag it to move it or take it off",fr:"Fais-la glisser pour la déplacer ou la retirer"},
 "drag.added": {es:"agregada",en:"added",fr:"ajoutée"},
 "drag.removed": {es:"quitada",en:"removed",fr:"retirée"},
 "drag.moved": {es:"movida",en:"moved",fr:"déplacée"},
 "pos.lbl": {es:"posiciones",en:"positions",fr:"positions"},
 "inspired": {es:"Inspirada en",en:"Inspired by",fr:"Inspiré de"}, "yours": {es:"Tu",en:"Your",fr:"Ton"}
};
var TIPOS = [
 {id:"pulsera", n:{es:"Pulsera",en:"Bracelet",fr:"Bracelet"}, pl:{es:"Pulseras",en:"Bracelets",fr:"Bracelets"}},
 {id:"collar", n:{es:"Collar",en:"Necklace",fr:"Collier"}, pl:{es:"Collares",en:"Necklaces",fr:"Colliers"}},
 {id:"anillo", n:{es:"Anillo",en:"Ring",fr:"Bague"}, pl:{es:"Anillos",en:"Rings",fr:"Bagues"}},
 {id:"aretes", n:{es:"Aretes",en:"Earrings",fr:"Boucles d'oreilles"}, pl:{es:"Aretes",en:"Earrings",fr:"Boucles d'oreilles"}}
];
var ARTE = {id:"arte", pl:{es:"Piezas de arte",en:"Art pieces",fr:"Pièces d'art"}};
var METALES = [
 {id:"cobre", n:{es:"Cobre",en:"Copper",fr:"Cuivre"}, d:{es:"Eliges el color",en:"You choose the color",fr:"Tu choisis la couleur"}, sw:"radial-gradient(circle at 35% 30%,#f3b98a,#b8733f 55%,#6e3d1c)",
  ops:[["criterio",{es:"Color a mi criterio",en:"Color of my choosing",fr:"Couleur à mon choix"},"#b8733f"],["natural",{es:"Cobre natural",en:"Natural copper",fr:"Cuivre naturel"},"#c07a42"],["dorado",{es:"Dorado",en:"Golden",fr:"Doré"},"#c9a23a"],["rojo",{es:"Rojo",en:"Red",fr:"Rouge"},"#a8323a"],["rosa",{es:"Rosa",en:"Pink",fr:"Rose"},"#c97a92"],["morado",{es:"Morado",en:"Purple",fr:"Violet"},"#6e4a8e"],["azul",{es:"Azul",en:"Blue",fr:"Bleu"},"#3f63a6"],["verde",{es:"Verde",en:"Green",fr:"Vert"},"#3f7f5a"],["naranja",{es:"Naranja",en:"Orange",fr:"Orange"},"#d0732e"],["cafe",{es:"Café",en:"Brown",fr:"Marron"},"#6b4428"]], def:"criterio"},
 {id:"plata", n:{es:"Plata",en:"Silver",fr:"Argent"}, d:{es:"Ley 925, 950 o 999",en:"Sterling 925, 950 or 999",fr:"Titre 925, 950 ou 999"}, sw:"radial-gradient(circle at 35% 30%,#ffffff,#c9ced4 55%,#7d858d)",
  ops:[["925",{es:"925 · la más resistente",en:"925 · the most durable",fr:"925 · la plus résistante"},null,999],["950",{es:"950",en:"950",fr:"950"},null,1111],["999",{es:"999 · plata pura",en:"999 · fine silver",fr:"999 · argent pur"},null,1555]], def:"925"},
 {id:"oro", n:{es:"Oro",en:"Gold",fr:"Or"}, d:{es:"Sólido de 10k a 24k · se cotiza",en:"Solid 10k to 24k · quoted",fr:"Massif 10k à 24k · sur devis"}, sw:"radial-gradient(circle at 35% 30%,#fff1b8,#e0b444 55%,#8a6410)",
  ops:[["10k",{es:"10k",en:"10k",fr:"10k"}],["14k",{es:"14k",en:"14k",fr:"14k"}],["18k",{es:"18k",en:"18k",fr:"18k"}],["22k",{es:"22k",en:"22k",fr:"22k"}],["24k",{es:"24k",en:"24k",fr:"24k"}]], def:"14k"}
];
var MAT = { cobre:METALES[0].n, plata:METALES[1].n, oro:METALES[2].n,
 laton:{es:"Latón",en:"Brass",fr:"Laiton"}, aluminio:{es:"Aluminio",en:"Aluminium",fr:"Aluminium"}, gamuza:{es:"Gamuza",en:"Suede",fr:"Daim"}, volcanica:{es:"Piedra volcánica",en:"Lava stone",fr:"Pierre de lave"},
 cristal:{es:"Cristal",en:"Crystal",fr:"Cristal"}, pirita:{es:"Pirita",en:"Pyrite",fr:"Pyrite"}, resina:{es:"Resina",en:"Resin",fr:"Résine"}, cuentas:{es:"Cuentas",en:"Beads",fr:"Perles"}, "cuarzo-verde":{es:"Cuarzo verde",en:"Green quartz",fr:"Quartz vert"}, ionita:{es:"Ionita",en:"Ionite",fr:"Ionite"} };
/* piedras: id, nombre, color claro, color profundo, asociación tradicional */
var PIEDRAS = [
 ["cuarzo",{es:"Cuarzo blanco",en:"Clear quartz",fr:"Quartz blanc"},"#ffffff","#b9c6cf",{es:"la claridad",en:"clarity",fr:"la clarté"}],
 ["cuarzo-rosa",{es:"Cuarzo rosa",en:"Rose quartz",fr:"Quartz rose"},"#fbd3db","#d98d9c",{es:"la ternura y el amor propio",en:"tenderness and self-love",fr:"la tendresse et l'amour de soi"}],
 ["amatista",{es:"Amatista",en:"Amethyst",fr:"Améthyste"},"#c9a2e6","#6c3b8e",{es:"la calma y la templanza",en:"calm and temperance",fr:"le calme et la tempérance"}],
 ["citrino",{es:"Citrino",en:"Citrine",fr:"Citrine"},"#fde39a","#c98a17",{es:"la luz, el ánimo y la abundancia",en:"light, cheer and abundance",fr:"la lumière, l'entrain et l'abondance"}],
 ["calcita",{es:"Calcita",en:"Calcite",fr:"Calcite"},"#f8eed3","#cdb98a",{es:"la suavidad para empezar de nuevo",en:"gentleness to begin again",fr:"la douceur pour recommencer"}],
 ["agata",{es:"Ágata",en:"Agate",fr:"Agate"},"#dcbb98","#7a5236",{es:"el equilibrio y el arraigo",en:"balance and grounding",fr:"l'équilibre et l'ancrage"}],
 ["cornalina",{es:"Cornalina",en:"Carnelian",fr:"Cornaline"},"#f19a5e","#9e3b18",{es:"la vitalidad y la valentía",en:"vitality and courage",fr:"la vitalité et le courage"}],
 ["opalo",{es:"Ópalo de fuego",en:"Fire opal",fr:"Opale de feu"},"#ffb766","#d4471c",{es:"el fuego creativo",en:"creative fire",fr:"le feu créatif"}],
 ["cianita",{es:"Cianita",en:"Kyanite",fr:"Cyanite"},"#9dc0ea","#2b4f8c",{es:"la comunicación serena",en:"calm communication",fr:"la communication sereine"}],
 ["coral",{es:"Coral rojo",en:"Red coral",fr:"Corail rouge"},"#f17a7d","#9c1c24",{es:"la protección y la vitalidad",en:"protection and vitality",fr:"la protection et la vitalité"}],
 ["turquesa",{es:"Turquesa",en:"Turquoise",fr:"Turquoise"},"#8fe3da","#1f8b86",{es:"la protección del viajero",en:"the traveler's protection",fr:"la protection du voyageur"}],
 ["crisocola",{es:"Crisocola",en:"Chrysocolla",fr:"Chrysocolle"},"#6fd0c2","#1c6f86",{es:"la palabra amable",en:"kind speech",fr:"la parole douce"}],
 ["hematita",{es:"Hematita",en:"Hematite",fr:"Hématite"},"#a9adb3","#2e3136",{es:"la firmeza y el arraigo",en:"steadiness and grounding",fr:"la fermeté et l'ancrage"}],
 ["ojo-tigre",{es:"Ojo de tigre",en:"Tiger's eye",fr:"Œil-de-tigre"},"#e9bd62","#6b4212",{es:"la voluntad y el enfoque",en:"will and focus",fr:"la volonté et la concentration"}],
 ["lapislazuli",{es:"Lapislázuli",en:"Lapis lazuli",fr:"Lapis-lazuli"},"#6a86e0","#16245e",{es:"la verdad y la sabiduría",en:"truth and wisdom",fr:"la vérité et la sagesse"}],
 ["jade",{es:"Jade",en:"Jade",fr:"Jade"},"#9bd9ae","#1f6b46",{es:"la armonía y la buena fortuna",en:"harmony and good fortune",fr:"l'harmonie et la bonne fortune"}],
 ["piedra-luna",{es:"Piedra luna",en:"Moonstone",fr:"Pierre de lune"},"#ffffff","#a9b9cf",{es:"la intuición y los ciclos",en:"intuition and cycles",fr:"l'intuition et les cycles"}],
 ["mokaita",{es:"Mokaita",en:"Mookaite",fr:"Mookaïte"},"#eab08f","#8a3d2e",{es:"la presencia en el aquí y el ahora",en:"presence in the here and now",fr:"la présence ici et maintenant"}],
 ["granate",{es:"Granate",en:"Garnet",fr:"Grenat"},"#d9485f","#5a0f1e",{es:"la pasión y la constancia",en:"passion and constancy",fr:"la passion et la constance"}],
 ["arena",{es:"Piedra arena",en:"Piedra arena (sand stone)",fr:"Piedra arena (pierre de sable)"},"#e0a476","#6e3f22",{es:"la buena suerte y el ánimo en alto",en:"good luck and high spirits",fr:"la chance et le bon moral"}],
 ["obsidiana",{es:"Obsidiana dorada",en:"Golden obsidian",fr:"Obsidienne dorée"},"#7a6648","#0f0c0a",{es:"el autoconocimiento",en:"self-knowledge",fr:"la connaissance de soi"}],
 ["ambar",{es:"Ámbar",en:"Amber",fr:"Ambre"},"#ffc46b","#a2520b",{es:"la calidez y la memoria",en:"warmth and memory",fr:"la chaleur et la mémoire"}],
 ["venturina",{es:"Venturina",en:"Aventurine",fr:"Aventurine"},"#94dcae","#2c7a4a",{es:"la oportunidad y la frescura",en:"opportunity and freshness",fr:"l'opportunité et la fraîcheur"}],
 ["ojo-gato",{es:"Ojo de gato",en:"Cat's eye",fr:"Œil-de-chat"},"#f6d6e0","#9b6f9a",{es:"la atracción y el amor",en:"attraction and love",fr:"l'attirance et l'amour"}],
 ["lepidolita",{es:"Lepidolita",en:"Lepidolite",fr:"Lépidolite"},"#dcc0ea","#7d5a94",{es:"la serenidad",en:"serenity",fr:"la sérénité"}],
 ["turmalina",{es:"Turmalina negra",en:"Black tourmaline",fr:"Tourmaline noire"},"#66666e","#0b0b0d",{es:"la protección y los límites",en:"protection and boundaries",fr:"la protection et les limites"}],
 ["aguamarina",{es:"Cuarzo aguamarina",en:"Aquamarine quartz",fr:"Quartz aigue-marine"},"#c6eef3","#4fa7b8",{es:"la fluidez y el mar en calma",en:"flow and a calm sea",fr:"la fluidité et la mer calme"}]
];
var PMAP = {}; PIEDRAS.forEach(function (p) { PMAP[p[0]] = p; });
var INTENCIONES = [["proteccion",{es:"Protección",en:"Protection",fr:"Protection"}],["amor",{es:"Amor y vínculo",en:"Love and bond",fr:"Amour et lien"}],["claridad",{es:"Claridad",en:"Clarity",fr:"Clarté"}],["calma",{es:"Calma",en:"Calm",fr:"Calme"}],["abundancia",{es:"Abundancia",en:"Abundance",fr:"Abondance"}],["comienzo",{es:"Un comienzo",en:"A new beginning",fr:"Un commencement"}],["soltar",{es:"Soltar",en:"Letting go",fr:"Lâcher prise"}],["criterio",{es:"Que la elija Gitania",en:"Let Gitania choose",fr:"Que Gitania choisisse"}]];
var IMAP = {}; INTENCIONES.forEach(function (i) { IMAP[i[0]] = i[1]; });
function metalById(id) { for (var i = 0; i < METALES.length; i++) if (METALES[i].id === id) return METALES[i]; return METALES[0]; }
function tipoById(id) { for (var i = 0; i < TIPOS.length; i++) if (TIPOS[i].id === id) return TIPOS[i]; return TIPOS[0]; }
function opOf(m, op) { for (var i = 0; i < m.ops.length; i++) if (m.ops[i][0] === op) return m.ops[i]; return m.ops[0]; }
function basePrice(metal, op) { if (metal === "oro") return null; if (metal === "plata") return opOf(METALES[1], op)[3] || 999; return 999; }
function priceOf(p) { var b = basePrice(p.metal, p.op); return b == null ? null : b + p.piedras.length * PRECIO_PIEDRA; }
function gemBg(id) { var p = PMAP[id]; if (!p) return "#ccc"; return "radial-gradient(circle at 34% 30%," + p[2] + " 0%," + p[3] + " 78%)"; }

/* ---------- estado ---------- */
var cfg = { tipo:"pulsera", metal:"cobre", op:"criterio", piedras:["amatista"], intencion:"claridad", nota:"", medida:"", ref:null, refName:null, forma:"redondo", broche:"gancho" };
var cart = []; try { cart = JSON.parse(localStorage.getItem(KEY) || "[]") || []; } catch (e) { cart = []; }
function save() { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} }

/* ---------- vista previa SVG de la pieza ---------- */
function metalColors(m, op) {
 if (m === "plata") return ["#f4f6f8", "#9aa3ab"];
 if (m === "oro") return ["#fbe6a2", "#b8860b"];
 var c = opOf(METALES[0], op)[2] || "#b8733f"; return [shade(c, 40), c];
}
function shade(hex, a) { var n = parseInt(hex.slice(1), 16), r = (n >> 16) + a, g = ((n >> 8) & 255) + a, b = (n & 255) + a; function c(x) { return Math.max(0, Math.min(255, x)); } return "#" + ((1 << 24) + (c(r) << 16) + (c(g) << 8) + c(b)).toString(16).slice(1); }
function gemDefs(ids) { return ids.map(function (id, i) { var p = PMAP[id] || ["", "", "#eee", "#999"]; return '<radialGradient id="g' + i + '" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".18" stop-color="' + p[2] + '"/><stop offset="1" stop-color="' + p[3] + '"/></radialGradient>'; }).join(""); }
function starsSvg() { var s = ""; for (var i = 0; i < 46; i++) { var x = (Math.sin(i * 91.7) * 0.5 + 0.5) * 320, y = (Math.sin(i * 47.3 + 1) * 0.5 + 0.5) * 320, r = 0.4 + ((i * 37) % 10) / 14; s += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r.toFixed(2) + '" fill="#fff7e8" opacity="' + (0.25 + ((i * 13) % 10) / 16).toFixed(2) + '"/>'; } return s; }
var STARS = starsSvg();
function ringDots() { var s = ""; for (var i = 0; i < 12; i++) { var a = i / 12 * Math.PI * 2; s += '<circle cx="' + (160 + Math.cos(a) * 146).toFixed(1) + '" cy="' + (160 + Math.sin(a) * 146).toFixed(1) + '" r="2.4" fill="#ecc873"/>'; } return s; }
var RING = ringDots();
function gem(x, y, r, i) { return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r + '" fill="url(#g' + i + ')" stroke="rgba(0,0,0,.35)" stroke-width=".8"/><circle cx="' + (x - r * .35).toFixed(1) + '" cy="' + (y - r * .4).toFixed(1) + '" r="' + (r * .22).toFixed(1) + '" fill="#fff" opacity=".75"/>'; }
function drawPiece(p) {
 var mc = metalColors(p.metal, p.op), ids = p.piedras.length ? p.piedras : [], n = ids.length, out = "";
 var defs = '<defs><linearGradient id="mt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + mc[0] + '"/><stop offset="1" stop-color="' + mc[1] + '"/></linearGradient>' + gemDefs(ids) + '</defs>';
 var weave = 'stroke="url(#mt)" fill="none" stroke-linecap="round"';
 if (p.tipo === "collar") {
  out += '<path d="M70 70 C 80 190, 240 190, 250 70" ' + weave + ' stroke-width="7"/><path d="M70 70 C 80 190, 240 190, 250 70" stroke="' + mc[1] + '" stroke-width="7" fill="none" stroke-dasharray="2 5" opacity=".55"/>';
  var cx = 160, cy = 178; out += '<path d="M160 168 L160 182" stroke="url(#mt)" stroke-width="3"/>';
  if (n) { out += gem(cx, cy + 26, 20, 0); for (var i = 1; i < n; i++) { var tt = (i % 2 ? -1 : 1) * Math.ceil(i / 2) * 0.11, u = 0.5 + tt; var bx = Math.pow(1 - u, 3) * 70 + 3 * Math.pow(1 - u, 2) * u * 80 + 3 * (1 - u) * u * u * 240 + Math.pow(u, 3) * 250; var by = Math.pow(1 - u, 3) * 70 + 3 * Math.pow(1 - u, 2) * u * 190 + 3 * (1 - u) * u * u * 190 + Math.pow(u, 3) * 70; out += gem(bx, by, 10, i); } }
  else out += '<circle cx="160" cy="200" r="14" fill="none" stroke="url(#mt)" stroke-width="5"/>';
 } else if (p.tipo === "anillo") {
  out += '<ellipse cx="160" cy="190" rx="70" ry="60" ' + weave + ' stroke-width="16"/><ellipse cx="160" cy="190" rx="70" ry="60" stroke="' + mc[1] + '" stroke-width="16" fill="none" stroke-dasharray="3 6" opacity=".45"/>';
  if (n) { out += '<path d="M134 132 Q160 112 186 132" stroke="url(#mt)" stroke-width="6" fill="none"/>' + gem(160, 112, 28, 0); for (var j = 1; j < n; j++) { var a = -Math.PI / 2 + (j % 2 ? -1 : 1) * Math.ceil(j / 2) * 0.42; out += gem(160 + Math.cos(a) * 70, 190 + Math.sin(a) * 60, 9, j); } }
 } else if (p.tipo === "aretes") {
  [110, 210].forEach(function (x, k) { out += '<path d="M' + x + ' 70 q 18 -22 26 4" ' + weave + ' stroke-width="4"/><path d="M' + x + ' 74 L' + x + ' 120" stroke="url(#mt)" stroke-width="5"/>';
   if (n) { for (var q = 0; q < Math.min(n, 3); q++) out += gem(x, 140 + q * 40, q === 0 ? 17 : 12, q); } else out += '<circle cx="' + x + '" cy="140" r="16" fill="none" stroke="url(#mt)" stroke-width="5"/>'; });
 } else {
  out += '<ellipse cx="160" cy="168" rx="112" ry="64" ' + weave + ' stroke-width="14"/><ellipse cx="160" cy="168" rx="112" ry="64" stroke="' + mc[1] + '" stroke-width="14" fill="none" stroke-dasharray="3 6" opacity=".45"/>';
  for (var k = 0; k < n; k++) { var aa = Math.PI / 2 + (k - (n - 1) / 2) * 0.36; out += gem(160 + Math.cos(aa) * 112, 168 + Math.sin(aa) * 64, n > 3 ? 14 : 17, k); }
 }
 return defs + STARS + RING + out;
}


/* ---------- lámina de taller: ensamblador a lápiz y acuarela (bases y piedras reales en capas) ---------- */
var LAMV = "17";
/* garras del engaste: solo las uñas y el labio frontal se dibujan encima de la piedra */
var LAMGARRAS = ""; /* ya no se dibujan garras encima de la piedra */
/* medida de la persona (Gitania, 15 dic 2026): receptáculo para escribirla mientras arma su joya */
var MED = {
 k:{es:"Medida",en:"Size",fr:"Mesure"},
 falta:{es:"escríbela abajo ↓",en:"write it below ↓",fr:"écris-la plus bas ↓"},
 lab:{
  pulsera:{es:"Tu medida de muñeca",en:"Your wrist size",fr:"Ton tour de poignet"},
  collar:{es:"Qué tan largo lo quieres",en:"How long you want it",fr:"La longueur que tu veux"},
  anillo:{es:"Tu talla de anillo",en:"Your ring size",fr:"Ta taille de bague"},
  aretes:{es:"Qué tan largos los quieres",en:"How long you want them",fr:"La longueur que tu veux"}
 },
 hint:{
  pulsera:{es:"Rodea tu muñeca con un hilo o una cinta y anota los centímetros.",en:"Wrap a thread or tape around your wrist and write the centimeters.",fr:"Entoure ton poignet d'un fil ou d'un mètre ruban et note les centimètres."},
  collar:{es:"En centímetros. Si no sabes, ponle «a tu criterio» y yo te propongo.",en:"In centimeters. If you're not sure, write «your call» and I'll suggest one.",fr:"En centimètres. Si tu ne sais pas, écris « à ton choix » et je te propose."},
  anillo:{es:"Tu talla, o rodea tu dedo con un hilo y anota los milímetros.",en:"Your size, or wrap a thread around your finger and write the millimeters.",fr:"Ta taille, ou entoure ton doigt d'un fil et note les millimètres."},
  aretes:{es:"En centímetros, desde el lóbulo. Si no sabes, déjamelo a mí.",en:"In centimeters, from the earlobe. If you're not sure, leave it to me.",fr:"En centimètres, depuis le lobe. Si tu ne sais pas, laisse-moi faire."}
 },
 ph:{pulsera:"16 cm",collar:"45 cm",anillo:"7 · 54 mm",aretes:"4 cm"}
};
function medidaTxt(p) { return (p.medida || "").trim(); }
function renderMedida() {
 var t = cfg.tipo, lb = $("medidaLab"), hi = $("medidaHint"), inp = $("medida"); if (!inp) return;
 lb.textContent = t3(MED.lab[t]); hi.textContent = t3(MED.hint[t]); inp.placeholder = MED.ph[t];
 if (inp.value !== cfg.medida) inp.value = cfg.medida;
}
var LS = {
 sheet:{es:"Lámina de taller",en:"Workshop sheet",fr:"Planche d'atelier"},
 measure:{es:"a tu medida",en:"made to measure",fr:"à ta mesure"},
 pair:{es:"el par",en:"the pair",fr:"la paire"},
 pick:{es:"elige tus piedras →",en:"choose your stones →",fr:"choisis tes pierres →"},
 intent:{es:"intención",en:"intention",fr:"intention"},
 piece:{es:"Pieza",en:"Piece",fr:"Pièce"},
 ficha:{es:"Ficha de taller",en:"Workshop notes",fr:"Fiche d'atelier"},
 sig:{es:"Creado por Gitania",en:"Created by Gitania",fr:"Créé par Gitania"},
 cap:{es:"Boceto de tu pieza: la real es única y hecha a mano.",en:"A sketch of your piece: the real one is unique and handmade.",fr:"Esquisse de ta pièce : la vraie est unique et faite main."}
};
/* aretes: forma y broche */
var FORMAS = [
 ["redondo",{es:"Redondos",en:"Round",fr:"Rondes"}],
 ["cuadrado",{es:"Cuadrados",en:"Square",fr:"Carrées"}],
 ["rectangular",{es:"Rectangulares",en:"Rectangular",fr:"Rectangulaires"}],
 ["triangular",{es:"Triangulares",en:"Triangular",fr:"Triangulaires"}]
];
var BROCHES = [
 ["gancho",{es:"Gancho",en:"Hook",fr:"Crochet"}],
 ["poste",{es:"Poste",en:"Post",fr:"Tige"}]
];
var EA = {
 forma:{es:"Forma",en:"Shape",fr:"Forme"},
 broche:{es:"Broche",en:"Closure",fr:"Fermoir"},
 brocheL:{es:"broche",en:"closure",fr:"fermoir"}
};
function formaOf(p) { for (var i = 0; i < FORMAS.length; i++) if (FORMAS[i][0] === p.forma) return FORMAS[i]; return FORMAS[0]; }
function brocheOf(p) { for (var i = 0; i < BROCHES.length; i++) if (BROCHES[i][0] === p.broche) return BROCHES[i]; return BROCHES[0]; }
function aretesBaseName(p) { var f = formaOf(p)[0], b = brocheOf(p)[0]; return "aretes" + (f === "redondo" ? "" : "-" + f) + (b === "poste" ? "-poste" : ""); }
function aretesDesc(p) { return t3(formaOf(p)[1]) + " · " + t3(EA.brocheL) + " " + t3(brocheOf(p)[1]).toLowerCase(); }
function lamBase(p) { var m = p.metal === "cobre" ? "cobre-" + (p.op || "criterio") : p.metal; return "/assets/joyeria3d/lamina/base/" + (p.tipo === "aretes" ? aretesBaseName(p) : p.tipo) + "-" + m + ".webp?v=" + LAMV; }
/* anillo: piedra que embona en el asiento del engaste (silueta del hueco, sin halo de papel) */
function lamRingStone(id) { return "/assets/joyeria3d/lamina/st/anillo/" + id + ".webp?v=" + LAMV; }
/* lámina azul: el mismo boceto sin la aguada de acuarela, solo el trazo (un plano por forma) */
function lamPlano(p) { return "/assets/joyeria3d/lamina/plano/" + (p.tipo === "aretes" ? aretesBaseName(p) : p.tipo) + ".webp?v=" + LAMV; }
function lamStone(id) { return "/assets/joyeria3d/lamina/st/" + id + ".webp?v=" + LAMV; }
function deg(r) { return r * 180 / Math.PI; }
/* posiciones en % de la lámina (medidas sobre cada boceto a lápiz y acuarela) */
function lamSlots(tipo, ids) {
 var n = ids.length, out = [];
 if (tipo === "pulsera") {
  ids.forEach(function (id, i) { var a = Math.PI / 2 + (i - (n - 1) / 2) * 0.33, x = 50 + 37 * Math.cos(a), y = 44.5 + 15 * Math.sin(a);
   out.push({ id:id, i:i, k:id + i, x:x, y:y, s:13 * (0.8 + 0.2 * Math.sin(a)), r:deg(Math.atan2(15 * Math.cos(a), -37 * Math.sin(a))) - 180, sy:.82 }); });
 } else if (tipo === "collar") {
  ids.forEach(function (id, i) {
   if (i === 0) { out.push({ id:id, i:i, k:id + i, x:51.7, y:84.6, s:9.6, r:0, sy:1 }); return; }
   var left = i % 2 === 1, k = Math.ceil(i / 2), dx = 10.5 * k, x = left ? 50 - dx : 50 + dx, y = 73.6 - 0.0179 * dx * dx;
   out.push({ id:id, i:i, k:id + i, x:x, y:y, s:7.2, r:deg(Math.atan(-0.0336 * (x - 50))), sy:1, left:left });
  });
 } else if (tipo === "anillo") {
  ids.forEach(function (id, i) {
   if (i === 0) { out.push({ id:id, i:i, k:id + i, x:50.06, y:39.06, s:26.78, r:0, sy:1, ring:1 }); return; }
   var a = Math.PI / 2 + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * 0.36; out.push({ id:id, i:i, k:id + i, x:51 + 31 * Math.cos(a), y:55.5 + 12 * Math.sin(a), s:10, r:deg(Math.atan2(12 * Math.cos(a), -31 * Math.sin(a))) - 180, sy:.85 });
  });
 } else {
  var AR = [[50.8, 20], [76.5, 9], [37.5, 5.8], [68.5, 4.8], [29.5, 4.4]];
  [34.4, 65.4].forEach(function (cx, side) {
   ids.forEach(function (id, i) { out.push({ id:id, i:i, side2:side, k:id + i + "_" + side, x:cx, y:AR[i][0], s:AR[i][1], r:0, sy:1, side:side }); });
  });
 }
 return out;
}
/* rótulos a lápiz: dónde va cada nombre de piedra */
function lamLabels(tipo, slots) {
 var seen = {}, labs = [], nl = 0, nr = 0;
 slots.forEach(function (s, i) {
  if (seen[s.id] || s.side === 0) return; seen[s.id] = 1; var L2;
  if (tipo === "pulsera") L2 = { x:s.x, y:79, al:"c" };
  else if (tipo === "collar") { if (i === 0) L2 = { x:50, y:51, al:"c" }; else { var kk = Math.ceil(i / 2), row = Math.max(0, 2 - kk); L2 = s.left ? { x:27, y:36 + 6.5 * row, al:"l" } : { x:73, y:36 + 6.5 * row, al:"r" }; } }
  else if (tipo === "anillo") L2 = i === 0 ? { x:5, y:16, al:"l" } : { x:s.x, y:79, al:"c" };
  else L2 = { x:79, y:s.y + (s.y > 70 ? 2 : 0), al:"l" };
  L2.sx = s.x; L2.sy = s.y; L2.id = s.id; L2.r = s.s / 2; labs.push(L2);
 });
 /* separa rótulos que chocan */
 if (tipo === "pulsera" || tipo === "anillo") { labs.sort(function (a, b) { return a.x - b.x; }); var minX = 6, gap = 88 / Math.max(1, labs.length);
  labs.forEach(function (l, i) { if (labs.length > 2) l.x = 6 + gap * (i + 0.5); l.y += (i % 2) * 5.5; }); }
 else if (tipo === "aretes") { var g = labs.slice().sort(function (a, b) { return a.y - b.y; }); for (var i = 1; i < g.length; i++) if (g[i].y - g[i - 1].y < 8) g[i].y = g[i - 1].y + 8; }
 return labs;
}
var lamPrev = {};
function lamHTML(p, mini) {
 var ids = p.piedras.slice(0, MAX_PIEDRAS), slots = lamSlots(p.tipo, ids), h = "", now = {}, bsrc = mini ? lamBase(p) : lamPlano(p);
 h += '<img class="lam-base" src="' + bsrc + '" alt="" draggable="false">';
 slots.forEach(function (s) { now[s.k] = 1; var isNew = !mini && !lamPrev[s.k];
  h += '<img class="lam-st' + (s.ring ? " ring" : "") + (isNew ? " drop" : "") + '" data-pi="' + s.i + '"' + (mini ? "" : ' data-side="' + (s.side2 == null ? "" : s.side2) + '"') + ' src="' + (s.ring ? lamRingStone(s.id) : lamStone(s.id)) + '" alt="" draggable="false" style="left:' + s.x.toFixed(2) + '%;top:' + s.y.toFixed(2) + '%;width:' + s.s.toFixed(2) + '%;transform:translate(-50%,-50%) rotate(' + s.r.toFixed(1) + 'deg) scaleY(' + s.sy + ')">';
  /* anillo: las garras quedan abajo y la piedra encima, abarcando todo el asiento (Gitania, 15 dic 2026) */
  if (isNew) h += '<span class="lam-spark" style="left:' + s.x.toFixed(2) + '%;top:' + (s.y - s.s * .25).toFixed(2) + '%"></span>'; });
 if (mini) return h;
 slots.forEach(function (s) { if (s.side2 === 0) return;
  h += '<span role="button" tabindex="0" class="lam-x" data-rm-pi="' + s.i + '" aria-label="' + esc(tr("drag.rm") + " " + t3(PMAP[s.id][1])) + '" title="' + esc(tr("drag.rm") + " " + t3(PMAP[s.id][1])) + '" style="left:' + s.x.toFixed(2) + '%;top:' + s.y.toFixed(2) + '%;--sx:' + s.s.toFixed(2) + '">×</span>'; });
 lamPrev = now;
 var labs = lamLabels(p.tipo, slots), svg = '<svg class="lam-ink" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">';
 /* trazos de construcción */
 svg += '<line x1="50" y1="3" x2="50" y2="88" class="ax"/><line x1="4" y1="50" x2="96" y2="50" class="ax"/>';
 if (p.tipo === "pulsera") svg += '<line x1="11" y1="15" x2="89" y2="15" class="dim"/><line x1="11" y1="12.5" x2="11" y2="17.5" class="dim"/><line x1="89" y1="12.5" x2="89" y2="17.5" class="dim"/>';
 else if (p.tipo === "anillo") svg += '<line x1="91" y1="50" x2="91" y2="73" class="dim"/><line x1="88.5" y1="50" x2="93.5" y2="50" class="dim"/><line x1="88.5" y1="73" x2="93.5" y2="73" class="dim"/><ellipse cx="50.7" cy="40" rx="13.5" ry="10" class="ax"/>';
 else if (p.tipo === "collar") svg += '<line x1="12" y1="16" x2="88" y2="16" class="dim"/><line x1="12" y1="13.5" x2="12" y2="18.5" class="dim"/><line x1="88" y1="13.5" x2="88" y2="18.5" class="dim"/>';
 else svg += '';
 var txt = "";
 labs.forEach(function (l) {
  var ty = l.y - 1.6, dy = l.y > l.sy ? 1 : -1;
  svg += '<path class="lead" d="M' + l.sx.toFixed(1) + " " + (l.sy + dy * l.r * .8).toFixed(1) + " Q" + ((l.sx + l.x) / 2 + 2).toFixed(1) + " " + ((l.sy + ty) / 2).toFixed(1) + " " + (l.al === "r" ? l.x - 1 : l.al === "l" ? l.x + 1 : l.x).toFixed(1) + " " + (ty - 1.8).toFixed(1) + '"/>';
  var rep_ = ids.filter(function (q) { return q === l.id; }).length;
  txt += '<span class="lam-lab ' + l.al + '" style="left:' + l.x.toFixed(1) + '%;top:' + l.y.toFixed(1) + '%">' + esc(t3(PMAP[l.id][1])) + (rep_ > 1 ? ' ×' + rep_ : '') + '</span>';
 });
 svg += "</svg>";
 var dimT = p.tipo === "pulsera" ? '<span class="lam-dim" style="left:50%;top:8.5%">' + esc(t3(LS.measure)) + '</span>'
  : p.tipo === "anillo" ? '<span class="lam-dim v" style="left:93.5%;top:55%">' + esc(t3(LS.measure)) + '</span>'
  : p.tipo === "collar" ? '<span class="lam-dim" style="left:50%;top:9.5%">' + esc(t3(LS.measure)) + '</span>'
  : '<span class="lam-dim" style="left:50%;top:4.2%">' + esc(t3(LS.pair)) + '</span>';
 var metal = p.metal === "cobre" ? (p.op === "criterio" ? t3(METALES[0].n) : t3(METALES[0].n) + " " + t3(opOf(METALES[0], p.op)[1]).toLowerCase()) : metalLabel(p);
 var head = '<span class="lam-head">' + esc(t3(LS.sheet)) + '</span>';
 var empty = ids.length ? "" : '<span class="lam-lab l pick" style="left:6%;top:' + (p.tipo === "collar" ? 40 : 84) + '%">' + esc(t3(LS.pick)) + '</span>';
 var foot = '<div class="lam-foot"><span><b>' + esc(t3(tipoById(p.tipo).n)) + '</b> · ' + esc(metal) + (p.tipo === "aretes" ? ' · ' + esc(t3(formaOf(p)[1])) + '<br>' + esc(t3(EA.brocheL)) + ' ' + esc(t3(brocheOf(p)[1]).toLowerCase()) + ' · ' : '<br>') + esc(t3(LS.intent)) + ': ' + esc(t3(IMAP[p.intencion])) + '</span><span class="sig">' + esc(t3(LS.sig)) + '</span></div>';
 return h + svg + txt + dimT + head + empty;
}
function renderLamina() {
 var el = $("lamina"); if (!el) return;
 el.classList.toggle("t-" + cfg.tipo, true); ["pulsera", "collar", "anillo", "aretes"].forEach(function (t) { el.classList.toggle("t-" + t, t === cfg.tipo); });
 var key = cfg.tipo + "|" + cfg.metal + "|" + cfg.op + "|" + cfg.forma + "|" + cfg.broche;
 if (el.dataset.k !== key) { lamPrev = {}; el.dataset.k = key; el.classList.remove("swap"); void el.offsetWidth; el.classList.add("swap"); }
 el.innerHTML = lamHTML(cfg, false);
 el.setAttribute("aria-label", pieceTitle(cfg));
 var cap = $("lamCap"); if (cap) cap.textContent = t3(LS.cap);
 renderFicha();
}
/* símbolo automático: uno de los símbolos de intención, según la primera piedra elegida.
   Sin piedras, según el metal. La persona no elige la intención. */
var SIMBOLO_PIEDRA = {
 cuarzo:"claridad", "cuarzo-rosa":"amor", amatista:"calma", citrino:"abundancia", calcita:"comienzo",
 agata:"proteccion", cornalina:"comienzo", opalo:"comienzo", cianita:"claridad", coral:"proteccion",
 turquesa:"proteccion", crisocola:"amor", hematita:"proteccion", "ojo-tigre":"claridad", lapislazuli:"claridad",
 jade:"abundancia", "piedra-luna":"calma", mokaita:"comienzo", granate:"amor", arena:"abundancia",
 obsidiana:"claridad", ambar:"amor", venturina:"comienzo", "ojo-gato":"amor", lepidolita:"calma",
 turmalina:"proteccion", aguamarina:"calma"
};
var SIMBOLO_METAL = { cobre:"claridad", plata:"soltar", oro:"abundancia" };
function simboloId(p) {
 if (p.piedras && p.piedras.length) return SIMBOLO_PIEDRA[p.piedras[0]] || "criterio";
 return SIMBOLO_METAL[p.metal] || "criterio";
}
function intentOf(p) { return t3(IMAP[simboloId(p)]); }
var fichaPrev = {};
function renderFicha() {
 var el = $("lamFicha"); if (!el) return;
 var p = cfg, metal = p.metal === "cobre" ? (p.op === "criterio" ? t3(METALES[0].n) : t3(METALES[0].n) + " " + t3(opOf(METALES[0], p.op)[1]).toLowerCase()) : metalLabel(p);
 var pieza = t3(tipoById(p.tipo).n) + (p.tipo === "aretes" ? " · " + aretesDesc(p) : "");
 var st = p.piedras.length ? piedrasTxt(p.piedras) : "<em>" + esc(t3(LS.pick)) + "</em>";
 var rows = [["pieza", t3(LS.piece), esc(pieza)], ["metal", tr("metal"), esc(metal)], ["st", tr("stones"), p.piedras.length ? esc(st) : st], ["int", tr("intent"), esc(intentOf(p))], ["med", t3(MED.k), medidaTxt(p) ? esc(medidaTxt(p)) : "<em>" + esc(t3(MED.falta)) + "</em>"]];
 el.innerHTML = '<p class="lf-t"><span>' + esc(t3(LS.ficha)) + '</span></p>' + rows.map(function (r) { var on = fichaPrev[r[0]] !== undefined && fichaPrev[r[0]] !== r[2]; fichaPrev[r[0]] = r[2]; return '<div class="lf-row"><span class="lf-k">' + esc(r[1]) + '</span><span class="lf-v' + (on ? " on" : "") + '">' + r[2] + '</span></div>'; }).join("") + '<p class="lf-sig"><img class="sig-logo" src="/assets/joyeria3d/logo-g-blanco.webp" alt="Gitania" width="52" height="52">' + esc(t3(LS.sig)) + '</p>';
}
function lamPreload() { TIPOS.forEach(function (t) { ["plata", "oro", "cobre-criterio"].forEach(function (m) { var i = new Image(); i.src = "/assets/joyeria3d/lamina/base/" + t.id + "-" + m + ".webp?v=" + LAMV; }); }); }

/* ---------- render de textos fijos ---------- */
function renderStatic() {
 document.querySelectorAll("[data-s]").forEach(function (el) { var k = el.getAttribute("data-s"); if (S[k]) el.textContent = tr(k); });
 $("bkClose").setAttribute("aria-label", L() === "en" ? "Close" : L() === "fr" ? "Fermer" : "Cerrar");
}

/* ---------- configurador ---------- */
function tipoIcon(id) { return '<img class="tipo-ph" src="/assets/joyeria3d/lamina/base/' + id + '-plata.webp?v=' + LAMV + '" alt="" width="64" height="64" loading="lazy">'; }
function renderCfg() {
 $("optTipo").innerHTML = TIPOS.map(function (t) { return '<button type="button" class="opt" data-tipo="' + t.id + '" aria-pressed="' + (cfg.tipo === t.id) + '">' + tipoIcon(t.id) + '<b>' + esc(t3(t.n)) + '</b></button>'; }).join("");
 $("optMetal").innerHTML = METALES.map(function (m) { var b = basePrice(m.id, m.id === "plata" ? "925" : null); return '<button type="button" class="opt" data-metal="' + m.id + '" aria-pressed="' + (cfg.metal === m.id) + '"><span class="swatch" style="background:' + m.sw + '"></span><b>' + esc(t3(m.n)) + '</b><small>' + esc(t3(m.d)) + '</small><small>' + (b ? tr("from") + " " + money(b) : esc(tr("quote"))) + '</small></button>'; }).join("");
 var m = metalById(cfg.metal);
 $("optMetalOp").innerHTML = m.ops.map(function (o) { return '<button type="button" class="chip" data-op="' + o[0] + '" aria-pressed="' + (cfg.op === o[0]) + '">' + (o[2] ? '<span class="gem" style="display:inline-block;width:12px;height:12px;vertical-align:-1px;margin-right:6px;background:' + o[2] + '"></span>' : "") + esc(t3(o[1])) + (o[3] ? " · " + money(o[3]) : "") + '</button>'; }).join("");
 $("optPiedras").innerHTML = PIEDRAS.map(function (p) { var c = cfg.piedras.filter(function (q) { return q === p[0]; }).length; return '<button type="button" class="stone" data-st="' + p[0] + '" aria-pressed="' + (c > 0) + '" aria-label="' + esc(t3(p[1]) + (c ? " · " + c : "")) + '" title="' + esc(tr("trad") + " " + t3(p[4])) + '"><span class="gem real" style="background-image:url(' + lamStone(p[0]) + ')"></span>' + esc(t3(p[1])) + (c ? '<span class="stone-n" aria-hidden="true">×' + c + '</span>' : "") + '</button>'; }).join("");
 renderPlaced();
 $("stoneCount").textContent = cfg.piedras.length + " / " + MAX_PIEDRAS;
 var ea = $("optAretes");
 if (ea) { ea.hidden = cfg.tipo !== "aretes";
  ea.innerHTML = '<div class="ea-row"><span class="ea-t">' + esc(t3(EA.forma)) + '</span><div class="subopts">' + FORMAS.map(function (f) { return '<button type="button" class="chip" data-forma="' + f[0] + '" aria-pressed="' + (formaOf(cfg)[0] === f[0]) + '">' + esc(t3(f[1])) + '</button>'; }).join("") + '</div></div>'
   + '<div class="ea-row"><span class="ea-t">' + esc(t3(EA.broche)) + '</span><div class="subopts">' + BROCHES.map(function (f) { return '<button type="button" class="chip" data-broche="' + f[0] + '" aria-pressed="' + (brocheOf(cfg)[0] === f[0]) + '">' + esc(t3(f[1])) + '</button>'; }).join("") + '</div></div>'; }
 renderSummary();
}
function pieceTitle(p) { var t = t3(tipoById(p.tipo).n); return p.refName ? t + " · " + tr("inspired").toLowerCase() + " «" + t3(p.refName) + "»" : t + " · " + t3(metalById(p.metal).n); }
function metalLabel(p) { var m = metalById(p.metal), o = opOf(m, p.op); return t3(m.n) + (p.metal === "cobre" ? " · " + t3(o[1]) : " " + o[0]); }
function renderSummary() {
 renderLamina();
 renderMedida();
 $("sumTitle").textContent = (cfg.refName ? tr("inspired") + " «" + t3(cfg.refName) + "»" : t3({pulsera:{es:"Tu",en:"Your",fr:"Ton"},collar:{es:"Tu",en:"Your",fr:"Ton"},anillo:{es:"Tu",en:"Your",fr:"Ta"},aretes:{es:"Tus",en:"Your",fr:"Tes"}}[cfg.tipo]) + " " + t3(tipoById(cfg.tipo).n).toLowerCase());
 /* la lista Metal · Piedras · Intención vive ahora en la ficha de la lámina */
 var pr = priceOf(cfg);
 $("sumPrice").innerHTML = pr == null ? esc(tr("quote")) + '<small>' + esc(tr("gold.note")) + '</small>' : money(pr) + '<small>' + esc(pr >= ENVIO_DESDE ? tr("ship.ok") : tr("ship.zero")) + '</small>';
 $("addCfg").textContent = pr == null ? tr("cfg.addq") : tr("cfg.add");
}
function bindCfg() {
 var mi = $("medida"); if (mi) mi.addEventListener("input", function () { cfg.medida = mi.value.slice(0, 40); renderFicha(); });
 document.getElementById("configura").addEventListener("click", function (e) {
  var b = e.target.closest("button"); if (!b) return;
  if (b.dataset.tipo) { if (cfg.tipo !== b.dataset.tipo) cfg.medida = ""; cfg.tipo = b.dataset.tipo; }
  else if (b.dataset.metal) { cfg.metal = b.dataset.metal; cfg.op = metalById(cfg.metal).def; }
  else if (b.dataset.op) { cfg.op = b.dataset.op; }
  else if (b.dataset.forma) { cfg.forma = b.dataset.forma; }
  else if (b.dataset.broche) { cfg.broche = b.dataset.broche; }
  else if (b.dataset.st) {
   if (dragHecho) { dragHecho = false; return; }
   var id = b.dataset.st;
   if (cfg.piedras.length >= MAX_PIEDRAS) { $("stoneNote").textContent = tr("max"); return; }
   cfg.piedras.push(id); $("stoneNote").textContent = t3(PMAP[id][1]) + " · " + tr("trad").toLowerCase() + " " + t3(PMAP[id][4]) + ".";
  }
  else if (b.id === "addCfg") { addToCart(clonePiece(cfg), b); return; }
  else return;
  renderCfg();
 });
}
function clonePiece(p) { return { tipo:p.tipo, metal:p.metal, op:p.op, piedras:p.piedras.slice(), intencion:simboloId(p), nota:(p.nota || "").trim(), medida:(p.medida || "").trim(), ref:p.ref || null, refName:p.refName || null, img:p.img || null, forma:formaOf(p)[0], broche:brocheOf(p)[0] }; }

/* ---------- catálogo ---------- */
var J = window.GITANIA_JOYAS || [], filtro = "todas";
function pieceFrom(j) {
 var piedras = (j.piedras || []).filter(function (s) { return PMAP[s]; }).slice(0, 3);
 var metal = j.metal === "plata" ? "plata" : "cobre";
 return { tipo:j.tipo, metal:metal, op:metal === "plata" ? "925" : "criterio", piedras:piedras, intencion:"criterio", nota:"", ref:j.id, refName:j.nombre || null, img:"/assets/joyas/" + j.id + "-440.webp" };
}
function autoName(j) {
 var tn = j.tipo === "arte" ? null : tipoById(j.tipo).n, l = L();
 var parts = []; if (j.metal) parts.push(t3(MAT[j.metal])); (j.piedras || []).slice(0, 2).forEach(function (s) { if (PMAP[s]) parts.push(t3(PMAP[s][1])); });
 var amp = l === "es" ? " y " : l === "fr" ? " et " : " and ";
 var joined = parts.length > 1 ? parts.slice(0, -1).join(", ") + amp + parts[parts.length - 1] : (parts[0] || "");
 if (l === "es") return t3(tn) + " de " + joined.toLowerCase();
 if (l === "fr") return t3(tn) + " en " + joined.toLowerCase();
 return joined + " " + t3(tn).toLowerCase();
}
function nameOf(j) { return j.nombre ? t3(j.nombre) : autoName(j); }
function matLine(j) {
 var a = []; if (j.metal) a.push(t3(MAT[j.metal])); (j.piedras || []).forEach(function (s) { if (PMAP[s]) a.push(t3(PMAP[s][1])); else if (MAT[s]) a.push(t3(MAT[s])); }); (j.extras || []).forEach(function (s) { if (MAT[s]) a.push(t3(MAT[s])); });
 return a.join(" · ");
}
function renderFilters() {
 var groups = [["todas", {es:tr("f.all")}]].concat(TIPOS.map(function (t) { return [t.id, t.pl]; })).concat([["arte", ARTE.pl]]);
 $("filters").innerHTML = groups.map(function (g) { var n = g[0] === "todas" ? J.length : J.filter(function (j) { return j.tipo === g[0]; }).length; if (!n) return ""; return '<button type="button" class="chip" role="tab" data-f="' + g[0] + '" aria-pressed="' + (filtro === g[0]) + '">' + esc(g[0] === "todas" ? tr("f.all") : t3(g[1])) + ' · ' + n + '</button>'; }).join("");
}
var libroPag = 0, libroDir = 1;
function libroLista() { return J.filter(function (j) { return filtro === "todas" || j.tipo === filtro; }); }
function libroTextos() {
 var l = L();
 return {
  prev: l === "en" ? "Previous page" : l === "fr" ? "Page précédente" : "Página anterior",
  next: l === "en" ? "Next page" : l === "fr" ? "Page suivante" : "Página siguiente",
  plate: l === "en" ? "Plate" : l === "fr" ? "Planche" : "Lámina",
  hint: l === "en" ? "Turn the page with the buttons, the arrows, or by swiping." : l === "fr" ? "Tourne la page avec les boutons, les flèches ou en glissant." : "Pasa la página con los botones, las flechas o deslizando."
 };
}
function renderGrid() {
 var list = libroLista();
 if (!list.length) { $("grid").innerHTML = ""; return; }
 if (libroPag >= list.length) libroPag = list.length - 1;
 if (libroPag < 0) libroPag = 0;
 var j = list[libroPag], nm = nameOf(j), isArt = j.tipo === "arte", p = isArt ? null : pieceFrom(j), pr = p ? priceOf(p) : null;
 var inCart = cart.some(function (c) { return c.ref === j.id; });
 var tx = (window.GITANIA_TEXTOS || {})[j.id] || "";
 var ui = libroTextos();
 /* el catálogo es solo una referencia de lo que resulta: sin pedir, copiar ni personalizar piezas */
 var n = String(libroPag + 1).padStart(2, "0"), tot = String(list.length).padStart(2, "0");
 $("grid").innerHTML = '<div class="libro" id="libro">'
  + '<div class="libro-escena"><div class="libro-hoja comp-' + (libroPag % 4) + (libroDir < 0 ? " desde-izq" : " desde-der") + '">'
  + '<figure class="libro-foto"><span class="libro-lam">' + esc(ui.plate) + ' ' + n + '</span><img src="/assets/joyas/' + j.id + '-880.webp" alt="' + esc(nm + " · " + matLine(j) + " · Gitania") + '" width="880" height="880" decoding="async"></figure>'
  + '<div class="libro-texto"><p class="libro-kicker">' + esc(isArt ? tr("art") : tr("unica")) + '</p><h3>' + esc(nm) + '</h3><p class="libro-pie">' + esc(matLine(j)) + '</p>'
  + (tx ? '<p class="libro-desc">' + esc(tx) + '</p>' : '')
  + '<p class="libro-folio">' + n + ' <span>/</span> ' + tot + '</p></div>'
  + '</div></div>'
  + '<div class="libro-nav"><button type="button" class="libro-paso" data-libro="-1"' + (libroPag === 0 ? " disabled" : "") + '>' + esc(ui.prev) + '</button>'
  + '<p class="libro-hint">' + esc(ui.hint) + '</p>'
  + '<button type="button" class="libro-paso" data-libro="1"' + (libroPag === list.length - 1 ? " disabled" : "") + '>' + esc(ui.next) + '</button></div>'
  + '</div>';
 bindLibro();
}
function libroIr(d) {
 var list = libroLista();
 var next = libroPag + d;
 if (next < 0 || next >= list.length) return;
 libroDir = d; libroPag = next; renderGrid();
}
function bindLibro() {
 var libro = $("libro"); if (!libro) return;
 libro.querySelectorAll("[data-libro]").forEach(function (b) { b.addEventListener("click", function () { libroIr(+b.dataset.libro); }); });
 var x0 = null;
 libro.addEventListener("pointerdown", function (e) { x0 = e.clientX; });
 libro.addEventListener("pointerup", function (e) {
  if (x0 == null) return;
  var dx = e.clientX - x0; x0 = null;
  if (Math.abs(dx) < 48) return;
  libroIr(dx < 0 ? 1 : -1);
 });
}
document.addEventListener("keydown", function (e) {
 var libro = document.getElementById("libro"); if (!libro) return;
 var r = libro.getBoundingClientRect();
 if (r.bottom < 0 || r.top > window.innerHeight) return;
 if (e.key === "ArrowRight") libroIr(1);
 if (e.key === "ArrowLeft") libroIr(-1);
});

function bindCat() {
 $("filters").addEventListener("click", function (e) { var b = e.target.closest("[data-f]"); if (!b) return; filtro = b.dataset.f; libroPag = 0; libroDir = 1; renderFilters(); renderGrid(); });
 $("grid").addEventListener("click", function (e) {
  var b = e.target.closest("button"); if (!b) return;
  var id = b.dataset.want || b.dataset.edit, j = J.filter(function (x) { return x.id === id; })[0]; if (!j) return;
  if (b.dataset.want) { addToCart(pieceFrom(j), b); renderGrid(); }
  else { var p = pieceFrom(j); cfg = clonePiece(p); if (!cfg.piedras.length) cfg.piedras = []; renderCfg(); document.getElementById("configura").scrollIntoView({ behavior: "smooth" }); }
 });
}

/* ---------- canastita ---------- */
function total() { var s = 0, q = false; cart.forEach(function (p) { var v = priceOf(p); if (v == null) q = true; else s += v; }); return { s: s, quote: q }; }
function addToCart(p, btn) {
 p.uid = Date.now().toString(36) + Math.random().toString(36).slice(2, 6); cart.push(p); save(); renderCart(true);
 if (btn && btn.id === "addCfg") { btn.textContent = tr("cfg.added"); setTimeout(function () { renderSummary(); }, 1400); }
}
/* «3 × Amatista, 1 × Cuarzo rosa»: cantidades por tipo, en el orden en que aparecen */
function piedrasTxt(ids) {
 var orden = [], cuenta = {};
 ids.forEach(function (id) { if (!PMAP[id]) return; if (!cuenta[id]) { cuenta[id] = 0; orden.push(id); } cuenta[id]++; });
 var rep = orden.some(function (id) { return cuenta[id] > 1; });
 return orden.map(function (id) { return (rep ? cuenta[id] + " × " : "") + t3(PMAP[id][1]); }).join(", ");
}
function posicionesTxt(ids) { return ids.map(function (id, i) { return (i + 1) + " " + t3(PMAP[id][1]); }).join(", "); }
function itemDesc(p) { var st = p.piedras.length ? piedrasTxt(p.piedras) : tr("nostones"); return metalLabel(p) + (p.tipo === "aretes" ? " · " + aretesDesc(p) : "") + " · " + st + " · " + tr("intent") + ": " + intentOf(p) + (medidaTxt(p) ? " · " + t3(MED.k) + ": " + medidaTxt(p) : ""); }
function miniSvg(p) { return '<span class="mini lam-mini">' + lamHTML(p, true) + '</span>'; }
/* envío por tabulador (assets/envios): null si todavía no se puede cobrar, false si se cotiza por WhatsApp */
function envioCalc() { var E = window.GitaniaEnvios; if (!E) return null; var T = total(); return E.calcular(T.quote ? null : T.s); }
function renderCart(bump) {
 var T = total(), n = cart.length;
 var EV = envioCalc(), envioOk = EV && EV.estado === "ok", envioSuma = envioOk ? EV.precio : 0;
 if (window.GitaniaEnvios) window.GitaniaEnvios.setSubtotal(T.quote ? null : T.s);
 ["bkN", "bkN2"].forEach(function (id) { $(id).textContent = n; });
 var tt = T.quote ? (T.s ? moneyBk(T.s) + " + " + tr("quote").toLowerCase() : tr("quote")) : moneyBk(T.s);
 var tg = (!T.quote && envioOk) ? moneyBk(T.s + envioSuma) : tt;
 $("bkTot").textContent = tg; $("bkTot2").textContent = n ? tg : "$0 MXN";
 var bm = document.querySelector(".bk-moneda"); if (bm) bm.dataset.totalMxn = n && !T.quote ? String(envioOk ? T.s + envioSuma : T.s) : "";
 $("bkShip").textContent = !n ? tr("ship.zero") : !EV || EV.estado === "cargando" || EV.estado === "pide_cp" || EV.estado === "cp_invalido" ? tr("ship.calc") : EV.cotizar ? tr("ship.wa") : tr("ship.line") + ": " + (EV.incluido ? tr("ship.incl") : moneyBk(EV.precio)) + (EV.zonaNombre ? " · " + EV.zonaNombre : "");
 var dz = $("bkDesg");
 if (dz) { dz.hidden = !(n && envioOk && !T.quote); if (!dz.hidden) dz.innerHTML = '<div><span>' + esc(tr("ship.pieces")) + '</span><span>' + moneyBk(T.s) + '</span></div><div><span>' + esc(tr("ship.line")) + '</span><span>' + (EV.incluido ? esc(tr("ship.incl")) : moneyBk(EV.precio)) + '</span></div>'; }
 var ez = $("envZona"); if (ez) ez.hidden = !n;
 $("bkList").innerHTML = n ? cart.map(function (p) { var v = priceOf(p); return '<li>' + (p.img ? '<img src="' + esc(p.img) + '" alt="" width="52" height="52">' : miniSvg(p)) + '<div class="nm">' + esc(pieceTitle(p)) + '<small>' + esc(itemDesc(p)) + '</small></div><div class="rt">' + (v == null ? esc(tr("quote")) : moneyBk(v)) + '<button type="button" class="rm" data-rm="' + p.uid + '">' + esc(tr("bk.rm")) + '</button></div></li>'; }).join("") : '<li class="empty">' + esc(tr("bk.empty")) + '</li>';
 var fo = document.querySelector(".bk-foot"); if (fo) fo.classList.toggle("form-abierto", !$("envio").hidden);
 $("bkPay").disabled = !n; $("bkPay").textContent = T.quote ? tr("bk.quote") : tr("bk.pay");
 $("envGo").textContent = T.quote || (EV && EV.cotizar) ? tr("env.goq") : tr("env.go");
 $("envFine").textContent = T.quote ? tr("gold.note") : tr("env.fine");
 if (!n) $("envio").hidden = true;
 var t3b = $("bkTot3"); if (t3b) t3b.textContent = n ? tg : "$0 MXN";
 if (bump) { document.querySelectorAll(".bk-ico").forEach(function (el) { el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); }); var tb = $("bkTot"); tb.classList.remove("bump"); void tb.offsetWidth; tb.classList.add("bump"); }
}
function orderText(d) {
 var T = total(), EV = envioCalc(), lines = cart.map(function (p, i) { var v = priceOf(p); return (i + 1) + ". " + pieceTitle(p) + ", " + itemDesc(p) + (p.piedras.length > 1 ? " (" + tr("pos.lbl") + ": " + posicionesTxt(p.piedras) + ")" : "") + (p.nota ? ", Nota: " + p.nota : "") + ", " + (v == null ? "cotización" : money(v)); });
 var s = "Hola Gitania, quiero esta joya de Gitania:\n" + lines.join("\n") + "\nTotal: " + (T.quote ? (T.s ? money(T.s) + " + oro por cotizar" : "oro por cotizar") : money(T.s));
 if (EV && EV.estado === "ok") s += "\nEnvío (" + (EV.servicio === "expres" ? "exprés" : "estándar") + ", " + EV.paisNombre + "): " + (EV.incluido ? "incluido" : money(EV.precio)) + "\nTotal con envío: " + money(T.s + EV.precio);
 else if (EV && EV.cotizar) s += "\nEnvío a " + EV.paisNombre + (EV.cp ? ", CP " + EV.cp : "") + ": por cotizar";
 if (d) s += "\n\nDatos de envío:\n- Recibe: " + d.nombre + "\n- Teléfono: " + d.telefono + "\n- Dirección: " + d.calle + ", col. " + d.colonia + ", CP " + d.cp + ", " + d.ciudad + ", " + d.estado + (d.paisNombre ? ", " + d.paisNombre : "") + (d.referencias ? "\n- Referencias: " + d.referencias : "");
 return s;
}
function waUrl(msg) { return "https://wa.me/" + WA + "?text=" + encodeURIComponent(msg); }
/* celular y tableta: la canastita se vuelve una hoja de alto completo con encabezado fijo,
   contenido que se desplaza solo y un pie fijo con el total y el botón de pago */
function armarHoja() {
 var body = $("bkBody"); if (!body || body.querySelector(".bk-scroll")) return;
 var scroll = document.createElement("div"); scroll.className = "bk-scroll";
 var foot = document.createElement("div"); foot.className = "bk-foot";
 var mover = Array.prototype.filter.call(body.children, function (el) { return !el.classList.contains("bk-head"); });
 mover.forEach(function (el) { scroll.appendChild(el); });
 var tot = document.createElement("p"); tot.className = "bk-foot-total";
 tot.innerHTML = '<span data-s="bk.total">' + esc(tr("bk.total")) + '</span> <b id="bkTot3"></b>';
 foot.appendChild(tot); foot.appendChild(scroll.querySelector("#bkPay"));
 /* en celular el botón de Mercado Pago pasa al pie fijo; en escritorio se queda dentro del formulario */
 var go = scroll.querySelector("#envGo"), mqPie = window.matchMedia("(max-width:1100px)");
 function acomodarGo() { if (!go) return; if (mqPie.matches) { if (go.parentNode !== foot) { go.setAttribute("form", "envio"); foot.appendChild(go); } } else { var fm = scroll.querySelector("#envio"); if (go.parentNode !== fm) { go.removeAttribute("form"); fm.insertBefore(go, scroll.querySelector("#envFine")); } } }
 acomodarGo(); if (mqPie.addEventListener) mqPie.addEventListener("change", acomodarGo); else if (mqPie.addListener) mqPie.addListener(acomodarGo);
 body.appendChild(scroll); body.appendChild(foot);
}
function bindCart() {
 armarHoja();
 if (window.GitaniaEnvios) window.GitaniaEnvios.onChange(function () { renderCart(false); });
 document.addEventListener("gitania:moneda", function () { renderCart(false); });
 $("bkList").addEventListener("click", function (e) { var b = e.target.closest("[data-rm]"); if (!b) return; cart = cart.filter(function (p) { return p.uid !== b.dataset.rm; }); save(); renderCart(true); renderGrid(); });
 $("bkPay").addEventListener("click", function () { if (!cart.length) return; var f = $("envio"); f.hidden = false; var fo = document.querySelector(".bk-foot"); if (fo) fo.classList.add("form-abierto"); var first = f.querySelector("input:not([value])"); setTimeout(function () { (f.elements.nombre.value ? f.elements.telefono : f.elements.nombre).focus({ preventScroll: false }); }, 60); });
 $("bkBar").addEventListener("click", function () { $("basket").classList.add("open"); $("bkBar").setAttribute("aria-expanded", "true"); });
 $("bkClose").addEventListener("click", function () { $("basket").classList.remove("open"); $("bkBar").setAttribute("aria-expanded", "false"); });
 var f = $("envio"), err = $("envErr"), busy = false;
 try { var sv = JSON.parse(sessionStorage.getItem("gitania_envio") || "{}"); Object.keys(sv).forEach(function (k) { if (f.elements[k]) f.elements[k].value = sv[k]; }); } catch (e) {}
 f.addEventListener("input", function (e) { if (e.target.name) e.target.removeAttribute("aria-invalid"); err.textContent = ""; try { sessionStorage.setItem("gitania_envio", JSON.stringify(data())); } catch (x) {} });
 function data() { var d = {}; ["nombre", "telefono", "calle", "colonia", "cp", "ciudad", "estado", "referencias"].forEach(function (k) { d[k] = (f.elements[k].value || "").replace(/\s+/g, " ").trim(); }); return d; }
 f.addEventListener("submit", function (e) {
  e.preventDefault(); if (busy || !cart.length) return;
  var d = data(), bad = [];
  var EPI = window.GitaniaEnvios ? window.GitaniaEnvios.pais() : null;
  function chk(k, ok) { if (!ok) { bad.push(f.querySelector('[name="' + k + '"]').closest("label").querySelector("span").textContent.replace(/ \(.*\)$/, "").toLowerCase()); f.elements[k].setAttribute("aria-invalid", "true"); } }
  chk("nombre", d.nombre.length >= 3); chk("telefono", EPI && EPI.codigo !== "MX" ? (d.telefono.replace(/\D/g, "").length >= 7 && d.telefono.replace(/\D/g, "").length <= 15) : d.telefono.replace(/\D/g, "").length >= 10); chk("calle", d.calle.length >= 3); chk("colonia", d.colonia.length >= 2);
  chk("cp", EPI && EPI.codigo !== "MX" ? window.GitaniaEnvios.cpOk() : /^\d{5}$/.test(d.cp)); chk("ciudad", d.ciudad.length >= 2); chk("estado", d.estado.length >= 2);
  if (bad.length) { err.textContent = tr("env.check") + bad.join(", ") + "."; var b1 = f.querySelector('[aria-invalid="true"]'); if (b1) b1.focus(); return; }
  var envSel = window.GitaniaEnvios ? window.GitaniaEnvios.estado() : null;
  if (envSel && EPI) { d.pais = envSel.pais; d.paisNombre = EPI.nombre.es; d.cp = envSel.cp || d.cp; }
  var T = total(), msg = orderText(d), EV = envioCalc();
  if (EV && EV.cotizar) { window.open(window.GitaniaEnvios.waUrl(msg), "_blank", "noopener"); err.textContent = tr("env.sent"); return; }
  if (!T.quote && !(EV && EV.estado === "ok")) { err.textContent = tr("ship.need"); var zc = document.querySelector("#envZona .envz-cp"); if (zc) zc.focus(); return; }
  if (T.quote) { window.open(waUrl(msg.replace("quiero esta joya", "quiero cotizar esta joya")), "_blank", "noopener"); err.textContent = tr("env.sent"); return; }
  busy = true; var go = $("envGo"), lab = go.textContent; go.textContent = tr("env.opening"); go.disabled = true;
  var body = { tipo: "joyeria", piezas: cart.map(function (p) { return { pieza: p.tipo, metal: { id: p.metal, op: p.op }, piedras: p.piedras, intencion: p.intencion, medida: medidaTxt(p), nota: (medidaTxt(p) ? "Medida: " + medidaTxt(p) + (p.nota ? ". " : "") : "") + (p.nota || ""), ref: p.ref || "" }; }), envio: d, total: T.s, idioma: L(), envio_tarifa: EV ? { pais: EV.pais, cp: EV.cp, servicio: EV.servicio, zona: EV.zona, precio: EV.precio, incluido: EV.incluido } : null, total_con_envio: EV && EV.estado === "ok" ? T.s + EV.precio : T.s };
  fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
   .then(function (r) { return r.json().then(function (x) { if (!r.ok || !x.init_point) { var er = new Error(x.error || "error"); er.status = r.status; throw er; } return x; }); })
   .then(function (x) { window.location.href = x.init_point; })
   .catch(function () { busy = false; go.textContent = lab; go.disabled = false; err.innerHTML = tr("env.fallback").replace("{u}", esc(waUrl(msg))); });
 });
 var q = new URLSearchParams(location.search).get("pago");
 if (q === "ok" || q === "proceso" || q === "error") { var st = $("bkStatus"); st.hidden = false; st.textContent = tr("pay." + q); if (q === "ok") { cart = []; save(); } $("basket").classList.add("open"); }
}

/* ---------- cielo: estrellas nítidas a resolución real ---------- */
function sky() {
 if (document.documentElement.classList.contains("g3d")) { var sk = document.querySelector(".sky"); if (sk) sk.style.display = "none"; return; }
 var c = $("stars"), x = c.getContext("2d"), REDUCE = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches, st = [], W, H, dpr;
 function rnd(s) { var v = Math.sin(s * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
 function size() { dpr = Math.min(window.devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); st = []; var n = Math.round(W * H / 2600); for (var i = 0; i < n; i++) { var r = rnd(i + 5); st.push({ x: rnd(i + 1) * W, y: rnd(i + 3) * H, r: 0.35 + r * r * 1.15, a: 0.25 + rnd(i + 9) * 0.65, c: r > 0.93 ? "255,226,160" : r > 0.8 ? "190,240,235" : "255,250,240", tw: rnd(i + 17) * 6.28 }); } draw(0); }
 function draw(t) { x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H); for (var i = 0; i < st.length; i++) { var s = st[i], a = s.a * (REDUCE ? 1 : 0.78 + 0.22 * Math.sin(t / 1400 + s.tw)); x.fillStyle = "rgba(" + s.c + "," + a.toFixed(3) + ")"; x.beginPath(); x.arc(s.x, s.y, s.r, 0, 6.2832); x.fill(); } }
 size(); addEventListener("resize", size);
 if (!REDUCE) { var last = 0; (function loop(t) { if (t - last > 120) { draw(t); last = t; } requestAnimationFrame(loop); })(0); }
}


/* ---------- arrastrar y soltar piedras (ratón, lápiz y dedo) · repetir la misma piedra ---------- */
var dragHecho = false;
function renderPlaced() {
 var box = $("placedList"); if (!box) return;
 if (!cfg.piedras.length) { box.innerHTML = ""; box.hidden = true; return; }
 box.hidden = false;
 box.innerHTML = '<span class="pl-t">' + esc(tr("drag.placed")) + '</span>' + cfg.piedras.map(function (id, i) {
  return '<span class="pl-chip"><span class="gem real" style="background-image:url(' + lamStone(id) + ')"></span><span class="pl-n">' + (i + 1) + '</span>' + esc(t3(PMAP[id][1]))
   + '<button type="button" class="pl-x" data-rm-pi="' + i + '" aria-label="' + esc(tr("drag.rm") + " " + t3(PMAP[id][1]) + " " + (i + 1)) + '">×</button></span>';
 }).join("");
}
function quitarPiedra(i) {
 if (i < 0 || i >= cfg.piedras.length) return;
 var id = cfg.piedras.splice(i, 1)[0];
 renderCfg();
 $("stoneNote").textContent = t3(PMAP[id][1]) + " · " + tr("drag.removed") + ".";
}
function agregarPiedra(id, at) {
 if (!PMAP[id]) return false;
 if (cfg.piedras.length >= MAX_PIEDRAS) { $("stoneNote").textContent = tr("max"); return false; }
 if (at == null || at < 0 || at > cfg.piedras.length) cfg.piedras.push(id); else cfg.piedras.splice(at, 0, id);
 renderCfg();
 $("stoneNote").textContent = t3(PMAP[id][1]) + " · " + tr("drag.added") + " · " + tr("trad").toLowerCase() + " " + t3(PMAP[id][4]) + ".";
 return true;
}
function bindDrag() {
 var note = $("stoneNote");
 if (note && !$("placedList")) { var ul = document.createElement("div"); ul.id = "placedList"; ul.className = "placed"; ul.hidden = true; note.parentNode.insertBefore(ul, note.nextSibling); renderPlaced(); }
 /* quitar con la × (en el dibujo o en la lista) */
 document.getElementById("configura").addEventListener("click", function (e) {
  var x = e.target.closest("[data-rm-pi]"); if (!x) return;
  if (rmHecho) { rmHecho = false; return; }
  e.preventDefault(); e.stopPropagation(); quitarPiedra(+x.dataset.rmPi);
 });

 var D = null, ghost = null, holdT = 0;
 function lamina() { return $("lamina"); }
 function dentro(el, x, y, m) { var r = el.getBoundingClientRect(); m = m || 0; return x >= r.left - m && x <= r.right + m && y >= r.top - m && y <= r.bottom + m; }
 /* posición de cada piedra colocada, en píxeles de pantalla */
 function centros() {
  var out = [], lam = lamina();
  lam.querySelectorAll(".lam-st[data-pi]").forEach(function (im) {
   if (im.dataset.side === "0") return;
   var r = im.getBoundingClientRect(); out.push({ i: +im.dataset.pi, x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width });
  });
  return out;
 }
 function cercana(x, y, radio) {
  var best = null, bd = Infinity;
  centros().forEach(function (c) { var d = Math.hypot(c.x - x, c.y - y); if (d < bd) { bd = d; best = c; } });
  if (!best) return null;
  return bd <= Math.max(radio, best.w * 1.1) ? best : null;
 }
 function crearGhost(src, size) {
  ghost = document.createElement("img"); ghost.className = "drag-ghost"; ghost.src = src; ghost.alt = ""; ghost.draggable = false;
  ghost.style.width = size + "px"; document.body.appendChild(ghost);
 }
 function moverGhost(x, y) { if (ghost) ghost.style.transform = "translate(" + x + "px," + y + "px) translate(-50%,-50%)"; }
 function limpiar() {
  clearTimeout(holdT); holdT = 0;
  if (ghost) { ghost.remove(); ghost = null; }
  var lam = lamina(); if (lam) { lam.classList.remove("drop-ok", "drop-no"); lam.querySelectorAll(".lam-st.destino").forEach(function (el) { el.classList.remove("destino"); }); }
  document.body.classList.remove("arrastrando");
  if (D && D.el) D.el.classList.remove("dragging-src");
  if (D && D.srcImg) D.srcImg.forEach(function (im) { im.classList.remove("dragging-src"); });
 }
 function empezar() {
  if (!D || D.activo) return;
  D.activo = true;
  var size = Math.max(34, Math.min(72, (lamina().getBoundingClientRect().width || 300) * 0.13));
  crearGhost(lamStone(D.id), size); moverGhost(D.x, D.y);
  document.body.classList.add("arrastrando");
  if (D.tipo === "paleta" && D.el) D.el.classList.add("dragging-src");
  if (D.tipo === "puesta") { D.srcImg = Array.prototype.slice.call(lamina().querySelectorAll('.lam-st[data-pi="' + D.i + '"]')); D.srcImg.forEach(function (im) { im.classList.add("dragging-src"); }); }
  if (navigator.vibrate && D.pointerType === "touch") { try { navigator.vibrate(12); } catch (e) {} }
 }
 function marcarDestino(x, y) {
  var lam = lamina(), sobre = dentro(lam, x, y, 0);
  lam.classList.toggle("drop-ok", sobre && (D.tipo === "puesta" || cfg.piedras.length < MAX_PIEDRAS));
  lam.classList.toggle("drop-no", sobre && D.tipo === "paleta" && cfg.piedras.length >= MAX_PIEDRAS);
  lam.querySelectorAll(".lam-st.destino").forEach(function (el) { el.classList.remove("destino"); });
  if (sobre) { var c = cercana(x, y, 0); if (c && !(D.tipo === "puesta" && c.i === D.i)) lam.querySelectorAll('.lam-st[data-pi="' + c.i + '"]').forEach(function (el) { el.classList.add("destino"); }); }
 }

 document.addEventListener("pointerdown", function (e) {
  if (e.button != null && e.button !== 0) return;
  if (e.target.closest && e.target.closest("[data-rm-pi]")) return;
  var pal = e.target.closest ? e.target.closest("#optPiedras .stone") : null;
  var puesta = !pal && e.target.closest ? e.target.closest("#lamina .lam-st[data-pi]") : null;
  if (!pal && !puesta) return;
  if (D) { limpiar(); D = null; }
  dragHecho = false;
  if (pal) D = { tipo: "paleta", id: pal.dataset.st, el: pal };
  else { var i = +puesta.dataset.pi; D = { tipo: "puesta", i: i, id: cfg.piedras[i], el: null }; }
  D.pid = e.pointerId; D.x0 = D.x = e.clientX; D.y0 = D.y = e.clientY; D.pointerType = e.pointerType; D.activo = false;
  if (e.pointerType !== "mouse") {
   /* dedo: mantener un momento para arrastrar; si se desliza antes, es desplazamiento de la página */
   holdT = setTimeout(function () { if (D && !D.activo) empezar(); }, 170);
  }
 }, true);

 document.addEventListener("pointermove", function (e) {
  if (!D || e.pointerId !== D.pid) return;
  D.x = e.clientX; D.y = e.clientY;
  var dist = Math.hypot(D.x - D.x0, D.y - D.y0);
  if (!D.activo) {
   if (D.pointerType === "mouse") { if (dist > 5) empezar(); else return; }
   else { if (dist > 9) { limpiar(); D = null; } return; }
  }
  if (e.cancelable) e.preventDefault();
  moverGhost(D.x, D.y);
  marcarDestino(D.x, D.y);
 }, { passive: false });

 /* mientras se arrastra con el dedo, la página no se desplaza */
 document.addEventListener("touchmove", function (e) { if (D && D.activo && e.cancelable) e.preventDefault(); }, { passive: false });

 function soltar(e, cancelado) {
  if (!D || e.pointerId !== D.pid) return;
  var d = D, x = e.clientX, y = e.clientY;
  limpiar(); D = null;
  if (!d.activo) return;
  dragHecho = true; setTimeout(function () { dragHecho = false; }, 400);
  if (cancelado) return;
  var lam = lamina(), sobre = dentro(lam, x, y, 0);
  if (d.tipo === "paleta") {
   if (!sobre) return;
   var c = cercana(x, y, 0);
   agregarPiedra(d.id, c ? c.i : null);
  } else {
   if (!sobre) { quitarPiedra(d.i); return; }
   var t = cercana(x, y, 0);
   if (!t || t.i === d.i) return;
   var arr = cfg.piedras, tmp = arr[d.i]; arr[d.i] = arr[t.i]; arr[t.i] = tmp;
   renderCfg();
   $("stoneNote").textContent = t3(PMAP[tmp][1]) + " · " + tr("drag.moved") + ".";
  }
 }
 document.addEventListener("pointerup", function (e) { soltar(e, false); }, true);
 document.addEventListener("pointercancel", function (e) { soltar(e, true); }, true);
 document.addEventListener("dragstart", function (e) { if (e.target.closest && e.target.closest("#optPiedras .stone, #lamina .lam-st")) e.preventDefault(); });
}


 /* la × del dibujo: respuesta directa al toque o al clic del ratón */
 var xTap = null, rmHecho = false;
 document.addEventListener("pointerdown", function (e) { var x = e.target.closest && e.target.closest("#lamina .lam-x"); xTap = x ? { x: x, cx: e.clientX, cy: e.clientY, id: e.pointerId } : null; }, true);
 document.addEventListener("pointerup", function (e) {
  if (!xTap || xTap.id !== e.pointerId) return;
  var x = xTap.x; xTap = null;
  if (Math.hypot(e.clientX - x.cx, e.clientY - x.cy) > 8 || !x.isConnected) return;
  quitarPiedra(+x.dataset.rmPi);
  rmHecho = true; setTimeout(function () { rmHecho = false; }, 500);
 }, true);
 document.addEventListener("keydown", function (e) { var x = e.target.closest && e.target.closest("#lamina .lam-x"); if (x && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); quitarPiedra(+x.dataset.rmPi); } });

function renderAll() { renderStatic(); document.querySelector('[data-s="hero.cta2"]').textContent = tr('hero.cta2') + ' · ' + J.length; renderCfg(); renderFilters(); renderGrid(); renderCart(false); }
document.addEventListener("gitania:lang", function () { renderAll(); });
sky(); bindCfg(); bindDrag(); bindCat(); bindCart(); renderAll(); setTimeout(lamPreload, 1200);
})();

/* celular: el fondo opaco detrás de la vista previa solo aparece cuando queda fija bajo el encabezado */
(function () {
 var st = document.querySelector("#configura .lam-stick"); if (!st) return;
 var tick = false;
 function upd() { tick = false; if (getComputedStyle(st).display === "contents") { st.classList.remove("is-stuck"); return; }
  var top = parseFloat(getComputedStyle(st).top) || 0;
  st.classList.toggle("is-stuck", st.getBoundingClientRect().top <= top + 0.5); }
 function pedir() { if (!tick) { tick = true; requestAnimationFrame(upd); } }
 addEventListener("scroll", pedir, { passive: true }); addEventListener("resize", pedir); upd();
})();
