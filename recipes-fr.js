/* Recettes familiales françaises et rapides, pour UNE personne. À charger après recipes.js.
   Les ingrédients communs gardent le même nom, le même rayon et les mêmes valeurs que dans recipes.js.
   Poids crus/secs sauf mention « cuit » dans le nom. Sel, poivre et eau non listés. */
(function () {
  'use strict';
  var FL = 'Fruits et légumes', FR = 'Frais', EP = 'Épicerie', BP = 'Boucherie et poisson', BO = 'Boulangerie', SU = 'Surgelés';
  // clé: [nom, rayon, kcal, sucres, saturés, protéines, fibres, z]
  var I = {
    /* communs avec recipes.js */
    pomme: ['Pommes', FL, 53, 11, 0, 0.3, 2, 1],
    banane: ['Bananes', FL, 90, 16, 0.1, 1.1, 2.5, 1],
    citron: ['Citrons', FL, 29, 2.5, 0, 1, 2.8, 1],
    tomate: ['Tomates', FL, 18, 2.6, 0, 0.9, 1.2, 1],
    champignon: ['Champignons de Paris', FL, 25, 1.7, 0.1, 2.8, 1.2, 1],
    courgette: ['Courgettes', FL, 17, 2.2, 0.1, 1.2, 1.1, 1],
    carotte: ['Carottes', FL, 38, 5, 0, 0.8, 2.8, 1],
    oignon: ['Oignons', FL, 40, 5, 0, 1.1, 1.7, 1],
    ail: ['Ail', FL, 130, 1.5, 0.1, 6, 3, 1],
    poivron: ['Poivrons', FL, 28, 4.2, 0, 1, 2, 1],
    brocoli: ['Brocoli', FL, 34, 1.7, 0.1, 2.8, 2.6, 1],
    salade: ['Salade verte', FL, 15, 0.8, 0, 1.3, 1.5, 1],
    epinard: ['Épinards frais', FL, 23, 0.4, 0.1, 2.9, 2.2, 1],
    pdt: ['Pommes de terre', FL, 80, 0.8, 0, 2, 2, 0],
    haricotV: ['Haricots verts surgelés', SU, 30, 1.5, 0.1, 1.9, 3.2, 1],
    oeuf: ['Oeufs', FR, 140, 0.3, 2.8, 12.5, 0, 0],
    lait: ['Lait demi-écrémé', FR, 46, 4.8, 1, 3.3, 0, 0],
    yaourt: ['Yaourt nature', FR, 60, 4.7, 1, 4, 0, 0],
    frais: ['Fromage frais à tartiner', FR, 240, 3.5, 15, 6, 0, 0],
    beurre: ['Beurre', FR, 745, 0.6, 54, 0.7, 0, 0],
    creme: ['Crème légère 15 %', FR, 165, 4, 10, 2.8, 0, 0],
    emmental: ['Emmental râpé', FR, 370, 0.5, 18, 28, 0, 0],
    parmesan: ['Parmesan', FR, 400, 0, 18.5, 34, 0, 0],
    chevre: ['Bûche de chèvre', FR, 290, 1, 16.5, 18.5, 0, 0],
    poulet: ['Blanc de poulet cru', BP, 110, 0, 0.4, 23.5, 0, 0],
    dinde: ['Escalope de dinde crue', BP, 107, 0, 0.4, 24, 0, 0],
    boeufH: ['Boeuf haché 5 % cru', BP, 127, 0, 2.2, 21, 0, 0],
    steak: ['Rumsteck cru', BP, 125, 0, 1.6, 22, 0, 0],
    porc: ['Filet mignon de porc cru', BP, 120, 0, 1.3, 21.5, 0, 0],
    cabillaud: ['Dos de cabillaud cru', BP, 78, 0, 0.1, 18, 0, 0],
    pain: ['Pain complet', BO, 245, 3, 0.4, 9, 7, 0],
    wrap: ['Tortillas de blé', BO, 310, 3, 2, 8, 3, 0],
    avoine: ["Flocons d'avoine", EP, 370, 1, 1.3, 13, 10, 0],
    pates: ['Pâtes sèches', EP, 355, 3, 0.3, 12.5, 3, 0],
    riz: ['Riz basmati cru', EP, 350, 0.3, 0.2, 8, 1.3, 0],
    lentille: ['Lentilles vertes cuites (conserve égouttée)', EP, 105, 0.6, 0.1, 8, 5, 0],
    chiche: ['Pois chiches cuits (conserve égouttée)', EP, 130, 0.5, 0.3, 7, 6, 0],
    concassee: ['Tomates concassées en conserve', EP, 24, 3.7, 0, 1.2, 1.3, 1],
    huile: ["Huile d'olive", EP, 900, 0, 14, 0, 0, 0],
    vinaigre: ['Vinaigre de vin', EP, 20, 0.5, 0, 0, 0, 0],
    moutarde: ['Moutarde', EP, 150, 2, 0.6, 7, 4, 0],
    miel: ['Miel', EP, 325, 80, 0, 0.4, 0, 0],
    confiture: ['Confiture', EP, 245, 58, 0, 0.4, 1, 0],
    choco: ['Chocolat noir 70 %', EP, 575, 28, 25, 8.5, 11, 0],
    amande: ['Amandes', EP, 610, 4.5, 4, 21, 12, 0],
    noix: ['Noix', EP, 680, 3, 6.5, 15, 6.7, 0],
    noisette: ['Noisettes', EP, 650, 4.5, 4.5, 15, 10, 0],
    cannelle: ['Cannelle moulue', EP, 260, 2, 0.3, 4, 50, 0],
    herbes: ['Herbes de Provence', EP, 270, 4, 2.5, 9, 40, 0],
    /* propres à ce fichier */
    orange: ['Oranges', FL, 47, 8.5, 0, 0.9, 2.2, 1],
    peche: ['Pêches', FL, 41, 8.5, 0, 0.9, 1.7, 1],
    abricot: ['Abricots', FL, 46, 9, 0, 0.9, 1.9, 1],
    poireau: ['Poireaux', FL, 30, 3, 0, 1.5, 2.8, 1],
    chouF: ['Chou-fleur', FL, 25, 2, 0.1, 1.9, 2.2, 1],
    endive: ['Endives', FL, 16, 2, 0, 1, 1.2, 1],
    potimarron: ['Potimarron', FL, 33, 4, 0, 1.1, 2.2, 1],
    aubergine: ['Aubergines', FL, 25, 2.7, 0, 0.9, 3, 1],
    radis: ['Radis', FL, 14, 1.8, 0, 0.7, 1.3, 1],
    persil: ['Persil', FL, 40, 1, 0, 3, 3.5, 1],
    basilic: ['Basilic frais', FL, 25, 0.3, 0, 3.2, 1.6, 1],
    petitsPois: ['Petits pois surgelés', SU, 75, 4, 0.1, 5.4, 5.3, 0],
    jambon: ['Jambon blanc découenné', FR, 115, 0.6, 1.2, 20.5, 0, 0],
    lardon: ['Lardons fumés crus', FR, 265, 0.6, 8, 16.5, 0, 0],
    petitS: ['Petits-suisses nature', FR, 140, 3.4, 6.6, 9, 0, 0],
    camembert: ['Camembert', FR, 280, 0.4, 14.5, 20, 0, 0],
    comte: ['Comté', FR, 415, 0, 20.5, 27.5, 0, 0],
    sarrasin: ['Galettes de sarrasin', FR, 170, 0.5, 0.4, 6, 3, 0],
    truite: ['Filet de truite cru', BP, 135, 0, 1.2, 20.5, 0, 0],
    baguette: ['Baguette tradition', BO, 275, 2.2, 0.2, 8.8, 3.8, 0],
    sardine: ["Sardines à l'huile égouttées", EP, 215, 0, 3, 24, 0, 0],
    semoule: ['Semoule de couscous sèche', EP, 355, 1.5, 0.3, 12.5, 4, 0],
    farine: ['Farine de blé', EP, 350, 1, 0.2, 10, 3.5, 0],
    haricotB: ['Haricots blancs cuits (conserve égouttée)', EP, 105, 0.5, 0.1, 7.5, 6.5, 0],
    pruneau: ['Pruneaux', EP, 235, 40, 0.1, 2.2, 6.5, 0],
    compote: ['Compote de pommes sans sucres ajoutés', EP, 52, 11, 0, 0.3, 1.5, 0],
    cacao: ['Cacao non sucré', EP, 380, 1, 8, 22, 28, 0]
  };
  function R(id, n, t, veg, min, ing, st) {
    return {
      id: 'r-fr-' + id, n: n, t: t, veg: !!veg, min: min, st: st,
      ing: Object.keys(ing).map(function (key) {
        var x = I[key];
        return { n: x[0], g: ing[key], k: x[2], s: x[3], a: x[4], p: x[5], f: x[6], z: x[7], r: x[1] };
      })
    };
  }
  var P = 'petit-dej', M = 'repas', C = 'collation';

  (window.RECIPES = window.RECIPES || []).push(
    /* ---------- Petits-déjeuners ---------- */
    R('tartines-confiture', 'Tartines beurre-confiture, yaourt et orange', P, 1, 5, { baguette: 70, beurre: 8, confiture: 15, yaourt: 125, orange: 150 }, [
      "Fais griller la baguette, puis tartine-la de beurre et de confiture.",
      "Sers avec le yaourt et l'orange en quartiers."]),
    R('croque-tomate', 'Croque jambon-fromage à la poêle', P, 0, 10, { pain: 80, jambon: 40, emmental: 20, tomate: 100 }, [
      "Garnis une tranche de pain de jambon, d'emmental et de quelques rondelles de tomate, puis referme.",
      "Dore 3 min par face à la poêle, à couvert, jusqu'à ce que le fromage fonde.",
      "Sers avec le reste de la tomate."]),
    R('sarrasin-epinards', 'Galette de sarrasin, oeuf et épinards', P, 1, 10, { sarrasin: 80, oeuf: 60, epinard: 100, frais: 15, beurre: 5 }, [
      "Fais tomber les épinards dans le beurre 2 min. Ajoute l'oeuf battu et remue jusqu'à ce qu'il soit bien pris.",
      "Réchauffe la galette 1 min par face et étale le fromage frais.",
      "Garnis d'oeuf et d'épinards, puis plie."]),
    R('crepes-pomme', 'Crêpes express à la pomme', P, 1, 20, { farine: 40, oeuf: 60, lait: 100, pomme: 150, beurre: 6, cannelle: 1 }, [
      "Fouette la farine avec l'oeuf, puis verse le lait peu à peu.",
      "Cuis la pomme en lamelles avec la cannelle et un fond d'eau, 8 min à couvert.",
      "Cuis les crêpes dans le beurre, 1 à 2 min par face, puis garnis-les de pomme."]),
    R('semoule-abricots', 'Semoule au lait et aux abricots', P, 1, 10, { semoule: 40, lait: 250, abricot: 150, amande: 10, miel: 5 }, [
      "Porte le lait à frémissement, verse la semoule et remue 3 min à feu doux.",
      "Couvre et laisse gonfler 5 min hors du feu.",
      "Ajoute les abricots en morceaux, les amandes et le miel."]),
    R('petits-suisses-peche', 'Petits-suisses, pêche et flocons croquants', P, 1, 5, { petitS: 120, peche: 150, avoine: 30, amande: 10 }, [
      "Fais dorer les flocons et les amandes concassées 3 min à la poêle, sans matière grasse.",
      "Mélange les petits-suisses et la pêche en dés, puis ajoute les flocons."]),
    R('oeufs-cocotte', 'Oeufs cocotte au jambon et à la tomate', P, 0, 25, { oeuf: 120, jambon: 40, tomate: 100, creme: 20, pain: 50 }, [
      "Répartis le jambon et la tomate en dés dans un ramequin. Casse les oeufs dessus et ajoute la crème.",
      "Cuis 15 à 18 min à 180 °C, jusqu'à ce que le blanc et le jaune soient pris.",
      "Sers avec le pain grillé en mouillettes."]),
    R('porridge-cacao', 'Porridge cacao et banane', P, 1, 10, { avoine: 45, lait: 200, cacao: 5, banane: 120 }, [
      "Délaye le cacao dans un peu de lait, puis ajoute le reste du lait et les flocons.",
      "Cuis 5 min à feu doux en remuant.",
      "Ajoute la banane en rondelles."]),

    /* ---------- Repas ---------- */
    R('endives-jambon', 'Endives au jambon gratinées, version légère', M, 0, 40, { endive: 350, jambon: 80, lait: 150, farine: 12, beurre: 8, emmental: 25, pain: 60 }, [
      "Cuis les endives 15 min à la vapeur, puis presse-les pour bien les égoutter.",
      "Fais fondre le beurre, ajoute la farine, puis le lait en fouettant 3 min pour épaissir.",
      "Roule les endives dans le jambon, nappe de sauce et d'emmental. Gratine 15 min à 200 °C.",
      "Sers avec le pain."]),
    R('hachis-parmentier', 'Hachis parmentier léger', M, 0, 45, { boeufH: 125, pdt: 280, lait: 50, carotte: 80, oignon: 50, emmental: 20, huile: 5 }, [
      "Cuis les pommes de terre en morceaux 20 min à l'eau, puis écrase-les avec le lait.",
      "Fais revenir l'oignon et la carotte râpée dans l'huile 5 min. Ajoute le boeuf et cuis jusqu'à ce qu'il ne soit plus rosé.",
      "Recouvre la viande de purée et d'emmental, puis gratine 15 min à 200 °C."]),
    R('blanquette-dinde', 'Blanquette de dinde express', M, 0, 35, { dinde: 150, carotte: 150, champignon: 150, riz: 60, oignon: 50, creme: 40, farine: 5, huile: 5 }, [
      "Fais revenir l'oignon et la dinde en dés dans l'huile 5 min. Ajoute la farine et mélange.",
      "Ajoute 200 ml d'eau, les carottes en fines rondelles et les champignons, puis laisse mijoter 20 min.",
      "Vérifie que la dinde n'est plus rosée à coeur, puis incorpore la crème.",
      "Sers avec le riz cuit."]),
    R('poulet-basquaise', 'Poulet basquaise et riz', M, 0, 35, { poulet: 150, poivron: 200, concassee: 200, oignon: 80, riz: 60, ail: 4, huile: 10, herbes: 1 }, [
      "Dore le poulet en morceaux dans l'huile 5 min. Ajoute l'oignon, l'ail et les poivrons en lanières, puis cuis 5 min.",
      "Ajoute les tomates et les herbes, puis laisse mijoter 20 min.",
      "Vérifie que le poulet n'est plus rosé à coeur et sers avec le riz cuit."]),
    R('brandade', 'Brandade légère de cabillaud et salade', M, 0, 40, { cabillaud: 160, pdt: 280, lait: 60, huile: 14, ail: 4, salade: 80, vinaigre: 5 }, [
      "Cuis les pommes de terre en morceaux 20 min à l'eau avec l'ail. Ajoute le poisson pour les 8 dernières minutes, jusqu'à ce qu'il s'effeuille.",
      "Égoutte et écrase le tout avec le lait et les deux tiers de l'huile.",
      "Gratine 10 min à 220 °C et sers avec la salade assaisonnée du reste d'huile et du vinaigre."]),
    R('truite-amandes', 'Truite aux amandes et haricots verts', M, 0, 25, { truite: 140, amande: 15, haricotV: 200, pdt: 200, beurre: 8, citron: 20 }, [
      "Cuis les pommes de terre en morceaux 20 min à l'eau. Ajoute les haricots verts pour les 10 dernières minutes.",
      "Cuis la truite dans le beurre 3 à 4 min par face, jusqu'à ce que la chair soit opaque et se détache.",
      "Ajoute les amandes 1 min, arrose de citron et sers."]),
    R('salade-lentilles-jambon', 'Salade de lentilles, jambon et carottes', M, 0, 15, { lentille: 200, jambon: 80, carotte: 100, salade: 50, pain: 40, huile: 12, vinaigre: 10, moutarde: 5 }, [
      "Mélange l'huile, le vinaigre et la moutarde.",
      "Ajoute les lentilles rincées, les carottes râpées et le jambon en lanières.",
      "Sers sur la salade avec le pain."]),
    R('boeuf-carottes', 'Boeuf-carottes minute', M, 0, 35, { steak: 150, carotte: 250, pdt: 200, oignon: 80, concassee: 100, huile: 10, herbes: 1 }, [
      "Saisis le boeuf en lamelles dans la moitié de l'huile 2 à 3 min, puis réserve.",
      "Fais revenir l'oignon et les carottes en fines rondelles dans le reste d'huile 5 min.",
      "Ajoute les pommes de terre en petits dés, les tomates, les herbes et 200 ml d'eau. Couvre 20 min.",
      "Remets le boeuf et chauffe 2 min."]),
    R('soupe-poireaux', 'Soupe poireaux-pommes de terre et tartine au jambon', M, 0, 30, { poireau: 200, pdt: 200, creme: 30, pain: 60, jambon: 60, emmental: 20 }, [
      "Cuis les poireaux et les pommes de terre en morceaux 20 min dans 400 ml d'eau.",
      "Mixe avec la crème.",
      "Garnis le pain de jambon et d'emmental, passe-le 5 min au four à 200 °C et sers avec la soupe."]),
    R('quiche-sans-pate', 'Quiche sans pâte poireau-lardons', M, 0, 45, { oeuf: 120, poireau: 200, lardon: 40, lait: 100, farine: 25, salade: 80, pain: 40 }, [
      "Fais dorer les lardons 5 min, ajoute les poireaux émincés et cuis 10 min à couvert.",
      "Fouette les oeufs, la farine et le lait, puis mélange avec les poireaux dans un petit plat.",
      "Cuis 25 min à 190 °C, jusqu'à ce que le centre soit pris.",
      "Sers avec la salade et le pain."]),
    R('gratin-pates', 'Gratin de pâtes, jambon et brocoli', M, 0, 35, { pates: 70, jambon: 80, brocoli: 200, lait: 120, farine: 8, beurre: 5, emmental: 25 }, [
      "Cuis les pâtes selon le paquet. Ajoute le brocoli en petits bouquets pour les 5 dernières minutes, puis égoutte.",
      "Fais fondre le beurre, ajoute la farine, puis le lait en fouettant 3 min pour épaissir.",
      "Mélange le tout avec le jambon, ajoute l'emmental et gratine 12 min à 200 °C."]),
    R('poulet-four', 'Poulet au four, chou-fleur et pommes de terre rôtis', M, 0, 45, { poulet: 150, chouF: 250, pdt: 250, huile: 13, moutarde: 10, herbes: 1 }, [
      "Coupe les pommes de terre en petits quartiers, enrobe avec la moitié de l'huile et rôtis 15 min à 200 °C.",
      "Ajoute le chou-fleur en bouquets et le poulet badigeonné de moutarde, d'herbes et du reste d'huile.",
      "Poursuis 25 min, jusqu'à ce que le poulet ne soit plus rosé à coeur."]),
    R('salade-sardines', 'Salade de haricots blancs, tomates et sardines', M, 0, 10, { sardine: 80, haricotB: 180, tomate: 200, oignon: 30, salade: 50, pain: 40, huile: 5, citron: 20, persil: 5 }, [
      "Mélange les haricots rincés, les tomates en dés, l'oignon émincé et le persil.",
      "Assaisonne d'huile et de citron.",
      "Dépose sur la salade, ajoute les sardines et sers avec le pain."]),
    R('galette-complete', 'Galettes de sarrasin complètes et salade', M, 0, 15, { sarrasin: 150, jambon: 80, oeuf: 60, emmental: 25, salade: 80, tomate: 100, huile: 8, vinaigre: 5 }, [
      "Brouille l'oeuf dans un peu d'huile jusqu'à ce qu'il soit bien pris, puis réserve.",
      "Réchauffe les galettes à la poêle. Garnis de jambon, d'emmental et d'oeuf, plie et chauffe 2 min.",
      "Sers avec la salade et la tomate, assaisonnées du reste d'huile et du vinaigre."]),
    R('porc-pruneaux', 'Filet mignon aux pruneaux et semoule', M, 0, 35, { porc: 150, pruneau: 30, semoule: 50, carotte: 150, oignon: 50, huile: 8 }, [
      "Dore le porc en médaillons et l'oignon dans l'huile 5 min.",
      "Ajoute les carottes en fines rondelles, les pruneaux et 150 ml d'eau. Couvre et mijote 20 min, jusqu'à ce que le porc soit cuit à coeur.",
      "Fais gonfler la semoule 5 min dans son volume d'eau bouillante et sers."]),
    R('tomates-farcies', 'Tomates farcies au boeuf et riz', M, 0, 50, { tomate: 350, boeufH: 125, riz: 60, oignon: 50, ail: 4, huile: 10, persil: 5 }, [
      "Évide les tomates. Mélange le boeuf avec l'oignon et l'ail hachés et le persil, puis garnis les tomates.",
      "Pose-les dans un plat avec leur chair et l'huile. Cuis 35 min à 200 °C, jusqu'à ce que la farce ne soit plus rosée.",
      "Sers avec le riz cuit et le jus du plat."]),

    R('veloute-potimarron', 'Velouté de potimarron et croûtons au comté', M, 1, 30, { potimarron: 350, pdt: 120, oignon: 50, creme: 30, pain: 70, comte: 35 }, [
      "Cuis le potimarron, les pommes de terre et l'oignon en morceaux 20 min dans 400 ml d'eau.",
      "Mixe avec la crème.",
      "Ajoute le comté sur le pain, gratine 5 min au four à 200 °C et coupe en croûtons."]),
    R('gratin-chou-fleur', 'Gratin de chou-fleur aux oeufs durs', M, 1, 35, { chouF: 300, oeuf: 120, lait: 150, farine: 12, beurre: 8, emmental: 20, pain: 50 }, [
      "Cuis les oeufs 10 min à l'eau bouillante et le chou-fleur en bouquets 10 min à la vapeur.",
      "Fais fondre le beurre, ajoute la farine, puis le lait en fouettant 3 min pour épaissir.",
      "Dispose le chou-fleur et les oeufs en quartiers, nappe de sauce et d'emmental. Gratine 12 min à 200 °C.",
      "Sers avec le pain."]),
    R('ratatouille-pois-chiches', 'Ratatouille aux pois chiches et semoule', M, 1, 40, { aubergine: 150, courgette: 150, poivron: 100, concassee: 200, chiche: 130, semoule: 45, oignon: 50, huile: 12, herbes: 1 }, [
      "Fais revenir l'oignon, l'aubergine et le poivron en petits dés dans l'huile 10 min.",
      "Ajoute la courgette, les tomates et les herbes. Couvre et mijote 20 min, puis ajoute les pois chiches rincés 5 min.",
      "Fais gonfler la semoule 5 min dans son volume d'eau bouillante et sers."]),
    R('salade-chevre-chaud', 'Salade de chèvre chaud, pomme et noix', M, 1, 15, { chevre: 60, pain: 70, salade: 100, pomme: 120, noix: 12, huile: 6, vinaigre: 10, miel: 5 }, [
      "Pose le chèvre en rondelles sur le pain, ajoute le miel et passe 6 à 8 min au four à 200 °C.",
      "Assaisonne la salade d'huile et de vinaigre, puis ajoute la pomme en lamelles et les noix.",
      "Dépose les tartines chaudes dessus."]),
    R('tarte-fine-tomate', 'Tarte fine tomate-moutarde et salade', M, 1, 25, { wrap: 90, moutarde: 10, tomate: 200, emmental: 45, salade: 80, huile: 6, vinaigre: 5, herbes: 1 }, [
      "Étale la moutarde sur les tortillas, puis ajoute l'emmental, les tomates en fines rondelles et les herbes.",
      "Cuis 12 à 15 min à 200 °C, jusqu'à ce que les bords soient dorés.",
      "Sers avec la salade assaisonnée d'huile et de vinaigre."]),
    R('parmentier-lentilles', 'Parmentier de lentilles', M, 1, 45, { lentille: 200, pdt: 250, lait: 50, carotte: 100, oignon: 50, concassee: 100, emmental: 25, huile: 6, herbes: 1 }, [
      "Cuis les pommes de terre en morceaux 20 min à l'eau, puis écrase-les avec le lait.",
      "Fais revenir l'oignon et la carotte râpée dans l'huile 5 min. Ajoute les lentilles rincées, les tomates et les herbes, puis cuis 8 min.",
      "Recouvre de purée et d'emmental, puis gratine 15 min à 200 °C."]),
    R('soupe-pistou', 'Soupe au pistou', M, 1, 35, { haricotB: 150, haricotV: 100, courgette: 150, carotte: 80, concassee: 100, pates: 40, parmesan: 15, huile: 12, ail: 4, basilic: 10 }, [
      "Cuis la carotte et la courgette en dés, les haricots verts et les tomates 15 min dans 500 ml d'eau.",
      "Ajoute les pâtes et les haricots blancs rincés, puis cuis 10 min.",
      "Mixe le basilic, l'ail, l'huile et le parmesan, puis ajoute ce pistou au moment de servir."]),
    R('pates-petits-pois', 'Pâtes façon risotto, petits pois et champignons', M, 1, 25, { pates: 80, petitsPois: 120, champignon: 150, oignon: 50, parmesan: 20, creme: 20, huile: 5 }, [
      "Fais revenir l'oignon et les champignons émincés dans l'huile 6 min.",
      "Ajoute les pâtes et 300 ml d'eau, puis cuis en remuant 10 à 12 min. Rajoute de l'eau si besoin.",
      "Ajoute les petits pois pour les 5 dernières minutes, puis la crème et le parmesan hors du feu."]),

    /* ---------- Collations et desserts ---------- */
    R('pomme-four', 'Pomme au four aux noisettes', C, 1, 35, { pomme: 180, noisette: 10, miel: 5, cannelle: 1 }, [
      "Évide la pomme et garnis-la de noisettes concassées, de miel et de cannelle.",
      "Cuis 30 min à 180 °C avec un fond d'eau dans le plat."]),
    R('petit-suisse-compote', 'Petit-suisse à la compote', C, 1, 5, { petitS: 60, compote: 100, cannelle: 1 }, [
      "Verse la compote dans un bol et ajoute le petit-suisse.",
      "Saupoudre de cannelle."]),
    R('radis-beurre', 'Radis, pain et beurre', C, 1, 5, { radis: 120, baguette: 40, beurre: 7 }, [
      "Lave les radis et coupe les fanes.",
      "Sers avec la baguette beurrée et une pincée de sel."]),
    R('yaourt-pruneaux', 'Yaourt aux pruneaux', C, 1, 5, { yaourt: 125, pruneau: 25 }, [
      "Coupe les pruneaux en morceaux en retirant les noyaux.",
      "Mélange avec le yaourt."]),
    R('endive-camembert', 'Feuilles d\'endive au camembert et aux noix', C, 1, 5, { endive: 100, camembert: 30, noix: 5 }, [
      "Rince et sépare les feuilles d'endive.",
      "Garnis-les de lamelles de camembert et de noix concassées."]),
    R('orange-chocolat', 'Orange au chocolat noir', C, 1, 10, { orange: 170, choco: 12 }, [
      "Pèle l'orange et coupe-la en rondelles.",
      "Fais fondre le chocolat à feu très doux et verse-le en filet dessus."]),
    R('riz-au-lait', 'Riz au lait à la cannelle', C, 1, 35, { riz: 25, lait: 220, miel: 8, cannelle: 1 }, [
      "Porte le lait à frémissement avec la cannelle, puis verse le riz.",
      "Cuis 30 min à feu très doux en remuant souvent, jusqu'à ce que le riz soit fondant.",
      "Ajoute le miel et sers tiède."]),
    R('oeufs-au-lait', 'Oeufs au lait au four', C, 1, 40, { oeuf: 60, lait: 125, miel: 12 }, [
      "Fouette l'oeuf avec le miel, puis verse le lait chaud peu à peu.",
      "Verse dans un ramequin, pose-le dans un plat d'eau chaude et cuis 30 min à 160 °C, jusqu'à ce que le centre soit pris.",
      "Laisse refroidir avant de servir."])
  );
})();
