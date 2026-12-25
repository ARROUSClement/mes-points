/* Recettes pour UNE personne. Chaque ingrédient est défini une seule fois
   (nom, rayon, valeurs pour 100 g) afin que la liste de courses fusionne bien.
   Poids crus/secs sauf mention « cuit » dans le nom. Sel, poivre et eau non listés. */
(function () {
  'use strict';
  var FL = 'Fruits et légumes', FR = 'Frais', EP = 'Épicerie', BP = 'Boucherie et poisson', BO = 'Boulangerie', SU = 'Surgelés';
  // clé: [nom, rayon, kcal, sucres, saturés, protéines, fibres, z]
  var I = {
    pomme: ['Pommes', FL, 53, 11, 0, 0.3, 2, 1],
    banane: ['Bananes', FL, 90, 16, 0.1, 1.1, 2.5, 1],
    poire: ['Poires', FL, 55, 10, 0, 0.4, 3, 1],
    kiwi: ['Kiwis', FL, 60, 9, 0, 1.1, 2.5, 1],
    framboise: ['Framboises', FL, 45, 4.5, 0, 1.3, 6.5, 1],
    fraise: ['Fraises', FL, 33, 5, 0, 0.7, 2, 1],
    citron: ['Citrons', FL, 29, 2.5, 0, 1, 2.8, 1],
    tomate: ['Tomates', FL, 18, 2.6, 0, 0.9, 1.2, 1],
    champignon: ['Champignons de Paris', FL, 25, 1.7, 0.1, 2.8, 1.2, 1],
    courgette: ['Courgettes', FL, 17, 2.2, 0.1, 1.2, 1.1, 1],
    carotte: ['Carottes', FL, 38, 5, 0, 0.8, 2.8, 1],
    oignon: ['Oignons', FL, 40, 5, 0, 1.1, 1.7, 1],
    ail: ['Ail', FL, 130, 1.5, 0.1, 6, 3, 1],
    poivron: ['Poivrons', FL, 28, 4.2, 0, 1, 2, 1],
    brocoli: ['Brocoli', FL, 34, 1.7, 0.1, 2.8, 2.6, 1],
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
    blanc: ['Fromage blanc 3 %', FR, 75, 3.8, 2, 7.5, 0, 0],
    yaourt: ['Yaourt nature', FR, 60, 4.7, 1, 4, 0, 0],
    frais: ['Fromage frais à tartiner', FR, 240, 3.5, 15, 6, 0, 0],
    beurre: ['Beurre', FR, 745, 0.6, 54, 0.7, 0, 0],
    creme: ['Crème légère 15 %', FR, 165, 4, 10, 2.8, 0, 0],
    emmental: ['Emmental râpé', FR, 370, 0.5, 18, 28, 0, 0],
    parmesan: ['Parmesan', FR, 400, 0, 18.5, 34, 0, 0],
    mozza: ['Mozzarella', FR, 245, 1, 12.5, 18, 0, 0],
    feta: ['Feta', FR, 270, 1, 15.5, 16, 0, 0],
    chevre: ['Bûche de chèvre', FR, 290, 1, 16.5, 18.5, 0, 0],
    houmous: ['Houmous', FR, 300, 1, 2.8, 7, 5, 0],
    tofu: ['Tofu ferme', FR, 135, 0.6, 1.3, 14, 1, 0],
    saumonF: ['Saumon fumé', FR, 180, 0.5, 2, 22, 0, 0],
    poulet: ['Blanc de poulet cru', BP, 110, 0, 0.4, 23.5, 0, 0],
    dinde: ['Escalope de dinde crue', BP, 107, 0, 0.4, 24, 0, 0],
    boeufH: ['Boeuf haché 5 % cru', BP, 127, 0, 2.2, 21, 0, 0],
    steak: ['Rumsteck cru', BP, 125, 0, 1.6, 22, 0, 0],
    porc: ['Filet mignon de porc cru', BP, 120, 0, 1.3, 21.5, 0, 0],
    saumon: ['Pavé de saumon cru', BP, 200, 0, 2.7, 20, 0, 0],
    cabillaud: ['Dos de cabillaud cru', BP, 78, 0, 0.1, 18, 0, 0],
    crevette: ['Crevettes cuites décortiquées', BP, 95, 0, 0.2, 21.5, 0, 0],
    pain: ['Pain complet', BO, 245, 3, 0.4, 9, 7, 0],
    wrap: ['Tortillas de blé', BO, 310, 3, 2, 8, 3, 0],
    avoine: ["Flocons d'avoine", EP, 370, 1, 1.3, 13, 10, 0],
    muesli: ['Muesli sans sucres ajoutés', EP, 370, 13, 1.5, 10, 9, 0],
    pates: ['Pâtes sèches', EP, 355, 3, 0.3, 12.5, 3, 0],
    riz: ['Riz basmati cru', EP, 350, 0.3, 0.2, 8, 1.3, 0],
    quinoa: ['Quinoa cru', EP, 365, 3, 0.7, 14, 7, 0],
    corail: ['Lentilles corail sèches', EP, 345, 2, 0.3, 25, 11, 0],
    lentille: ['Lentilles vertes cuites (conserve égouttée)', EP, 105, 0.6, 0.1, 8, 5, 0],
    chiche: ['Pois chiches cuits (conserve égouttée)', EP, 130, 0.5, 0.3, 7, 6, 0],
    rouge: ['Haricots rouges cuits (conserve égouttée)', EP, 110, 1, 0.1, 8, 7, 0],
    mais: ['Maïs doux cuit (conserve égouttée)', EP, 90, 5, 0.3, 3, 2.5, 0],
    concassee: ['Tomates concassées en conserve', EP, 24, 3.7, 0, 1.2, 1.3, 1],
    thon: ['Thon au naturel égoutté', EP, 110, 0, 0.3, 25.5, 0, 0],
    coco: ['Lait de coco', EP, 180, 2, 16, 1.7, 0, 0],
    huile: ["Huile d'olive", EP, 900, 0, 14, 0, 0, 0],
    vinaigre: ['Vinaigre de vin', EP, 20, 0.5, 0, 0, 0, 0],
    moutarde: ['Moutarde', EP, 150, 2, 0.6, 7, 4, 0],
    soja: ['Sauce soja', EP, 60, 2, 0, 8, 0, 0],
    miel: ['Miel', EP, 325, 80, 0, 0.4, 0, 0],
    confiture: ['Confiture', EP, 245, 58, 0, 0.4, 1, 0],
    choco: ['Chocolat noir 70 %', EP, 575, 28, 25, 8.5, 11, 0],
    amande: ['Amandes', EP, 610, 4.5, 4, 21, 12, 0],
    noix: ['Noix', EP, 680, 3, 6.5, 15, 6.7, 0],
    noisette: ['Noisettes', EP, 650, 4.5, 4.5, 15, 10, 0],
    cannelle: ['Cannelle moulue', EP, 260, 2, 0.3, 4, 50, 0],
    curry: ['Curry en poudre', EP, 330, 3, 1.6, 14, 50, 0],
    cumin: ['Cumin moulu', EP, 400, 2, 1.5, 18, 10, 0],
    herbes: ['Herbes de Provence', EP, 270, 4, 2.5, 9, 40, 0]
  };
  function R(id, n, t, veg, min, ing, st) {
    return {
      id: 'r-' + id, n: n, t: t, veg: !!veg, min: min, st: st,
      ing: Object.keys(ing).map(function (key) {
        var x = I[key];
        return { n: x[0], g: ing[key], k: x[2], s: x[3], a: x[4], p: x[5], f: x[6], z: x[7], r: x[1] };
      })
    };
  }
  var P = 'petit-dej', M = 'repas', C = 'collation';

  window.RECIPES = [
    /* ---------- Petits-déjeuners ---------- */
    R('porridge-pomme', 'Porridge pomme-cannelle', P, 1, 10, { avoine: 50, lait: 200, pomme: 150, noix: 10, cannelle: 1 }, [
      "Fais cuire les flocons dans le lait à feu doux 5 min en remuant.",
      "Ajoute la pomme en dés et la cannelle, poursuis 2 min.",
      "Parsème de noix concassées."]),
    R('skyr-framboises', 'Bol de skyr, framboises et muesli', P, 1, 5, { skyr: 200, framboise: 125, muesli: 40 }, [
      "Verse le skyr dans un bol.",
      "Ajoute les framboises rincées et le muesli."]),
    R('oeufs-brouilles', 'Oeufs brouillés, tomate et pain complet', P, 1, 10, { oeuf: 120, tomate: 150, pain: 60, beurre: 5 }, [
      "Fais fondre le beurre à feu doux et verse les oeufs battus.",
      "Remue jusqu'à ce que les oeufs soient bien pris.",
      "Sers avec la tomate en tranches et le pain grillé."]),
    R('omelette', 'Omelette aux champignons', P, 1, 15, { oeuf: 120, champignon: 150, huile: 5, pain: 40 }, [
      "Fais dorer les champignons émincés dans l'huile 6 min.",
      "Verse les oeufs battus et cuis jusqu'à ce que l'omelette soit prise.",
      "Sers avec le pain."]),
    R('tartines-avocat', "Tartines avocat et oeuf dur", P, 1, 15, { pain: 80, avocat: 70, oeuf: 60, citron: 15 }, [
      "Cuis l'oeuf 10 min dans l'eau bouillante, puis passe-le sous l'eau froide.",
      "Écrase l'avocat avec le jus de citron et étale-le sur le pain grillé.",
      "Ajoute l'oeuf en tranches, sel et poivre."]),
    R('pancakes-banane', "Pancakes banane et avoine", P, 1, 15, { banane: 120, oeuf: 60, avoine: 40, lait: 50, huile: 5, fraise: 100 }, [
      "Écrase la banane, puis mélange avec l'oeuf, les flocons et le lait.",
      "Cuis de petites galettes dans l'huile, 2 à 3 min par face, jusqu'à ce que le centre soit pris.",
      "Sers avec les fraises."]),
    R('pain-perdu', 'Pain perdu aux fraises', P, 1, 15, { pain: 80, oeuf: 60, lait: 100, beurre: 5, fraise: 150, miel: 10 }, [
      "Bats l'oeuf et le lait, puis fais tremper le pain 2 min.",
      "Dore le pain dans le beurre 3 à 4 min par face.",
      "Ajoute les fraises et le miel."]),
    R('tartines-saumon', 'Tartines de saumon fumé et concombre', P, 0, 5, { pain: 80, frais: 25, saumonF: 50, concombre: 100, citron: 10 }, [
      "Tartine le pain de fromage frais.",
      "Ajoute le concombre en rondelles, le saumon et un filet de citron."]),
    R('fromage-blanc-poire', 'Fromage blanc, poire et noisettes', P, 1, 5, { blanc: 200, poire: 150, avoine: 30, noisette: 10, miel: 5 }, [
      "Mélange le fromage blanc et les flocons.",
      "Ajoute la poire en dés, les noisettes concassées et le miel."]),

    /* ---------- Repas ---------- */
    R('poulet-curry', 'Poulet au curry, courgettes et riz', M, 0, 25, { poulet: 150, riz: 60, courgette: 200, oignon: 50, yaourt: 60, huile: 8, curry: 3 }, [
      "Fais cuire le riz selon le paquet.",
      "Dore l'oignon et le poulet en dés dans l'huile 5 min. Ajoute les courgettes et le curry, puis cuis 10 min.",
      "Vérifie que le poulet n'est plus rosé à coeur.",
      "Hors du feu, incorpore le yaourt et sers avec le riz."]),
    R('dinde-moutarde', 'Dinde à la moutarde, pommes de terre et haricots verts', M, 0, 30, { dinde: 150, pdt: 200, haricotV: 200, creme: 30, moutarde: 10, huile: 5 }, [
      "Cuis les pommes de terre en morceaux 20 min à l'eau. Ajoute les haricots verts pour les 10 dernières minutes.",
      "Cuis la dinde dans l'huile 4 à 5 min par face, jusqu'à ce qu'elle ne soit plus rosée à coeur.",
      "Ajoute la crème et la moutarde, chauffe 1 min et sers."]),
    R('bolognaise', 'Pâtes à la bolognaise', M, 0, 30, { pates: 80, boeufH: 125, concassee: 200, carotte: 80, oignon: 50, huile: 5, parmesan: 10, herbes: 1 }, [
      "Fais revenir l'oignon et la carotte râpée dans l'huile 5 min.",
      "Ajoute le boeuf et cuis en l'émiettant jusqu'à ce qu'il ne soit plus rosé.",
      "Verse les tomates et les herbes, puis laisse mijoter 15 min.",
      "Sers sur les pâtes cuites avec le parmesan."]),
    R('steak-patate', 'Rumsteck, patate douce rôtie et salade', M, 0, 40, { steak: 150, patate: 250, salade: 80, tomate: 100, huile: 12, vinaigre: 10 }, [
      "Coupe la patate douce en bâtonnets, enrobe de la moitié de l'huile et rôtis 30 min à 200 °C.",
      "Saisis la viande dans une poêle chaude, 2 à 4 min par face selon l'épaisseur.",
      "Assaisonne la salade et les tomates avec le reste d'huile et le vinaigre."]),
    R('saumon-brocoli', 'Saumon au four, brocoli et quinoa', M, 0, 25, { saumon: 130, brocoli: 250, quinoa: 60, huile: 5, citron: 20 }, [
      "Rince le quinoa et cuis-le selon le paquet.",
      "Cuis le saumon 12 à 15 min à 200 °C, jusqu'à ce que la chair soit opaque et se détache.",
      "Cuis le brocoli 6 min à la vapeur, puis ajoute l'huile et le citron."]),
    R('cabillaud-papillote', 'Papillote de cabillaud, légumes et riz', M, 0, 35, { cabillaud: 180, riz: 70, courgette: 150, tomate: 150, huile: 10, citron: 20, herbes: 1 }, [
      "Pose le poisson sur les courgettes en fines lamelles et les tomates. Ajoute l'huile, le citron et les herbes.",
      "Ferme la papillote et cuis 20 à 25 min à 200 °C, jusqu'à ce que la chair soit opaque et se détache.",
      "Sers avec le riz cuit."]),
    R('crevettes-riz', 'Riz sauté aux crevettes et poivrons', M, 0, 25, { crevette: 130, riz: 70, poivron: 200, oignon: 50, oeuf: 60, huile: 8, soja: 15 }, [
      "Fais cuire le riz et égoutte-le.",
      "Fais sauter les poivrons et l'oignon émincés dans l'huile 8 min.",
      "Ajoute l'oeuf battu et remue jusqu'à ce qu'il soit pris.",
      "Ajoute les crevettes, le riz et la sauce soja, puis chauffe 3 min."]),
    R('nicoise', 'Salade complète thon, oeuf et pommes de terre', M, 0, 30, { thon: 110, oeuf: 60, pdt: 200, haricotV: 150, tomate: 150, salade: 50, huile: 12, vinaigre: 10, moutarde: 5 }, [
      "Cuis les pommes de terre 20 min à l'eau. Ajoute les haricots verts et l'oeuf pour les 10 dernières minutes.",
      "Mélange l'huile, le vinaigre et la moutarde.",
      "Assemble le tout avec la salade, les tomates et le thon."]),
    R('wrap-poulet', 'Wraps de poulet croquants', M, 0, 20, { wrap: 120, poulet: 120, salade: 40, carotte: 80, tomate: 100, yaourt: 50, moutarde: 5, huile: 5 }, [
      "Cuis le poulet en lanières dans l'huile 8 à 10 min, jusqu'à ce qu'il ne soit plus rosé à coeur.",
      "Mélange le yaourt et la moutarde, puis étale sur les tortillas.",
      "Garnis de poulet, salade, carotte râpée et tomate, puis roule."]),
    R('porc-puree', 'Filet mignon, carottes fondantes et purée', M, 0, 35, { porc: 150, pdt: 250, carotte: 200, lait: 50, beurre: 10, huile: 5 }, [
      "Cuis les pommes de terre et les carottes en morceaux 20 min à l'eau.",
      "Dore le porc en médaillons dans l'huile 4 à 5 min par face, jusqu'à ce qu'il soit cuit à coeur.",
      "Écrase les pommes de terre avec le lait et le beurre, puis sers avec les carottes."]),
    R('poulet-lentilles', 'Poulet aux lentilles et épinards', M, 0, 25, { poulet: 130, lentille: 200, epinard: 150, carotte: 100, oignon: 50, huile: 8, moutarde: 5 }, [
      "Fais revenir l'oignon, la carotte en fines rondelles et le poulet en dés dans l'huile 12 min.",
      "Vérifie que le poulet n'est plus rosé à coeur.",
      "Ajoute les lentilles rincées, les épinards et la moutarde, puis chauffe 5 min."]),
    R('pates-saumon', 'Pâtes au saumon fumé et à la crème', M, 0, 15, { pates: 100, saumonF: 70, creme: 70, epinard: 150, parmesan: 10, citron: 15 }, [
      "Fais cuire les pâtes selon le paquet.",
      "Fais tomber les épinards à la poêle 3 min, puis ajoute la crème.",
      "Mélange avec les pâtes, le saumon en lanières, le citron et le parmesan."]),

    R('chili-vegetarien', 'Chili de haricots rouges et riz', M, 1, 30, { rouge: 180, riz: 60, concassee: 250, poivron: 150, oignon: 50, mais: 50, huile: 8, cumin: 2 }, [
      "Fais revenir l'oignon et le poivron dans l'huile 7 min avec le cumin.",
      "Ajoute les tomates, les haricots rincés et le maïs, puis laisse mijoter 15 min.",
      "Sers avec le riz cuit."]),
    R('dhal', 'Dhal de lentilles corail au lait de coco', M, 1, 30, { corail: 70, riz: 50, coco: 50, concassee: 200, epinard: 100, oignon: 50, ail: 4, huile: 5, curry: 3 }, [
      "Fais revenir l'oignon, l'ail et le curry dans l'huile 4 min.",
      "Ajoute les lentilles rincées, les tomates et 200 ml d'eau, puis laisse mijoter 20 min.",
      "Ajoute le lait de coco et les épinards, cuis 3 min.",
      "Sers avec le riz cuit."]),
    R('tortilla-pdt', 'Omelette aux pommes de terre et salade', M, 1, 30, { oeuf: 150, pdt: 200, oignon: 80, salade: 80, tomate: 100, huile: 12, vinaigre: 5 }, [
      "Cuis les pommes de terre en fines rondelles et l'oignon à couvert dans les deux tiers de l'huile, 15 à 20 min.",
      "Verse les oeufs battus et cuis à feu doux jusqu'à ce que le centre soit pris.",
      "Sers avec la salade et les tomates, assaisonnées du reste d'huile et du vinaigre."]),
    R('pates-mozza', 'Pâtes tomate, courgette et mozzarella', M, 1, 25, { pates: 90, concassee: 200, courgette: 150, mozza: 60, ail: 4, huile: 8, herbes: 1 }, [
      "Fais dorer la courgette en dés et l'ail dans l'huile 6 min.",
      "Ajoute les tomates et les herbes, puis laisse mijoter 10 min.",
      "Mélange avec les pâtes cuites et ajoute la mozzarella en morceaux."]),
    R('bol-quinoa', 'Bol de quinoa, pois chiches et feta', M, 1, 25, { quinoa: 60, chiche: 120, concombre: 150, tomate: 150, feta: 40, huile: 10, citron: 20 }, [
      "Rince le quinoa, cuis-le selon le paquet et laisse tiédir.",
      "Ajoute les pois chiches rincés, le concombre et les tomates en dés.",
      "Assaisonne d'huile et de citron, puis émiette la feta."]),
    R('tofu-saute', 'Tofu sauté, brocoli et riz', M, 1, 25, { tofu: 150, riz: 60, brocoli: 200, carotte: 100, huile: 8, soja: 15, miel: 5, ail: 4 }, [
      "Fais cuire le riz selon le paquet.",
      "Dore le tofu en dés dans l'huile 6 min, puis réserve.",
      "Fais sauter le brocoli, la carotte en fines rondelles et l'ail 8 min avec un fond d'eau.",
      "Remets le tofu, ajoute la sauce soja et le miel, puis sers avec le riz."]),
    R('gratin-courgettes', 'Gratin de courgettes et pommes de terre', M, 1, 45, { pdt: 250, courgette: 250, oeuf: 60, lait: 100, emmental: 40, ail: 4 }, [
      "Cuis les pommes de terre en rondelles 12 min à l'eau, puis égoutte.",
      "Dispose-les dans un plat avec les courgettes en fines rondelles. Verse l'oeuf battu avec le lait et l'ail.",
      "Ajoute l'emmental et cuis 25 min à 200 °C, jusqu'à ce que le centre soit pris et le dessus doré."]),
    R('soupe-lentilles', 'Soupe de lentilles et tartine de chèvre', M, 1, 30, { lentille: 200, carotte: 150, concassee: 150, oignon: 50, pain: 60, chevre: 30, huile: 5, cumin: 2 }, [
      "Fais revenir l'oignon et la carotte en rondelles dans l'huile 5 min.",
      "Ajoute les tomates, les lentilles rincées, le cumin et 300 ml d'eau. Laisse mijoter 20 min.",
      "Fais griller le pain avec le chèvre quelques minutes et sers avec la soupe."]),

    /* ---------- Collations ---------- */
    R('skyr-kiwi', 'Skyr et kiwi', C, 1, 5, { skyr: 100, kiwi: 100 }, [
      "Pèle le kiwi et coupe-le en morceaux.",
      "Mélange avec le skyr."]),
    R('pomme-amandes', 'Pomme et amandes', C, 1, 5, { pomme: 150, amande: 15 }, [
      "Lave la pomme et coupe-la en quartiers.",
      "Sers avec les amandes."]),
    R('carottes-houmous', 'Bâtonnets de carotte et houmous', C, 1, 5, { carotte: 120, houmous: 40 }, [
      "Pèle les carottes et coupe-les en bâtonnets.",
      "Sers avec le houmous."]),
    R('oeuf-tomate', 'Oeuf dur, tomate et pain', C, 1, 15, { oeuf: 60, tomate: 100, pain: 30 }, [
      "Cuis l'oeuf 10 min dans l'eau bouillante, puis passe-le sous l'eau froide.",
      "Écale-le et sers avec la tomate et le pain."]),
    R('poire-chocolat', 'Poire et chocolat noir', C, 1, 5, { poire: 150, choco: 20 }, [
      "Coupe la poire en quartiers.",
      "Fais fondre le chocolat à feu très doux et nappe la poire, ou croque-le à côté."]),
    R('blanc-confiture', 'Fromage blanc à la confiture', C, 1, 5, { blanc: 150, confiture: 15, fraise: 100 }, [
      "Verse le fromage blanc dans un bol.",
      "Ajoute la confiture et les fraises coupées."]),
    R('tartine-concombre', 'Tartine fraîche au concombre', C, 1, 5, { pain: 40, frais: 20, concombre: 80 }, [
      "Tartine le pain de fromage frais.",
      "Ajoute le concombre en rondelles, sel et poivre."])
  ];
})();
