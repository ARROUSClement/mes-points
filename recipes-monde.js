/* Recettes du monde pour UNE personne. Mêmes règles que recipes.js : poids crus/secs
   sauf mention « cuit », valeurs pour 100 g, sel, poivre et eau non listés. */
(function () {
  'use strict';
  var FL = 'Fruits et légumes', FR = 'Frais', EP = 'Épicerie', BP = 'Boucherie et poisson', BO = 'Boulangerie', SU = 'Surgelés';
  // clé: [nom, rayon, kcal, sucres, saturés, protéines, fibres, z]
  var I = {
    // Identiques à recipes.js
    citron: ['Citrons', FL, 29, 2.5, 0, 1, 2.8, 1],
    tomate: ['Tomates', FL, 18, 2.6, 0, 0.9, 1.2, 1],
    champignon: ['Champignons de Paris', FL, 25, 1.7, 0.1, 2.8, 1.2, 1],
    courgette: ['Courgettes', FL, 17, 2.2, 0.1, 1.2, 1.1, 1],
    carotte: ['Carottes', FL, 38, 5, 0, 0.8, 2.8, 1],
    oignon: ['Oignons', FL, 40, 5, 0, 1.1, 1.7, 1],
    ail: ['Ail', FL, 130, 1.5, 0.1, 6, 3, 1],
    poivron: ['Poivrons', FL, 28, 4.2, 0, 1, 2, 1],
    concombre: ['Concombre', FL, 14, 1.7, 0, 0.7, 0.6, 1],
    salade: ['Salade verte', FL, 15, 0.8, 0, 1.3, 1.5, 1],
    epinard: ['Épinards frais', FL, 23, 0.4, 0.1, 2.9, 2.2, 1],
    avocat: ['Avocat', FL, 160, 0.7, 2.2, 2, 6.7, 0],
    pdt: ['Pommes de terre', FL, 80, 0.8, 0, 2, 2, 0],
    patate: ['Patates douces', FL, 86, 4.2, 0, 1.6, 3, 0],
    haricotV: ['Haricots verts surgelés', SU, 30, 1.5, 0.1, 1.9, 3.2, 1],
    oeuf: ['Oeufs', FR, 140, 0.3, 2.8, 12.5, 0, 0],
    lait: ['Lait demi-écrémé', FR, 46, 4.8, 1, 3.3, 0, 0],
    skyr: ['Skyr nature', FR, 60, 4, 0.1, 10.5, 0, 0],
    yaourt: ['Yaourt nature', FR, 60, 4.7, 1, 4, 0, 0],
    frais: ['Fromage frais à tartiner', FR, 240, 3.5, 15, 6, 0, 0],
    beurre: ['Beurre', FR, 745, 0.6, 54, 0.7, 0, 0],
    creme: ['Crème légère 15 %', FR, 165, 4, 10, 2.8, 0, 0],
    emmental: ['Emmental râpé', FR, 370, 0.5, 18, 28, 0, 0],
    mozza: ['Mozzarella', FR, 245, 1, 12.5, 18, 0, 0],
    tofu: ['Tofu ferme', FR, 135, 0.6, 1.3, 14, 1, 0],
    poulet: ['Blanc de poulet cru', BP, 110, 0, 0.4, 23.5, 0, 0],
    boeufH: ['Boeuf haché 5 % cru', BP, 127, 0, 2.2, 21, 0, 0],
    steak: ['Rumsteck cru', BP, 125, 0, 1.6, 22, 0, 0],
    porc: ['Filet mignon de porc cru', BP, 120, 0, 1.3, 21.5, 0, 0],
    saumon: ['Pavé de saumon cru', BP, 200, 0, 2.7, 20, 0, 0],
    cabillaud: ['Dos de cabillaud cru', BP, 78, 0, 0.1, 18, 0, 0],
    crevette: ['Crevettes cuites décortiquées', BP, 95, 0, 0.2, 21.5, 0, 0],
    pain: ['Pain complet', BO, 245, 3, 0.4, 9, 7, 0],
    wrap: ['Tortillas de blé', BO, 310, 3, 2, 8, 3, 0],
    avoine: ["Flocons d'avoine", EP, 370, 1, 1.3, 13, 10, 0],
    riz: ['Riz basmati cru', EP, 350, 0.3, 0.2, 8, 1.3, 0],
    chiche: ['Pois chiches cuits (conserve égouttée)', EP, 130, 0.5, 0.3, 7, 6, 0],
    rouge: ['Haricots rouges cuits (conserve égouttée)', EP, 110, 1, 0.1, 8, 7, 0],
    mais: ['Maïs doux cuit (conserve égouttée)', EP, 90, 5, 0.3, 3, 2.5, 0],
    concassee: ['Tomates concassées en conserve', EP, 24, 3.7, 0, 1.2, 1.3, 1],
    coco: ['Lait de coco', EP, 180, 2, 16, 1.7, 0, 0],
    huile: ["Huile d'olive", EP, 900, 0, 14, 0, 0, 0],
    moutarde: ['Moutarde', EP, 150, 2, 0.6, 7, 4, 0],
    soja: ['Sauce soja', EP, 60, 2, 0, 8, 0, 0],
    miel: ['Miel', EP, 325, 80, 0, 0.4, 0, 0],
    amande: ['Amandes', EP, 610, 4.5, 4, 21, 12, 0],
    noix: ['Noix', EP, 680, 3, 6.5, 15, 6.7, 0],
    cannelle: ['Cannelle moulue', EP, 260, 2, 0.3, 4, 50, 0],
    curry: ['Curry en poudre', EP, 330, 3, 1.6, 14, 50, 0],
    cumin: ['Cumin moulu', EP, 400, 2, 1.5, 18, 10, 0],
    herbes: ['Herbes de Provence', EP, 270, 4, 2.5, 9, 40, 0],
    // Propres aux recettes du monde
    orange: ['Oranges', FL, 47, 8.5, 0, 0.9, 2.2, 1],
    mangue: ['Mangues', FL, 62, 13, 0.1, 0.7, 1.7, 1],
    citronV: ['Citrons verts', FL, 29, 1.7, 0, 0.7, 2.8, 1],
    aubergine: ['Aubergines', FL, 25, 2.7, 0, 0.9, 3, 1],
    chou: ['Chou blanc', FL, 28, 3.3, 0, 1.3, 2.5, 1],
    germe: ['Pousses de haricot mungo', FL, 28, 2, 0, 3, 1.5, 1],
    gingembre: ['Gingembre frais', FL, 60, 1.7, 0.2, 1.8, 2, 1],
    coriandre: ['Coriandre fraîche', FL, 25, 0.9, 0, 2.5, 2.8, 1],
    menthe: ['Menthe fraîche', FL, 45, 1, 0.1, 3.8, 5, 1],
    persil: ['Persil', FL, 40, 1, 0, 3, 3.5, 1],
    petitPois: ['Petits pois surgelés', SU, 75, 4, 0.1, 5.4, 5.3, 0],
    edamame: ['Edamames décortiqués surgelés', SU, 125, 2.2, 0.8, 12, 5, 0],
    grec: ['Yaourt grec', FR, 120, 4, 6, 5, 0, 0],
    ricotta: ['Ricotta', FR, 150, 3.5, 7, 9, 0, 0],
    halloumi: ['Halloumi', FR, 320, 2, 16, 22, 0, 0],
    jambonCru: ['Jambon cru', FR, 230, 0.2, 4.5, 27, 0, 0],
    pizza: ['Pâte à pizza', FR, 265, 2, 0.6, 7.5, 2.5, 0],
    gnocchi: ['Gnocchis de pommes de terre', FR, 165, 0.8, 0.3, 4, 2, 0],
    pita: ['Pains pita', BO, 265, 2.5, 0.2, 9, 3, 0],
    bun: ['Pains à burger', BO, 275, 6, 0.7, 9, 3, 0],
    tortMais: ['Tortillas de maïs', BO, 220, 2, 0.5, 5.5, 5, 0],
    rizRond: ['Riz rond cru', EP, 350, 0.3, 0.2, 7, 1, 0],
    semoule: ['Semoule de couscous sèche', EP, 355, 1.5, 0.3, 12.5, 4, 0],
    boulgour: ['Boulgour cru', EP, 345, 1, 0.3, 12, 10, 0],
    nouilleRiz: ['Nouilles de riz sèches', EP, 355, 0.1, 0.2, 6.5, 1.5, 0],
    nouilleBle: ['Nouilles chinoises sèches', EP, 355, 2, 0.5, 13, 3, 0],
    galette: ['Galettes de riz pour rouleaux', EP, 340, 1, 0.1, 5, 1.5, 0],
    farine: ['Farine de blé', EP, 350, 1, 0.2, 10, 3.5, 0],
    olive: ['Olives noires', EP, 170, 0.3, 2.2, 1.3, 4, 0],
    tahini: ['Purée de sésame (tahini)', EP, 630, 0.5, 8.5, 20, 9, 0],
    sesame: ['Graines de sésame', EP, 600, 0.5, 7, 20, 11, 0],
    cacahuete: ['Cacahuètes non salées', EP, 610, 5, 7.5, 26, 8, 0],
    pcacahuete: ['Beurre de cacahuète sans sucres ajoutés', EP, 610, 5, 8, 26, 7, 0],
    cocoRapee: ['Noix de coco râpée', EP, 660, 7, 57, 6, 15, 0],
    datte: ['Dattes séchées', EP, 285, 64, 0.1, 2.2, 7.5, 0],
    huileSesame: ['Huile de sésame', EP, 900, 0, 15, 0, 0, 0],
    nuocmam: ['Sauce nuoc-mâm', EP, 60, 5, 0, 9, 0, 0],
    curryRouge: ['Pâte de curry rouge', EP, 120, 6, 0.6, 2.5, 4, 0],
    miso: ['Pâte de miso', EP, 190, 6, 1, 12, 5, 0],
    harissa: ['Harissa', EP, 70, 4, 0.4, 3, 4, 0],
    bouillon: ['Bouillon de légumes en cube', EP, 250, 5, 8, 10, 2, 0],
    paprika: ['Paprika moulu', EP, 330, 10, 2, 14, 35, 0],
    ras: ['Ras el-hanout', EP, 330, 3, 1.5, 12, 28, 0]
  };
  function R(id, n, t, veg, min, ing, st) {
    return {
      id: 'r-mo-' + id, n: n, t: t, veg: !!veg, min: min, st: st,
      ing: Object.keys(ing).map(function (key) {
        var x = I[key];
        return { n: x[0], g: ing[key], k: x[2], s: x[3], a: x[4], p: x[5], f: x[6], z: x[7], r: x[1] };
      })
    };
  }
  var P = 'petit-dej', M = 'repas', C = 'collation';

  (window.RECIPES = window.RECIPES || []).push(
    /* ---------- Petits-déjeuners ---------- */
    R('shakshuka', 'Chakchouka aux oeufs', P, 1, 25, { oeuf: 120, concassee: 250, poivron: 120, oignon: 50, huile: 7, cumin: 1, pain: 50 }, [
      "Fais revenir l'oignon et le poivron émincés dans l'huile 8 min avec le cumin.",
      "Ajoute les tomates et laisse mijoter 8 min.",
      "Casse les oeufs dans la sauce, couvre et cuis 7 à 8 min, jusqu'à ce qu'ils soient bien pris. Sers avec le pain."]),
    R('oeufs-rancheros', 'Oeufs à la mexicaine et haricots rouges', P, 1, 15, { tortMais: 60, oeuf: 120, rouge: 80, tomate: 120, avocat: 40, huile: 4, coriandre: 5, citronV: 10 }, [
      "Mélange la tomate en petits dés, la coriandre et le citron vert.",
      "Réchauffe les haricots rincés, puis les tortillas à la poêle, 30 s par face.",
      "Cuis les oeufs au plat à couvert dans l'huile, jusqu'à ce qu'ils soient bien pris.",
      "Garnis les tortillas de haricots, d'oeufs, de tomate et d'avocat."]),
    R('riz-coco-mangue', 'Riz au lait de coco et mangue', P, 1, 35, { rizRond: 45, lait: 200, coco: 30, mangue: 150, miel: 5 }, [
      "Cuis le riz dans le lait à feu très doux 25 à 30 min, en remuant souvent.",
      "Ajoute le lait de coco et le miel, puis chauffe 2 min.",
      "Sers tiède avec la mangue en dés."]),
    R('yaourt-grec-orange', "Yaourt grec, orange, noix et miel", P, 1, 5, { grec: 150, orange: 150, avoine: 30, noix: 10, miel: 8 }, [
      "Mélange le yaourt et les flocons d'avoine.",
      "Ajoute l'orange pelée en morceaux, les noix concassées et le miel."]),
    R('pain-tomate-jambon', "Pain à la tomate et jambon cru", P, 0, 10, { pain: 90, tomate: 150, jambonCru: 35, huile: 6, ail: 2 }, [
      "Fais griller le pain, puis frotte-le avec l'ail.",
      "Râpe la tomate, étale-la sur le pain et ajoute l'huile.",
      "Termine avec le jambon."]),
    R('petit-dej-japonais', 'Petit-déjeuner japonais au saumon', P, 0, 20, { riz: 45, saumon: 80, miso: 12, epinard: 60, concombre: 80, soja: 5 }, [
      "Fais cuire le riz selon le paquet.",
      "Cuis le saumon à la poêle antiadhésive 4 min par face, jusqu'à ce que la chair soit opaque et se détache.",
      "Fais tomber les épinards 2 min dans 250 ml d'eau chaude. Hors du feu, délaye le miso.",
      "Sers la soupe avec le riz, le saumon, le concombre et la sauce soja."]),

    /* ---------- Repas ---------- */
    R('tajine-poulet', 'Tajine de poulet aux olives et au citron', M, 0, 40, { poulet: 150, semoule: 60, carotte: 200, oignon: 80, olive: 25, citron: 30, huile: 8, ras: 2 }, [
      "Dore l'oignon et le poulet en morceaux dans l'huile 6 min avec le ras el-hanout.",
      "Ajoute les carottes en rondelles, le citron en tranches et 200 ml d'eau. Couvre et laisse mijoter 25 min.",
      "Ajoute les olives et vérifie que le poulet n'est plus rosé à coeur.",
      "Sers avec la semoule gonflée à l'eau bouillante."]),
    R('couscous-kefta', 'Couscous aux boulettes de boeuf', M, 0, 35, { boeufH: 125, semoule: 55, courgette: 150, carotte: 120, chiche: 80, concassee: 100, huile: 5, ras: 2, coriandre: 5 }, [
      "Mélange le boeuf, la coriandre et la moitié des épices, puis forme de petites boulettes.",
      "Dore-les dans l'huile 5 min. Ajoute les légumes en morceaux, les tomates, le reste d'épices et 250 ml d'eau.",
      "Laisse mijoter 20 min, en ajoutant les pois chiches à mi-cuisson. Les boulettes doivent être cuites à coeur.",
      "Sers avec la semoule gonflée à l'eau bouillante."]),
    R('taboule-poulet', 'Taboulé libanais et poulet au citron', M, 0, 25, { boulgour: 60, poulet: 140, tomate: 200, concombre: 100, persil: 30, menthe: 10, citron: 30, huile: 12 }, [
      "Fais cuire le boulgour selon le paquet, égoutte-le et laisse tiédir.",
      "Cuis le poulet en lanières dans un tiers de l'huile 8 à 10 min, jusqu'à ce qu'il ne soit plus rosé à coeur.",
      "Mélange le boulgour, les herbes hachées, la tomate et le concombre en dés, le citron et le reste d'huile.",
      "Sers avec le poulet."]),
    R('pita-chawarma', 'Pita de poulet façon chawarma', M, 0, 20, { poulet: 140, pita: 100, yaourt: 60, tahini: 10, salade: 40, tomate: 100, concombre: 80, huile: 6, paprika: 1, cumin: 1, citron: 10 }, [
      "Enrobe le poulet en lanières d'huile, de paprika et de cumin.",
      "Cuis-le à la poêle 8 à 10 min, jusqu'à ce qu'il ne soit plus rosé à coeur.",
      "Mélange le yaourt, le tahini et le citron.",
      "Garnis les pitas chaudes de poulet, de crudités et de sauce."]),
    R('poulet-beurre', "Poulet à l'indienne, sauce tomate crémeuse", M, 0, 30, { poulet: 150, riz: 60, concassee: 200, creme: 40, oignon: 60, beurre: 8, ail: 4, gingembre: 5, curry: 3 }, [
      "Fais cuire le riz selon le paquet.",
      "Fais revenir l'oignon, l'ail et le gingembre dans le beurre 4 min. Ajoute le poulet en dés et le curry, puis dore 5 min.",
      "Ajoute les tomates et laisse mijoter 12 min. Vérifie que le poulet n'est plus rosé à coeur.",
      "Ajoute la crème, chauffe 1 min et sers avec le riz."]),
    R('pad-thai', 'Nouilles sautées thaïes aux crevettes', M, 0, 20, { nouilleRiz: 65, crevette: 120, oeuf: 60, germe: 120, carotte: 80, cacahuete: 12, nuocmam: 12, miel: 5, citronV: 20, huile: 7 }, [
      "Réhydrate les nouilles selon le paquet, puis égoutte.",
      "Fais sauter la carotte râpée et les pousses de haricot dans l'huile 5 min, jusqu'à ce qu'elles soient bien chaudes.",
      "Ajoute l'oeuf battu et remue jusqu'à ce qu'il soit pris.",
      "Ajoute les nouilles, les crevettes, le nuoc-mâm et le miel. Chauffe 3 min, puis ajoute le citron vert et les cacahuètes."]),
    R('curry-rouge-boeuf', 'Curry rouge de boeuf aux haricots verts', M, 0, 25, { steak: 130, riz: 60, coco: 70, curryRouge: 15, haricotV: 150, poivron: 100, nuocmam: 5, citronV: 10 }, [
      "Fais cuire le riz selon le paquet.",
      "Chauffe la pâte de curry avec le lait de coco 2 min. Ajoute 100 ml d'eau, les haricots verts et le poivron, puis cuis 10 min.",
      "Ajoute le boeuf en fines lanières et cuis 4 min.",
      "Termine avec le nuoc-mâm et le citron vert, puis sers avec le riz."]),
    R('bo-bun', 'Bol vietnamien au boeuf', M, 0, 25, { nouilleRiz: 60, steak: 130, carotte: 100, concombre: 100, salade: 50, menthe: 5, cacahuete: 12, nuocmam: 15, citronV: 20, miel: 5, huile: 8, ail: 3 }, [
      "Fais cuire les nouilles selon le paquet, puis rince-les à l'eau froide.",
      "Mélange le nuoc-mâm, le citron vert, le miel et 30 ml d'eau.",
      "Saisis le boeuf en lanières et l'ail dans l'huile, 3 à 4 min à feu vif.",
      "Dresse les nouilles, les crudités, la menthe et le boeuf. Ajoute la sauce et les cacahuètes."]),
    R('rouleaux-printemps', 'Rouleaux de printemps aux crevettes', M, 0, 30, { galette: 50, nouilleRiz: 40, crevette: 120, carotte: 100, salade: 50, menthe: 8, pcacahuete: 20, soja: 10, citronV: 10 }, [
      "Fais cuire les nouilles selon le paquet, puis rince-les à l'eau froide.",
      "Trempe chaque galette quelques secondes dans l'eau tiède. Garnis de nouilles, crevettes, carotte râpée, salade et menthe, puis roule serré.",
      "Mélange le beurre de cacahuète, la sauce soja, le citron vert et un peu d'eau chaude pour la sauce."]),
    R('saumon-teriyaki', 'Bol de saumon laqué, riz et edamames', M, 0, 25, { saumon: 120, riz: 60, edamame: 60, concombre: 100, carotte: 60, soja: 15, miel: 8, sesame: 4 }, [
      "Fais cuire le riz selon le paquet et les edamames 5 min à l'eau bouillante.",
      "Cuis le saumon à la poêle antiadhésive 4 à 5 min par face, jusqu'à ce que la chair soit opaque et se détache.",
      "Ajoute la sauce soja et le miel, puis nappe le poisson 1 min.",
      "Sers sur le riz avec les légumes et le sésame."]),
    R('oyakodon', "Bol de riz japonais au poulet et à l'oeuf", M, 0, 25, { poulet: 120, oeuf: 120, riz: 65, oignon: 120, epinard: 80, soja: 18, miel: 5 }, [
      "Fais cuire le riz selon le paquet.",
      "Fais mijoter l'oignon émincé 5 min avec la sauce soja, le miel et 100 ml d'eau. Ajoute le poulet en petits dés et cuis 8 min, jusqu'à ce qu'il ne soit plus rosé à coeur.",
      "Ajoute les épinards et les oeufs battus. Couvre et cuis 4 min, jusqu'à ce que les oeufs soient bien pris.",
      "Sers sur le riz."]),
    R('bibimbap', 'Bol coréen au boeuf et aux légumes', M, 0, 30, { riz: 60, boeufH: 110, oeuf: 60, carotte: 100, epinard: 120, germe: 80, soja: 15, huileSesame: 8, harissa: 8 }, [
      "Fais cuire le riz selon le paquet.",
      "Fais sauter la carotte râpée, les pousses de haricot et les épinards dans la moitié de l'huile 5 min, puis réserve.",
      "Cuis le boeuf dans le reste d'huile en l'émiettant, jusqu'à ce qu'il ne soit plus rosé. Ajoute la sauce soja.",
      "Cuis l'oeuf au plat à couvert jusqu'à ce qu'il soit bien pris. Dresse le tout sur le riz avec la harissa."]),
    R('tacos-poisson', 'Tacos de cabillaud, chou et mangue', M, 0, 20, { tortMais: 100, cabillaud: 160, chou: 100, mangue: 80, avocat: 50, yaourt: 40, citronV: 20, huile: 8, paprika: 1, coriandre: 5 }, [
      "Mélange le chou finement émincé avec le yaourt et le citron vert.",
      "Enrobe le poisson de paprika et cuis-le dans l'huile 3 à 4 min par face, jusqu'à ce que la chair soit opaque et se détache.",
      "Réchauffe les tortillas, puis garnis de chou, poisson, mangue, avocat et coriandre."]),
    R('bol-burrito', 'Bol mexicain au boeuf et haricots rouges', M, 0, 25, { riz: 50, boeufH: 120, rouge: 100, mais: 40, tomate: 150, avocat: 50, oignon: 50, citronV: 15, huile: 4, cumin: 1, paprika: 1 }, [
      "Fais cuire le riz selon le paquet.",
      "Fais revenir l'oignon dans l'huile 4 min. Ajoute le boeuf et les épices, puis cuis en l'émiettant jusqu'à ce qu'il ne soit plus rosé.",
      "Ajoute les haricots rincés et le maïs, puis chauffe 3 min.",
      "Sers sur le riz avec la tomate, l'avocat et le citron vert."]),
    R('burger-maison', 'Burger maison et pommes de terre au four', M, 0, 40, { bun: 75, boeufH: 125, emmental: 15, pdt: 180, salade: 40, tomate: 80, oignon: 30, moutarde: 5, huile: 7, paprika: 1 }, [
      "Coupe les pommes de terre en bâtonnets, enrobe-les d'huile et de paprika, puis rôtis-les 30 min à 210 °C.",
      "Façonne un steak avec le boeuf et cuis-le à la poêle 4 à 5 min par face, jusqu'à ce qu'il soit cuit à coeur. Ajoute l'emmental en fin de cuisson.",
      "Fais griller le pain, puis garnis de moutarde, steak, tomate, oignon et salade."]),
    R('paella', 'Paella express poulet et crevettes', M, 0, 35, { rizRond: 65, poulet: 90, crevette: 80, petitPois: 60, poivron: 120, concassee: 120, huile: 8, bouillon: 3, paprika: 1, citron: 20 }, [
      "Dore le poulet en dés et le poivron dans l'huile 6 min.",
      "Ajoute le riz, le paprika, les tomates, le bouillon et 250 ml d'eau. Laisse cuire 18 min à feu doux.",
      "Ajoute les petits pois et les crevettes, puis cuis 5 min.",
      "Vérifie que le poulet n'est plus rosé à coeur et sers avec le citron."]),
    R('souvlaki', 'Brochettes de porc à la grecque et tzatziki', M, 0, 25, { porc: 150, pita: 80, grec: 80, concombre: 150, tomate: 150, huile: 6, citron: 20, ail: 2, herbes: 1 }, [
      "Enrobe le porc en dés d'huile, d'herbes et de la moitié du citron, puis enfile-le sur des brochettes.",
      "Cuis 10 à 12 min à la poêle en tournant, jusqu'à ce que la viande soit cuite à coeur.",
      "Râpe la moitié du concombre, presse-le et mélange-le au yaourt avec l'ail et le reste de citron.",
      "Sers avec la pita chaude, la tomate et le reste de concombre."]),

    R('pizza-legumes', 'Pizza maison aux légumes grillés', M, 1, 30, { pizza: 145, concassee: 80, mozza: 60, champignon: 100, poivron: 80, olive: 15, salade: 60, herbes: 1 }, [
      "Fais revenir les champignons et le poivron émincés 6 min à la poêle antiadhésive.",
      "Étale la pâte, puis ajoute les tomates égouttées, les légumes, la mozzarella, les olives et les herbes.",
      "Cuis 12 à 15 min à 230 °C, jusqu'à ce que la pâte soit dorée. Sers avec la salade."]),
    R('risotto-champignons', 'Risotto aux champignons et petits pois', M, 1, 35, { rizRond: 75, champignon: 200, petitPois: 80, oignon: 50, frais: 25, huile: 8, bouillon: 4 }, [
      "Dore l'oignon et les champignons émincés dans l'huile 7 min.",
      "Ajoute le riz et remue 1 min. Verse le bouillon délayé dans 350 ml d'eau chaude, une louche à la fois, pendant 18 à 20 min.",
      "Ajoute les petits pois pour les 5 dernières minutes.",
      "Hors du feu, incorpore le fromage frais."]),
    R('gnocchis-aubergine', 'Gnocchis à la tomate, aubergine et ricotta', M, 1, 30, { gnocchi: 200, aubergine: 200, concassee: 200, ricotta: 60, huile: 10, ail: 4, herbes: 1 }, [
      "Fais dorer l'aubergine en petits dés dans l'huile 12 min, jusqu'à ce qu'elle soit fondante.",
      "Ajoute l'ail, les tomates et les herbes, puis laisse mijoter 10 min.",
      "Cuis les gnocchis selon le paquet, mélange-les à la sauce et ajoute la ricotta."]),
    R('falafels-pita', 'Falafels au four en pita', M, 1, 40, { chiche: 150, farine: 15, oignon: 40, persil: 10, cumin: 2, pita: 70, yaourt: 50, tahini: 10, tomate: 100, salade: 40, huile: 8, citron: 10 }, [
      "Mixe grossièrement les pois chiches bien égouttés, l'oignon, le persil, le cumin et la farine. Forme de petites galettes.",
      "Badigeonne-les d'huile et cuis 25 min à 200 °C, en les retournant à mi-cuisson.",
      "Mélange le yaourt, le tahini et le citron.",
      "Garnis la pita de falafels, de crudités et de sauce."]),
    R('chana-masala', 'Curry indien de pois chiches', M, 1, 30, { chiche: 180, riz: 50, concassee: 250, oignon: 80, yaourt: 50, ail: 4, gingembre: 5, huile: 8, curry: 3, cumin: 1, coriandre: 5 }, [
      "Fais cuire le riz selon le paquet.",
      "Fais revenir l'oignon, l'ail, le gingembre et les épices dans l'huile 5 min.",
      "Ajoute les tomates et les pois chiches rincés, puis laisse mijoter 15 min.",
      "Sers avec le riz, le yaourt et la coriandre."]),
    R('tofu-epinards', "Tofu aux épinards à l'indienne", M, 1, 25, { tofu: 150, epinard: 250, riz: 60, creme: 30, oignon: 60, ail: 4, gingembre: 5, huile: 8, curry: 3 }, [
      "Fais cuire le riz selon le paquet.",
      "Dore le tofu en dés dans la moitié de l'huile 6 min, puis réserve.",
      "Fais revenir l'oignon, l'ail, le gingembre et le curry dans le reste d'huile 4 min. Ajoute les épinards et cuis 5 min.",
      "Ajoute la crème et le tofu, chauffe 2 min et sers avec le riz."]),
    R('curry-patate-coco', 'Curry coco de patate douce et pois chiches', M, 1, 30, { patate: 200, chiche: 100, coco: 60, haricotV: 100, riz: 35, oignon: 50, huile: 4, curry: 3, gingembre: 5, citronV: 15 }, [
      "Fais cuire le riz selon le paquet.",
      "Fais revenir l'oignon, le gingembre et le curry dans l'huile 4 min.",
      "Ajoute la patate douce en petits dés, les haricots verts, le lait de coco et 200 ml d'eau. Laisse mijoter 15 min.",
      "Ajoute les pois chiches rincés, chauffe 3 min, puis termine avec le citron vert."]),
    R('ramen-miso', "Soupe de nouilles au miso, tofu et oeuf", M, 1, 25, { nouilleBle: 70, tofu: 100, oeuf: 60, miso: 20, champignon: 120, epinard: 80, carotte: 60, gingembre: 5, sesame: 5 }, [
      "Cuis l'oeuf 10 min dans l'eau bouillante, puis écale-le.",
      "Fais mijoter les champignons, la carotte en fines rondelles, le gingembre et le tofu en dés 8 min dans 450 ml d'eau.",
      "Ajoute les nouilles et cuis-les selon le paquet, avec les épinards pour les 2 dernières minutes.",
      "Hors du feu, délaye le miso. Ajoute l'oeuf et le sésame."]),
    R('quesadillas', 'Quesadillas aux haricots rouges et poivrons', M, 1, 20, { wrap: 110, rouge: 100, emmental: 35, poivron: 120, mais: 30, tomate: 150, cumin: 1, coriandre: 5, citronV: 10 }, [
      "Cuis le poivron émincé 7 min à la poêle antiadhésive avec le cumin.",
      "Écrase grossièrement les haricots rincés. Étale-les sur les tortillas avec le poivron, le maïs et l'emmental, puis plie.",
      "Dore 3 min par face, jusqu'à ce que le fromage soit fondu.",
      "Sers avec la tomate en dés, le citron vert et la coriandre."]),
    R('halloumi-boulgour', 'Halloumi grillé, aubergine et boulgour', M, 1, 30, { halloumi: 60, boulgour: 65, aubergine: 250, tomate: 150, menthe: 8, huile: 10, citron: 20 }, [
      "Enrobe l'aubergine en dés d'huile et rôtis-la 25 min à 210 °C.",
      "Fais cuire le boulgour selon le paquet, puis mélange-le avec la tomate, la menthe et le citron.",
      "Dore le halloumi en tranches 2 min par face à la poêle antiadhésive.",
      "Sers le tout ensemble."]),

    /* ---------- Collations ---------- */
    R('dattes-amandes', 'Dattes fourrées aux amandes', C, 1, 5, { datte: 35, amande: 10 }, [
      "Ouvre les dattes et retire les noyaux.",
      "Glisse les amandes à l'intérieur."]),
    R('tzatziki-pita', 'Tzatziki, bâtonnets de légumes et pita', C, 1, 10, { grec: 70, concombre: 120, carotte: 80, pita: 25, ail: 1, menthe: 3, citron: 5 }, [
      "Râpe la moitié du concombre, presse-le et mélange-le au yaourt avec l'ail, la menthe et le citron.",
      "Sers avec le reste de concombre et la carotte en bâtonnets, et la pita grillée."]),
    R('edamames-sesame', 'Edamames au sésame', C, 1, 10, { edamame: 100, sesame: 3, soja: 5, citronV: 5 }, [
      "Cuis les edamames 5 min à l'eau bouillante, puis égoutte.",
      "Assaisonne de sauce soja, de citron vert et de sésame."]),
    R('skyr-mangue-coco', 'Skyr, mangue et noix de coco', C, 1, 5, { skyr: 120, mangue: 130, cocoRapee: 6, citronV: 5 }, [
      "Coupe la mangue en dés et ajoute le citron vert.",
      "Dépose sur le skyr et parsème de noix de coco."]),
    R('bruschetta-tomate', "Bruschetta à la tomate et à l'ail", C, 1, 10, { pain: 45, tomate: 120, huile: 4, ail: 2, herbes: 0.5 }, [
      "Fais griller le pain et frotte-le avec l'ail.",
      "Mélange la tomate en dés, l'huile et les herbes, puis dépose sur le pain."]),
    R('guacamole-poivron', 'Guacamole et bâtonnets de poivron', C, 1, 10, { avocat: 70, tomate: 50, poivron: 120, citronV: 10, coriandre: 3 }, [
      "Écrase l'avocat avec le citron vert, la tomate en petits dés et la coriandre.",
      "Sers avec le poivron en bâtonnets."]),
    R('orange-cannelle', "Orange à la cannelle et aux noix", C, 1, 5, { orange: 180, noix: 12, miel: 4, cannelle: 0.5, menthe: 2 }, [
      "Pèle l'orange et coupe-la en rondelles.",
      "Ajoute le miel, la cannelle, les noix concassées et la menthe."])
  );
})();
