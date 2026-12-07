export interface PseElement {
  z: number;
  symbol: string;
  name: string;
  mass: number;
  en: number | null;
  state: 'fest' | 'flüssig' | 'gasförmig';
  category: string;
  shells: number[];
}

// Alle 118 Elemente des Periodensystems auf Deutsch (mit realistischer Schalenbesetzung & Hauptmassenzahl)
const RAW_ELEMENTS: [number, string, string, number, number | null, 'fest' | 'flüssig' | 'gasförmig', string][] = [
  [1,'H','Wasserstoff',1.008,2.2,'gasförmig','Nichtmetall'],
  [2,'He','Helium',4.003,null,'gasförmig','Edelgas'],
  [3,'Li','Lithium',6.94,0.98,'fest','Alkalimetall'],
  [4,'Be','Beryllium',9.012,1.57,'fest','Erdalkalimetall'],
  [5,'B','Bor',10.81,2.04,'fest','Halbmetall'],
  [6,'C','Kohlenstoff',12.01,2.55,'fest','Nichtmetall'],
  [7,'N','Stickstoff',14.01,3.04,'gasförmig','Nichtmetall'],
  [8,'O','Sauerstoff',16.00,3.44,'gasförmig','Nichtmetall'],
  [9,'F','Fluor',19.00,3.98,'gasförmig','Halogen'],
  [10,'Ne','Neon',20.18,null,'gasförmig','Edelgas'],
  [11,'Na','Natrium',22.99,0.93,'fest','Alkalimetall'],
  [12,'Mg','Magnesium',24.31,1.31,'fest','Erdalkalimetall'],
  [13,'Al','Aluminium',26.98,1.61,'fest','Metall'],
  [14,'Si','Silicium',28.09,1.90,'fest','Halbmetall'],
  [15,'P','Phosphor',30.97,2.19,'fest','Nichtmetall'],
  [16,'S','Schwefel',32.06,2.58,'fest','Nichtmetall'],
  [17,'Cl','Chlor',35.45,3.16,'gasförmig','Halogen'],
  [18,'Ar','Argon',39.95,null,'gasförmig','Edelgas'],
  [19,'K','Kalium',39.10,0.82,'fest','Alkalimetall'],
  [20,'Ca','Calcium',40.08,1.00,'fest','Erdalkalimetall'],
  [21,'Sc','Scandium',44.96,1.36,'fest','Übergangsmetall'],
  [22,'Ti','Titan',47.87,1.54,'fest','Übergangsmetall'],
  [23,'V','Vanadium',50.94,1.63,'fest','Übergangsmetall'],
  [24,'Cr','Chrom',52.00,1.66,'fest','Übergangsmetall'],
  [25,'Mn','Mangan',54.94,1.55,'fest','Übergangsmetall'],
  [26,'Fe','Eisen',55.85,1.83,'fest','Übergangsmetall'],
  [27,'Co','Cobalt',58.93,1.88,'fest','Übergangsmetall'],
  [28,'Ni','Nickel',58.69,1.91,'fest','Übergangsmetall'],
  [29,'Cu','Kupfer',63.55,1.90,'fest','Übergangsmetall'],
  [30,'Zn','Zink',65.38,1.65,'fest','Übergangsmetall'],
  [31,'Ga','Gallium',69.72,1.81,'fest','Metall'],
  [32,'Ge','Germanium',72.63,2.01,'fest','Halbmetall'],
  [33,'As','Arsen',74.92,2.18,'fest','Halbmetall'],
  [34,'Se','Selen',78.97,2.55,'fest','Nichtmetall'],
  [35,'Br','Brom',79.90,2.96,'flüssig','Halogen'],
  [36,'Kr','Krypton',83.80,3.00,'gasförmig','Edelgas'],
  [37,'Rb','Rubidium',85.47,0.82,'fest','Alkalimetall'],
  [38,'Sr','Strontium',87.62,0.95,'fest','Erdalkalimetall'],
  [39,'Y','Yttrium',88.91,1.22,'fest','Übergangsmetall'],
  [40,'Zr','Zirconium',91.22,1.33,'fest','Übergangsmetall'],
  [41,'Nb','Niob',92.91,1.60,'fest','Übergangsmetall'],
  [42,'Mo','Molybdän',95.95,2.16,'fest','Übergangsmetall'],
  [43,'Tc','Technetium',98,1.90,'fest','Übergangsmetall'],
  [44,'Ru','Ruthenium',101.07,2.20,'fest','Übergangsmetall'],
  [45,'Rh','Rhodium',102.91,2.28,'fest','Übergangsmetall'],
  [46,'Pd','Palladium',106.42,2.20,'fest','Übergangsmetall'],
  [47,'Ag','Silber',107.87,1.93,'fest','Übergangsmetall'],
  [48,'Cd','Cadmium',112.41,1.69,'fest','Übergangsmetall'],
  [49,'In','Indium',114.82,1.78,'fest','Metall'],
  [50,'Sn','Zinn',118.71,1.96,'fest','Metall'],
  [51,'Sb','Antimon',121.76,2.05,'fest','Halbmetall'],
  [52,'Te','Tellur',127.60,2.10,'fest','Halbmetall'],
  [53,'I','Iod',126.90,2.66,'fest','Halogen'],
  [54,'Xe','Xenon',131.29,2.60,'gasförmig','Edelgas'],
  [55,'Cs','Caesium',132.91,0.79,'fest','Alkalimetall'],
  [56,'Ba','Barium',137.33,0.89,'fest','Erdalkalimetall'],
  [57,'La','Lanthan',138.91,1.10,'fest','Lanthanoid'],
  [58,'Ce','Cer',140.12,1.12,'fest','Lanthanoid'],
  [59,'Pr','Praseodym',140.91,1.13,'fest','Lanthanoid'],
  [60,'Nd','Neodym',144.24,1.14,'fest','Lanthanoid'],
  [61,'Pm','Promethium',145,1.13,'fest','Lanthanoid'],
  [62,'Sm','Samarium',150.36,1.17,'fest','Lanthanoid'],
  [63,'Eu','Europium',151.96,1.20,'fest','Lanthanoid'],
  [64,'Gd','Gadolinium',157.25,1.20,'fest','Lanthanoid'],
  [65,'Tb','Terbium',158.93,1.20,'fest','Lanthanoid'],
  [66,'Dy','Dysprosium',162.50,1.22,'fest','Lanthanoid'],
  [67,'Ho','Holmium',164.93,1.23,'fest','Lanthanoid'],
  [68,'Er','Erbium',167.26,1.24,'fest','Lanthanoid'],
  [69,'Tm','Thulium',168.93,1.25,'fest','Lanthanoid'],
  [70,'Yb','Ytterbium',173.05,1.10,'fest','Lanthanoid'],
  [71,'Lu','Lutetium',174.97,1.27,'fest','Lanthanoid'],
  [72,'Hf','Hafnium',178.49,1.30,'fest','Übergangsmetall'],
  [73,'Ta','Tantal',180.95,1.50,'fest','Übergangsmetall'],
  [74,'W','Wolfram',183.84,2.36,'fest','Übergangsmetall'],
  [75,'Re','Rhenium',186.21,1.90,'fest','Übergangsmetall'],
  [76,'Os','Osmium',190.23,2.20,'fest','Übergangsmetall'],
  [77,'Ir','Iridium',192.22,2.20,'fest','Übergangsmetall'],
  [78,'Pt','Platin',195.08,2.28,'fest','Übergangsmetall'],
  [79,'Au','Gold',196.97,2.54,'fest','Übergangsmetall'],
  [80,'Hg','Quecksilber',200.59,2.00,'flüssig','Übergangsmetall'],
  [81,'Tl','Thallium',204.38,1.62,'fest','Metall'],
  [82,'Pb','Blei',207.2,2.33,'fest','Metall'],
  [83,'Bi','Bismut',208.98,2.02,'fest','Metall'],
  [84,'Po','Polonium',209,2.00,'fest','Halbmetall'],
  [85,'At','Astat',210,2.20,'fest','Halogen'],
  [86,'Rn','Radon',222,2.20,'gasförmig','Edelgas'],
  [87,'Fr','Francium',223,0.70,'fest','Alkalimetall'],
  [88,'Ra','Radium',226,0.90,'fest','Erdalkalimetall'],
  [89,'Ac','Actinium',227,1.10,'fest','Actinoid'],
  [90,'Th','Thorium',232.04,1.30,'fest','Actinoid'],
  [91,'Pa','Protactinium',231.04,1.50,'fest','Actinoid'],
  [92,'U','Uran',238.03,1.38,'fest','Actinoid'],
  [93,'Np','Neptunium',237,1.36,'fest','Actinoid'],
  [94,'Pu','Plutonium',244,1.28,'fest','Actinoid'],
  [95,'Am','Americium',243,1.30,'fest','Actinoid'],
  [96,'Cm','Curium',247,1.30,'fest','Actinoid'],
  [97,'Bk','Berkelium',247,1.30,'fest','Actinoid'],
  [98,'Cf','Californium',251,1.30,'fest','Actinoid'],
  [99,'Es','Einsteinium',252,1.30,'fest','Actinoid'],
  [100,'Fm','Fermium',257,1.30,'fest','Actinoid'],
  [101,'Md','Mendelevium',258,1.30,'fest','Actinoid'],
  [102,'No','Nobelium',259,1.30,'fest','Actinoid'],
  [103,'Lr','Lawrencium',266,1.30,'fest','Actinoid'],
  [104,'Rf','Rutherfordium',267,null,'fest','Übergangsmetall'],
  [105,'Db','Dubnium',268,null,'fest','Übergangsmetall'],
  [106,'Sg','Seaborgium',269,null,'fest','Übergangsmetall'],
  [107,'Bh','Bohrium',270,null,'fest','Übergangsmetall'],
  [108,'Hs','Hassium',277,null,'fest','Übergangsmetall'],
  [109,'Mt','Meitnerium',278,null,'fest','Übergangsmetall'],
  [110,'Ds','Darmstadtium',281,null,'fest','Übergangsmetall'],
  [111,'Rg','Roentgenium',282,null,'fest','Übergangsmetall'],
  [112,'Cn','Copernicium',285,null,'fest','Übergangsmetall'],
  [113,'Nh','Nihonium',286,null,'fest','Metall'],
  [114,'Fl','Flerovium',289,null,'fest','Metall'],
  [115,'Mc','Moscovium',290,null,'fest','Metall'],
  [116,'Lv','Livermorium',293,null,'fest','Metall'],
  [117,'Ts','Tenness',294,null,'fest','Halogen'],
  [118,'Og','Oganesson',294,null,'gasförmig','Edelgas'],
];

const SUBSHELL_ORDER: [number, number][] = [
  [0, 2], // 1s
  [1, 2], // 2s
  [1, 6], // 2p
  [2, 2], // 3s
  [2, 6], // 3p
  [3, 2], // 4s
  [2, 10], // 3d
  [3, 6], // 4p
  [4, 2], // 5s
  [3, 10], // 4d
  [4, 6], // 5p
  [5, 2], // 6s
  [3, 14], // 4f
  [4, 10], // 5d
  [5, 6], // 6p
  [6, 2], // 7s
  [4, 14], // 5f
  [5, 10], // 6d
  [6, 6], // 7p
];

export function computeElectronShells(electronCount: number): number[] {
  let rem = Math.max(0, Math.min(118, Math.round(electronCount)));
  if (rem === 0) return [0];
  const shells = [0, 0, 0, 0, 0, 0, 0];
  for (const [shellIdx, cap] of SUBSHELL_ORDER) {
    if (rem <= 0) break;
    const put = Math.min(rem, cap);
    shells[shellIdx] += put;
    rem -= put;
  }
  while (shells.length > 1 && shells[shells.length - 1] === 0) {
    shells.pop();
  }
  return shells;
}

export const PSE_ELEMENTS: PseElement[] = RAW_ELEMENTS.map(([z, symbol, name, mass, en, state, category]) => ({
  z,
  symbol,
  name,
  mass,
  en,
  state,
  category,
  shells: computeElectronShells(z),
}));

export function getElementByZ(z: number): PseElement {
  return PSE_ELEMENTS.find((e) => e.z === z) || PSE_ELEMENTS[5]; // Standard: C
}
