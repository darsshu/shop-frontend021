export type ProductCategorySlug =
  | 'tile-adhesives'
  | 'grouts'
  | 'waterproofing-chemicals'
  | 'tile-cleaners';

export interface CatalogCategory {
  slug: ProductCategorySlug;
  name: string;
  shortName: string;
  description: string;
  image: string;
}

export interface CatalogSpecRow {
  property: string;
  result: string;
}

export interface CatalogGalleryImage {
  url: string;
  alt: string;
}

export interface CatalogProduct {
  slug: string;
  name: string;
  grade: string;
  category: ProductCategorySlug;
  categoryLabel: string;
  shortDescription: string;
  fullDescription: string[];
  packSize: string;
  packBadge: string;
  coverage?: string;
  accentColor: string;
  accentText: string;
  accentTint: string;
  containerType: 'bag' | 'bucket' | 'pouch' | 'bottle';
  packImage: string;
  heroScene: string;
  gallery: CatalogGalleryImage[];
  features: string[];
  applications: string[];
  specs: CatalogSpecRow[];
  safetyNotes?: string[];
  relatedSlugs: string[];
  showInHero?: boolean;
  components?: string[];
}

export interface CatalogCertificate {
  id: string;
  title: string;
  standard: string;
  summary: string;
  badge: string;
}

export interface CatalogApplicationArea {
  index: string;
  title: string;
  description: string;
  image: string;
  tags: string[];
}

export interface CatalogEnStandard {
  index: string;
  code: string;
  type: string;
  productSlug: string;
  productName: string;
  summary: string;
  accentColor: string;
  tensileForce: string;
}

/**
 * Product-line constants only.
 * Company name, logo, phone, WhatsApp, email, and address are ALWAYS loaded
 * dynamically from backend `settings` (/admin/settings).
 */
export const CATALOG_META = {
  tagline: 'Tile Adhesive | Epoxy Grout | Waterproofing Chemicals',
  bannerImage: '/images/catalog/banner.webp',
  aboutBannerImage: '/images/catalog/banner-about.webp',
  aboutImage: '/images/catalog/about.webp',
  disclaimerTemplate: (companyName: string) =>
    `The sole and exclusive remedy for a breach of this limited warranty is replacement of the ${companyName} product that is proved defective. In the event this sole and exclusive remedy fails of its essential purpose, ${companyName} liability is limited to the return of the original purchase price. The warranty shall only be valid subject to proper application/usage in accordance with industry standard guidelines. Cracking due to structural movement, excessive deflection or other failure in the substrate is also not covered. ${companyName} is not liable for any incidental or consequential damages.`,
};

export const PRODUCT_CATEGORIES: CatalogCategory[] = [
  {
    slug: 'tile-adhesives',
    name: 'Tile Adhesives',
    shortName: 'Adhesives',
    description:
      'Polymer modified EN 12004 classified adhesives (C1T to C2TE S1) for ceramic, vitrified, marble, granite & heavy-duty stone.',
    image: '/images/catalog/tile-adhesives.webp',
  },
  {
    slug: 'grouts',
    name: 'Grouts',
    shortName: 'Grouts',
    description:
      'Stain-free resin-based Epoxy Grout, polymer modified Tile Grout, and high-performance Grout Admix.',
    image: '/images/catalog/grouts.webp',
  },
  {
    slug: 'waterproofing-chemicals',
    name: 'Waterproofing Chemicals',
    shortName: 'Waterproofing',
    description:
      'Highly potent Styrene Butadiene (SBR) polymer liquid for waterproofing, bond coating & repair mortars.',
    image: '/images/catalog/waterproofing-chemicals.webp',
  },
  {
    slug: 'tile-cleaners',
    name: 'Tile Cleaners',
    shortName: 'Cleaners',
    description:
      'Fast-acting heavy duty acid-based cleaner engineered for cement film, efflorescence & lime scale removal.',
    image: '/images/catalog/tile-cleaners.webp',
  },
];

export const RELEXBOND_PRODUCTS: CatalogProduct[] = [
  {
    slug: 'super-power',
    name: 'SUPER POWER',
    grade: 'TYPE-1-C1T',
    category: 'tile-adhesives',
    categoryLabel: 'Tile Adhesives',
    shortDescription:
      'Tile Fixing Adhesive for Internal Wall & Floor Applications',
    fullDescription: [
      'SUPER POWER is a polymer modified adhesive for fixing ceramic tiles on internal walls and floors. It offers good strength in interior situations with easy mixing and application.',
      'SUPER POWER meets the adhesion requirements of ISO certificate specification for Adhesive for use with ceramic tiles.',
    ],
    packSize: '20kg',
    packBadge: 'TYPE-1-C1T',
    coverage:
      'Approximately 5 to 5.5 m²/20kg @3mm thickness when using a thin trowel',
    accentColor: '#14479a',
    accentText: '#ffffff',
    accentTint: '#dee5f1',
    containerType: 'bag',
    packImage: '/images/catalog/super-power-c1t-20kg.webp',
    heroScene: '/images/catalog/super-power-application.webp',
    gallery: [
      {
        url: '/images/catalog/super-power-c1t-20kg.webp',
        alt: 'SUPER POWER TYPE-1-C1T 20kg bag',
      },
      {
        url: '/images/catalog/super-power-application.webp',
        alt: 'SUPER POWER application view',
      },
    ],
    features: [
      'Suitable for fixing ceramic tiles for floor & walls',
      'Polymer modified adhesive',
      'Good strength & interior situations',
      'Easy mixing & application',
      'Meets the adhesion requirements of ISO certificate specification for adhesive for use with ceramic tiles',
    ],
    applications: [
      'Applying ceramic wall tiles on wall internally (300×300mm, 400×400mm)',
      'Applying vitrified tiles on floor (600×600mm, 600×1200mm, 800×800mm, 800×1200mm)',
    ],
    specs: [
      { property: 'Appearance', result: 'Free flowing powder' },
      { property: 'Colour', result: 'Grey' },
      { property: 'Pot life @ 25°C, minutes', result: '35 to 45' },
      { property: 'Open time, minutes', result: '>20' },
      { property: 'Adjustability time, minutes', result: '5' },
      { property: 'Trafficable time, Hrs', result: '24' },
      { property: 'Shear adhesion, Mpa', result: '8–10' },
      { property: 'Tensile adhesion strength, 14 days', result: '>750 N Force' },
      { property: 'EN 12004 Standards', result: 'C1 (Type-1)' },
    ],
    relatedSlugs: ['horse-power', 'bull-power', 'extra-power'],
    showInHero: true,
  },
  {
    slug: 'horse-power',
    name: 'HORSE POWER',
    grade: 'TYPE-2-C2T',
    category: 'tile-adhesives',
    categoryLabel: 'Tile Adhesives',
    shortDescription:
      'Interior & exterior wall & floor tile / stone adhesive / tile on tile',
    fullDescription: [
      'HORSE POWER is a high polymer modified adhesive for walls and floors in interiors and exteriors, including tile on tile and stone. It combines high strength with easy mixing, smooth application and better workability.',
      'HORSE POWER meets the performance requirements of ISO certificate specification for adhesive for use with ceramic tiles & stones.',
    ],
    packSize: '20kg',
    packBadge: 'TYPE-2-C2T',
    coverage:
      'Approximately 4.5 to 5 m²/20kg @3mm thickness when using a thin trowel',
    accentColor: '#f47b20',
    accentText: '#152019',
    accentTint: '#fdede0',
    containerType: 'bag',
    packImage: '/images/catalog/horse-power-c2t-20kg.webp',
    heroScene: '/images/catalog/horse-power-application.webp',
    gallery: [
      {
        url: '/images/catalog/horse-power-c2t-20kg.webp',
        alt: 'HORSE POWER TYPE-2-C2T 20kg bag',
      },
      {
        url: '/images/catalog/horse-power-application.webp',
        alt: 'HORSE POWER application view',
      },
    ],
    features: [
      'High polymer modified adhesive',
      'Easy mixing & smooth application & better workability',
      'High strength',
      'For use on walls and floors in interior & exteriors',
      'Meets the performance requirements of ISO certificate specification for adhesive for use with ceramic tiles & stones',
    ],
    applications: [
      'Applying tile on tile wall and floor',
      'Applying vitrified tiles on wall internally (600×600mm, 600×1200mm, 800×800mm, 800×1200mm) up to 10 feet',
      'Applying window & door granites',
    ],
    specs: [
      { property: 'Appearance', result: 'Free flowing powder' },
      { property: 'Colour', result: 'Grey' },
      { property: 'Pot life @ 25°C, minutes', result: '35 to 45' },
      { property: 'Open time, minutes', result: '>20' },
      { property: 'Adjustability time, minutes', result: '5' },
      { property: 'Trafficable time, Hrs', result: '24' },
      { property: 'Shear adhesion, Mpa', result: '8–10' },
      { property: 'Tensile adhesion strength, 14 days', result: '>1550 N Force' },
      { property: 'EN 12004 Standards', result: 'C2T (Type-2)' },
    ],
    relatedSlugs: ['super-power', 'bull-power', 'extra-power'],
    showInHero: true,
  },
  {
    slug: 'bull-power',
    name: 'BULL POWER',
    grade: 'TYPE-3-C2TE',
    category: 'tile-adhesives',
    categoryLabel: 'Tile Adhesives',
    shortDescription:
      'Interior & Exterior, Wall & Floor Tiles, Italian Marble & Stone',
    fullDescription: [
      'BULL POWER is a high polymer modified adhesive for interior and exterior wall and floor tiles, Italian marble and stone. It offers high strength and water resistance with easy mixing, smooth application and better workability.',
      'BULL POWER meets the performance requirements of ISO certificate specification for adhesives for use with wall tiles, floor tiles, marbles, granites & stones.',
    ],
    packSize: '20kg',
    packBadge: 'TYPE-3-C2TE',
    coverage:
      'Approximately 5 to 5.5 m²/20kg @3mm thickness when using a thin trowel',
    accentColor: '#35a047',
    accentText: '#ffffff',
    accentTint: '#e3f2e5',
    containerType: 'bag',
    packImage: '/images/catalog/bull-power-c2te-20kg.webp',
    heroScene: '/images/catalog/bull-power-application.webp',
    gallery: [
      {
        url: '/images/catalog/bull-power-c2te-20kg.webp',
        alt: 'BULL POWER TYPE-3-C2TE 20kg bag',
      },
      {
        url: '/images/catalog/bull-power-application.webp',
        alt: 'BULL POWER application view',
      },
    ],
    features: [
      'High polymer modified adhesive',
      'Easy mixing & smooth application & better workability',
      'For use on walls & floor in interior & exterior',
      'High strength & water resistance',
      'Meets the performance requirements of ISO certificate specification for wall tiles, floor tiles, marbles, granites & stones',
    ],
    applications: [
      'Applying vitrified tile on tile on wall and floor, tiles on wall and floor externally (600×600mm, 600×1200mm, 800×800mm, 800×1200mm, 1000×1000mm) up to 30 feet',
      'Applying small size marble & granites on wall externally (up to 800×1200mm), use also in swimming pools',
    ],
    specs: [
      { property: 'Appearance', result: 'Free flowing powder' },
      { property: 'Colour', result: 'Grey / White' },
      { property: 'Pot life @ 25°C, minutes', result: '35 to 45' },
      { property: 'Open time, minutes', result: '>20' },
      { property: 'Adjustability time, minutes', result: '5' },
      { property: 'Trafficable time, Hrs', result: '24' },
      { property: 'Shear adhesion, Mpa', result: '8–10' },
      { property: 'Tensile adhesion strength, 14 days', result: '>1950 N Force' },
      { property: 'EN 12004 Standards', result: 'C2TE (Type-3)' },
    ],
    relatedSlugs: ['super-power', 'horse-power', 'extra-power'],
    showInHero: true,
  },
  {
    slug: 'extra-power',
    name: 'EXTRA POWER',
    grade: 'TYPE-4-C2TE S1',
    category: 'tile-adhesives',
    categoryLabel: 'Tile Adhesives',
    shortDescription:
      'Interior & Exterior Heavy Duty Tiles, Marble & Stone.',
    fullDescription: [
      'EXTRA POWER is a premium multi use adhesive, very high polymer modified, for interior and exterior heavy duty tiles, marble and stone. It offers very high performance and strength with excellent water and frost resistance and excellent tensile and shear adhesion.',
      'EXTRA POWER exceeds the requirements of ISO certificate specification for adhesive for use wall tiles, floor tiles, marbles, granites and stones.',
    ],
    packSize: '20kg',
    packBadge: 'TYPE-4-C2TE S1',
    coverage:
      'Approximately 4.5 to 5 m²/20kg @3mm thickness when using a thin trowel',
    accentColor: '#a02390',
    accentText: '#ffffff',
    accentTint: '#f2e0ef',
    containerType: 'bag',
    packImage: '/images/catalog/extra-power-c2te-s1-20kg.webp',
    heroScene: '/images/catalog/extra-power-application.webp',
    gallery: [
      {
        url: '/images/catalog/extra-power-c2te-s1-20kg.webp',
        alt: 'EXTRA POWER TYPE-4-C2TE S1 20kg bag',
      },
      {
        url: '/images/catalog/extra-power-application.webp',
        alt: 'EXTRA POWER application view',
      },
    ],
    features: [
      'Very high polymer modified',
      'Very high performance & strength',
      'Premium multi use adhesive',
      'Excellent water & frost resistance',
      'Excellent tensile & shear adhesion',
      'Exceeds the requirements of ISO certificate specification for wall tiles, floor tiles, marbles, granites and stones',
    ],
    applications: [
      'Applying vitrified tile on tile & vitrified slabs on wall externally (1000×1000mm, 1200×2400mm, 750×1500mm) up to 30 feet',
      'Applying vitrified tiles on wall externally (600×1200mm, 800×800mm, 800×1200mm) up to 40 feet',
      'Applying natural stone marble & granites on wall externally up to 30 feet, use also in swimming pools',
    ],
    specs: [
      { property: 'Appearance', result: 'Free flowing powder' },
      { property: 'Colour', result: 'Grey' },
      { property: 'Pot life @ 25°C, minutes', result: '35 to 45' },
      { property: 'Open time, minutes', result: '>20' },
      { property: 'Adjustability time, minutes', result: '5' },
      { property: 'Trafficable time, Hrs', result: '24' },
      { property: 'Shear adhesion, Mpa', result: '8–10' },
      { property: 'Tensile adhesion strength, 14 days', result: '>2250 N Force' },
      { property: 'EN 12004 Standards', result: 'C2TE S1 (Type-4)' },
    ],
    relatedSlugs: ['super-power', 'horse-power', 'bull-power'],
    showInHero: true,
  },
  {
    slug: 'epoxy-grout',
    name: 'EPOXY GROUT',
    grade: 'RESIN BASED',
    category: 'grouts',
    categoryLabel: 'Grouts',
    shortDescription: 'Resin Based Grouts, Normal & Sparkle',
    fullDescription: [
      'EPOXY GROUT is a resin based grout for floor and wall, available in Normal and Sparkle. It is stain free and color fast, resists chemicals and temperature, and is easy to install, clean and maintain.',
      'The system is supplied as Part-A Resin, Part-B Hardener and Part-C Filler Powder.',
    ],
    packSize: '1 Kg & 5 Kg',
    packBadge: '1 Kg & 5 Kg',
    coverage:
      'Consumption depends on joint width, size of tiles and good workmanship.',
    accentColor: '#a6ce39',
    accentText: '#152019',
    accentTint: '#f3f8e3',
    containerType: 'bucket',
    packImage: '/images/catalog/epoxy-grout-5kg.webp',
    heroScene: '/images/catalog/epoxy-grout-application.webp',
    gallery: [
      {
        url: '/images/catalog/epoxy-grout-5kg.webp',
        alt: 'EPOXY GROUT 5 Kg pack',
      },
      {
        url: '/images/catalog/epoxy-grout-1kg.webp',
        alt: 'EPOXY GROUT 1 Kg pack',
      },
      {
        url: '/images/catalog/epoxy-grout-part-a-resin-1kg.webp',
        alt: 'Epoxy Grout Part A Resin 1kg',
      },
      {
        url: '/images/catalog/epoxy-grout-part-a-resin-200gm.webp',
        alt: 'Epoxy Grout Part A Resin 200gm',
      },
      {
        url: '/images/catalog/epoxy-grout-part-b-hardener-500gm.webp',
        alt: 'Epoxy Grout Part B Hardener 500gm',
      },
      {
        url: '/images/catalog/epoxy-grout-part-b-hardener-100gm.webp',
        alt: 'Epoxy Grout Part B Hardener 100gm',
      },
      {
        url: '/images/catalog/epoxy-grout-part-c-filler-700gm.webp',
        alt: 'Epoxy Grout Part C Filler 700gm',
      },
      {
        url: '/images/catalog/epoxy-grout-application.webp',
        alt: 'EPOXY GROUT application view',
      },
    ],
    components: [
      'Part-A Resin (1 kg / 200 gm)',
      'Part-B Hardener (500 gm / 100 gm)',
      'Part-C Filler Powder (700 gm / matching pack)',
    ],
    features: [
      'Stain free',
      'Chemical & temperature resistance',
      'Color Fast',
      'Easy maintenance',
      'Easy to install and clean',
      'Available in Normal & Sparkle range',
    ],
    applications: [
      'Kitchens & Bathrooms',
      'Swimming Pools & Fountains',
      'Hospitals, Operation Theatres & Sterilization Rooms',
      'Restaurants, Cafeterias & High Traffic Areas',
    ],
    specs: [
      { property: 'Shear Adhesion Strength', result: '>2 N/m²' },
      { property: 'Abrasion Resistance', result: '=250 mm²' },
      { property: 'Mechanical Flexural Strength', result: '=30 N/mm²' },
      { property: 'Compressive Strength', result: '=45 N/mm²' },
      { property: 'Water Absorption', result: 'Nil (1)' },
      { property: 'Tensile Adhesion (14 day Air) — Set 1', result: '>4.5 kN Dry Condition' },
      { property: 'Tensile Adhesion (14 day Air) — Set 2', result: '>3.6 kN Dry Condition' },
    ],
    relatedSlugs: ['tile-grout', 'grout-admix', 'super-power'],
    showInHero: true,
  },
  {
    slug: 'tile-grout',
    name: 'TILE GROUT',
    grade: 'POLYMER MODIFIED',
    category: 'grouts',
    categoryLabel: 'Grouts',
    shortDescription: 'Polymer Modified Grout for Wall & Floor Tile Joints',
    fullDescription: [
      'TILE GROUT is a polymer modified grout for wall and floor tile joints, in interiors and exteriors. It is non shrink, durable and easy to use, with good compressive strength and abrasion resistance, and is available in a range of colors.',
    ],
    packSize: '1 Kg',
    packBadge: '1 Kg',
    coverage:
      'Consumption depends on joint width, size of tiles and good workmanship.',
    accentColor: '#fdc010',
    accentText: '#152019',
    accentTint: '#fff6de',
    containerType: 'pouch',
    packImage: '/images/catalog/tile-grout-1kg.webp',
    heroScene: '/images/catalog/tile-grout-application.webp',
    gallery: [
      {
        url: '/images/catalog/tile-grout-1kg.webp',
        alt: 'TILE GROUT 1 Kg pack',
      },
      {
        url: '/images/catalog/tile-grout-application.webp',
        alt: 'TILE GROUT application view',
      },
    ],
    features: [
      'Polymer modified grout',
      'Good compressive strength',
      'Available in range of colors',
      'Easy to use',
      'Non shrink',
      'Durable & abrasion resistant',
    ],
    applications: [
      'Walls & Floors',
      'Interiors & Exteriors',
      'Dry Areas & Work Tops',
    ],
    specs: [
      { property: 'Pot Life @ 30°C, Minutes', result: '60' },
      { property: 'Open Time, Minutes', result: '60' },
      { property: 'Adjustability, Minutes', result: '15–20' },
      { property: 'Initial Set @ RT, Hours', result: '2' },
      { property: 'Final Set @ RT, Hours', result: '8' },
      { property: 'Shrinkage, %', result: '>0.1' },
      { property: 'Water Absorption, %', result: '8.3' },
    ],
    relatedSlugs: ['epoxy-grout', 'grout-admix', 'super-power'],
  },
  {
    slug: 'grout-admix',
    name: 'GROUT ADMIX',
    grade: 'ADDITIVE',
    category: 'grouts',
    categoryLabel: 'Grouts',
    shortDescription: 'Polymer Modified Grout Additive',
    fullDescription: [
      'GROUT ADMIX is a polymer modified grout additive supplied in a convenient 200 ml pack designed to pair with cementitious tile grouts for enhanced performance.',
    ],
    packSize: '200 ml',
    packBadge: '200 ml',
    accentColor: '#a6ce39',
    accentText: '#152019',
    accentTint: '#f3f8e3',
    containerType: 'bottle',
    packImage: '/images/catalog/grout-admix-200ml.webp',
    heroScene: '/images/catalog/tile-grout-application.webp',
    gallery: [
      {
        url: '/images/catalog/grout-admix-200ml.webp',
        alt: 'GROUT ADMIX 200 ml bottle',
      },
    ],
    features: [
      'Polymer modified grout additive',
      'Convenient 200 ml pack format',
      'Pairs with cementitious Tile Grout systems',
    ],
    applications: [
      'Wall and floor tile grout modification',
      'Interior & exterior joint filling enhancement',
    ],
    specs: [
      { property: 'Product Type', result: 'Polymer modified grout additive' },
      { property: 'Pack Size', result: '200 ml' },
    ],
    relatedSlugs: ['epoxy-grout', 'tile-grout', 'super-power'],
  },
  {
    slug: 'sbr',
    name: 'SBR',
    grade: 'WATERPROOFING',
    category: 'waterproofing-chemicals',
    categoryLabel: 'Waterproofing Chemicals',
    shortDescription:
      'Highly Potent & Versatile SBR based Liquid for Waterproofing',
    fullDescription: [
      'SBR is a highly potent and versatile styrene butadiene polymer liquid for repair and waterproofing. Used as a bonding agent, its high bond strength prevents leakage and dampness, enhances the strength of a repair mortar and provides durability.',
    ],
    packSize: '500 ml, 1 Ltr & 5 Ltr',
    packBadge: '500ml · 1L · 5L',
    coverage: '70–80 sq. feet per kg in 2 coats',
    accentColor: '#a6ce39',
    accentText: '#152019',
    accentTint: '#f3f8e3',
    containerType: 'bottle',
    packImage: '/images/catalog/sbr-5ltr.webp',
    heroScene: '/images/catalog/sbr-application.webp',
    gallery: [
      {
        url: '/images/catalog/sbr-5ltr.webp',
        alt: 'SBR Waterproofing Liquid 5 Ltr',
      },
      {
        url: '/images/catalog/sbr-application.webp',
        alt: 'SBR waterproofing application',
      },
    ],
    features: [
      'Excellent coverage: 70–80 sq. ft per kg in 2 coats — economical with less material wastage',
      'Material does not fall back or rebound when used as a bonding agent',
      'High bond strength prevents leakage & dampness',
      'Enhances strength of repair mortar & provides durability',
    ],
    applications: [
      'Bond coating for old-to-new concrete and plaster',
      'Waterproof repair plaster',
      'Crack repair',
      'Coating for prevention of corrosion in rebars',
      'Efflorescence (salt petre / damp surfaces) treatment',
    ],
    specs: [
      { property: 'Type', result: 'Styrene Butadiene polymer liquid' },
      { property: 'Colour', result: 'White' },
      { property: 'Specific gravity', result: '1.02 ± 0.02' },
      { property: 'Storage condition', result: 'Free from Frost' },
      { property: 'Solid content', result: '44 ± 1%' },
      { property: 'Hard dry', result: '5–6 Hours' },
      { property: 'For best result', result: 'Use before 1 year if unopened' },
      { property: 'Consumption', result: '1 Kg covers 70–80 sq.ft in 2 coats' },
      { property: 'Proportion Mix 1:4:7', result: 'Super Latex : Water : Cement' },
    ],
    relatedSlugs: ['super-power', 'horse-power', 'bull-power'],
    showInHero: true,
  },
  {
    slug: 'tile-cleaner',
    name: 'TILE CLEANER',
    grade: 'HEAVY DUTY',
    category: 'tile-cleaners',
    categoryLabel: 'Tile Cleaners',
    shortDescription: 'Fast Acting Wall & Floor Tile Cleaner',
    fullDescription: [
      'TILE CLEANER is a powerful, heavy duty, acid based cleaner for ceramic tile floors and walls. It is designed for removal of cement film residues, efflorescence and lime scale, and can be applied to both horizontal and vertical surfaces.',
    ],
    packSize: '500 ml, 1 Ltr & 5 Ltr',
    packBadge: '500ml · 1L · 5L',
    accentColor: '#fdd017',
    accentText: '#152019',
    accentTint: '#fff8df',
    containerType: 'bottle',
    packImage: '/images/catalog/tile-cleaner-1ltr.webp',
    heroScene: '/images/catalog/tile-cleaner-application.webp',
    gallery: [
      {
        url: '/images/catalog/tile-cleaner-1ltr.webp',
        alt: 'TILE CLEANER 1 Ltr bottle',
      },
      {
        url: '/images/catalog/tile-cleaner-application.webp',
        alt: 'TILE CLEANER application view',
      },
    ],
    features: [
      'Powerful, heavy duty, acid based cleaner for ceramic tile floors and walls',
      'Easily applied to both horizontal and vertical surfaces where it remains in contact with the area',
      'Designed for removal of cement film residues, efflorescence and lime scale',
      'Usable as a general-purpose cleaner on other acid-resistant surfaces',
    ],
    applications: [
      'Walls & floors — interiors and exteriors',
      'Dry & wet areas',
      'Showers & swimming pools',
    ],
    safetyNotes: [
      'Do not use on surfaces that are not resistant to acid such as marble or terrazzo.',
      'Do not use bare hands — always wear protective hand gloves while using tile cleaner.',
      'Highly reactive to skin.',
    ],
    specs: [
      { property: 'Product Type', result: 'Heavy duty acid-based tile cleaner' },
      { property: 'Application', result: 'Horizontal & vertical ceramic surfaces' },
      { property: 'Removes', result: 'Cement film, efflorescence & lime scale' },
      { property: 'Pack Sizes', result: '500 ml, 1 Ltr & 5 Ltr' },
    ],
    relatedSlugs: ['super-power', 'horse-power', 'bull-power'],
  },
];

export const RELEXBOND_CERTIFICATES: CatalogCertificate[] = [
  {
    id: 'iso-9001',
    title: 'ISO 9001:2015',
    standard: 'Quality Management System',
    summary:
      'Certified quality management system covering manufacturing consistency and testing discipline.',
    badge: 'ISO',
  },
  {
    id: 'type-2-bond',
    title: 'Type 2 Bond Strength',
    standard: 'C2T Laboratory Report',
    summary:
      'Verified tensile adhesion bond strength test documentation for HORSE POWER (TYPE-2-C2T).',
    badge: 'C2T',
  },
  {
    id: 'type-2-slip',
    title: 'Type 2 Slip Resistance',
    standard: 'C2T Slip Test Report',
    summary:
      'Laboratory-verified vertical slip resistance report for wall and floor tile-on-tile fixing.',
    badge: 'C2T',
  },
  {
    id: 'type-3-bond',
    title: 'Type 3 Bond Strength',
    standard: 'C2TE Laboratory Report',
    summary:
      'Verified high tensile adhesion test report for BULL POWER (TYPE-3-C2TE) stone & marble fixing.',
    badge: 'C2TE',
  },
  {
    id: 'type-3-slip',
    title: 'Type 3 Slip Resistance',
    standard: 'C2TE Slip Test Report',
    summary:
      'Extended open-time & vertical slip resistance test report for exterior and pool installations.',
    badge: 'C2TE',
  },
];

export const RELEXBOND_APPLICATIONS: CatalogApplicationArea[] = [
  {
    index: '01',
    title: 'Tile fixing',
    description:
      'Ceramic and vitrified tiles, marble, granite and natural stone on walls and floors.',
    image: '/images/catalog/application-tile-fixing.webp',
    tags: ['Ceramic', 'Vitrified', 'Marble & Granite'],
  },
  {
    index: '02',
    title: 'Wet areas',
    description: 'Kitchens, bathrooms, swimming pools and fountains.',
    image: '/images/catalog/application-wet-areas.webp',
    tags: ['Kitchens', 'Bathrooms', 'Pools'],
  },
  {
    index: '03',
    title: 'Repair & waterproofing',
    description: 'Bond coating, waterproof repair plaster and crack repair.',
    image: '/images/catalog/application-waterproofing.webp',
    tags: ['Bond Coating', 'Repair Mortar', 'Leakage Control'],
  },
  {
    index: '04',
    title: 'High traffic areas',
    description:
      'Hospitals, operation theatres, restaurants and cafeterias.',
    image: '/images/catalog/application-high-traffic.webp',
    tags: ['Hospitals', 'Restaurants', 'Commercial'],
  },
];

export const EN_12004_STANDARDS: CatalogEnStandard[] = [
  {
    index: '01',
    code: 'C1 (Type-1)',
    type: 'TYPE-1-C1T',
    productSlug: 'super-power',
    productName: 'SUPER POWER',
    summary: 'Internal wall and floor ceramic & vitrified tile applications.',
    accentColor: '#14479a',
    tensileForce: '>750 N',
  },
  {
    index: '02',
    code: 'C2T (Type-2)',
    type: 'TYPE-2-C2T',
    productSlug: 'horse-power',
    productName: 'HORSE POWER',
    summary: 'Interior & exterior wall & floor, tile on tile, window & door granites.',
    accentColor: '#f47b20',
    tensileForce: '>1550 N',
  },
  {
    index: '03',
    code: 'C2TE (Type-3)',
    type: 'TYPE-3-C2TE',
    productSlug: 'bull-power',
    productName: 'BULL POWER',
    summary: 'Wall and floor tiles, Italian marble, stone & swimming pools up to 30 ft.',
    accentColor: '#35a047',
    tensileForce: '>1950 N',
  },
  {
    index: '04',
    code: 'C2TE S1 (Type-4)',
    type: 'TYPE-4-C2TE S1',
    productSlug: 'extra-power',
    productName: 'EXTRA POWER',
    summary: 'Heavy-duty tiles, large slabs, marble & stone up to 40 ft externally.',
    accentColor: '#a02390',
    tensileForce: '>2250 N',
  },
];

export const WHY_CHOOSE_PILLARS = [
  {
    title: 'Consistent product quality',
    description: 'Driven by a commitment to quality, performance, and reliability.',
    icon: 'ShieldCheck',
  },
  {
    title: 'Dependable performance',
    description:
      'Strong bonding, durable finishes, effective waterproofing, and long-lasting protection.',
    icon: 'Layers',
  },
  {
    title: 'EN 12004 classified range',
    description:
      'Complete adhesive grades from C1T to C2TE S1 engineered to meet modern ceramic and stone demands.',
    icon: 'Award',
  },
  {
    title: 'Customer-focused approach',
    description:
      'Lasting relationships with dealers, distributors, contractors, architects, and construction professionals.',
    icon: 'Headphones',
  },
];

export const TICKER_QUALITIES = [
  'Strong bond',
  'Durable performance',
  'Interior & exterior use',
  'Polymer modified',
  'EN 12004 classified',
  'ISO 9001:2015 certified',
];

export function getProductBySlug(slug: string): CatalogProduct | undefined {
  return RELEXBOND_PRODUCTS.find((p) => p.slug === slug);
}

export function getProductsByCategory(
  category?: string
): CatalogProduct[] {
  if (!category || category === 'all') return RELEXBOND_PRODUCTS;
  return RELEXBOND_PRODUCTS.filter((p) => p.category === category);
}
