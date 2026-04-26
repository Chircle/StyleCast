/* OutfitCard + OutfitSuggestionGrid with moodboard collage,
   hover-note overlay, and clickable shop-link rows. */
const { useState: useState2 } = React;

/* ---------- SVG Fashion Illustrations ----------
   Line-art silhouettes for each garment type, rendered in the outfit's
   palette. Like fashion illustration plates in a magazine editorial. */

const GARMENT_PATHS = {
  // === BASE LAYER ===
  'tee': {
    vb: '0 0 120 140',
    paths: ['M35 20 Q60 15 85 20 L90 55 Q90 110 85 130 L35 130 Q30 110 30 55 Z', 'M35 20 Q60 30 85 20'],
    type: 'top',
  },
  'tank': {
    vb: '0 0 120 140',
    paths: ['M40 15 L50 8 Q60 5 70 8 L80 15 L85 55 Q85 110 82 130 L38 130 Q35 110 35 55 Z'],
    type: 'top',
  },
  'blouse': {
    vb: '0 0 120 150',
    paths: ['M38 14 Q60 8 82 14 L84 18 L94 78 L90 80 L84 52 L86 142 L34 142 L36 52 L30 80 L26 78 L36 18 Z',
            'M50 14 Q55 22 60 14 Q65 22 70 14 Q75 22 82 14'],
    type: 'top',
  },
  'cami': {
    vb: '0 0 120 140',
    paths: ['M42 10 L48 5 Q60 2 72 5 L78 10 L82 130 L38 130 Z', 'M42 10 Q60 18 78 10'],
    type: 'top',
  },
  'henley': {
    vb: '0 0 120 140',
    paths: ['M35 20 Q60 15 85 20 L90 55 Q90 110 85 130 L35 130 Q30 110 30 55 Z', 'M35 20 Q60 30 85 20',
            'M57 20 L57 42 M55 26 L59 26 M55 33 L59 33'],
    type: 'top',
  },
  'polo': {
    vb: '0 0 120 140',
    paths: ['M35 22 Q60 16 85 22 L90 55 Q90 110 85 130 L35 130 Q30 110 30 55 Z',
            'M42 18 L42 12 Q60 6 78 12 L78 18', 'M57 22 L57 38 M55 28 L59 28'],
    type: 'top',
  },
  'bodysuit': {
    vb: '0 0 120 150',
    paths: ['M40 15 L50 8 Q60 5 70 8 L80 15 L85 55 Q85 120 80 145 L40 145 Q35 120 35 55 Z',
            'M40 15 Q60 22 80 15'],
    type: 'top',
  },
  'crop-top': {
    vb: '0 0 120 110',
    paths: ['M35 20 Q60 15 85 20 L88 50 Q88 80 85 100 L35 100 Q32 80 32 50 Z', 'M35 20 Q60 28 85 20'],
    type: 'top',
  },
  'long-sleeve': {
    vb: '0 0 120 140',
    paths: ['M38 18 Q60 12 82 18 L85 20 L95 80 L92 85 L85 55 L88 135 L32 135 L35 55 L28 85 L25 80 L35 20 Z', 'M38 18 Q60 25 82 18'],
    type: 'top',
  },
  'turtleneck-base': {
    vb: '0 0 120 140',
    paths: ['M38 18 Q60 12 82 18 L85 20 L95 80 L92 85 L85 55 L88 135 L32 135 L35 55 L28 85 L25 80 L35 20 Z',
            'M42 18 L42 8 Q60 4 78 8 L78 18'],
    type: 'top',
  },
  // === MID LAYERS ===
  'button-shirt': {
    vb: '0 0 120 150',
    paths: ['M36 18 Q60 10 84 18 L86 22 L98 88 L94 90 L86 55 L88 145 L58 145 L58 18 M58 18 L58 145 L32 145 L34 55 L26 90 L22 88 L34 22 Z',
            'M56 40 L56 42 M56 55 L56 57 M56 70 L56 72 M56 85 L56 87 M56 100 L56 102'],
    type: 'mid',
  },
  'knit-sweater': {
    vb: '0 0 120 150',
    paths: ['M36 20 Q60 14 84 20 L86 24 L96 85 L92 88 L86 55 L88 145 L32 145 L34 55 L28 88 L24 85 L34 24 Z', 'M36 20 Q60 30 84 20', 'M32 140 L88 140'],
    type: 'mid',
  },
  'cardigan': {
    vb: '0 0 120 150',
    paths: ['M36 20 Q60 14 84 20 L96 85 L92 88 L86 50 L88 145 L62 145 L62 20 M58 20 L58 145 L32 145 L34 50 L28 88 L24 85 Z',
            'M58 38 Q60 40 62 38 M58 55 Q60 57 62 55 M58 72 Q60 74 62 72'],
    type: 'mid',
  },
  'overshirt': {
    vb: '0 0 120 150',
    paths: ['M36 18 Q60 10 84 18 L86 22 L98 88 L94 90 L86 52 L88 145 L60 145 L60 18 M60 18 L60 145 L32 145 L34 52 L26 90 L22 88 L34 22 Z',
            'M36 42 L84 42 M36 44 L84 44'],
    type: 'mid',
  },
  'sweatshirt': {
    vb: '0 0 120 150',
    paths: ['M34 20 Q60 12 86 20 L88 24 L100 90 L96 92 L88 55 L90 145 L30 145 L32 55 L24 92 L20 90 L32 24 Z', 'M40 135 Q60 130 80 135'],
    type: 'mid',
  },
  'vest': {
    vb: '0 0 120 150',
    paths: ['M40 18 Q60 12 80 18 L82 22 L84 55 L86 145 L34 145 L36 55 L38 22 Z',
            'M55 18 L55 145 M65 18 L65 145'],
    type: 'mid',
  },
  'turtleneck': {
    vb: '0 0 120 150',
    paths: ['M36 22 Q60 16 84 22 L86 26 L96 85 L92 88 L86 55 L88 145 L32 145 L34 55 L28 88 L24 85 L34 26 Z',
            'M42 22 L42 10 Q60 5 78 10 L78 22'],
    type: 'mid',
  },
  'hoodie': {
    vb: '0 0 120 150',
    paths: ['M34 20 Q60 12 86 20 L88 24 L100 90 L96 92 L88 55 L90 145 L30 145 L32 55 L24 92 L20 90 L32 24 Z',
            'M40 135 Q60 130 80 135',
            'M42 20 Q48 8 60 5 Q72 8 78 20'],
    type: 'mid',
  },
  'pullover': {
    vb: '0 0 120 150',
    paths: ['M36 20 Q60 14 84 20 L86 24 L96 85 L92 88 L86 55 L88 145 L32 145 L34 55 L28 88 L24 85 L34 24 Z',
            'M36 20 Q60 30 84 20',
            'M34 60 L86 60 M34 62 L86 62', 'M34 80 L86 80 M34 82 L86 82', 'M34 100 L86 100 M34 102 L86 102'],
    type: 'mid',
  },
  // === OUTER LAYERS ===
  'trench': {
    vb: '0 0 130 180',
    paths: ['M32 18 Q65 8 98 18 L100 22 L115 95 L110 98 L102 60 L105 170 L68 170 L68 18 M62 18 L62 170 L25 170 L28 60 L20 98 L15 95 L30 22 Z',
            'M52 55 L78 55', 'M40 30 L45 34 L40 38', 'M90 30 L85 34 L90 38'],
    type: 'coat',
  },
  'wool-coat': {
    vb: '0 0 130 180',
    paths: ['M30 18 Q65 6 100 18 L102 24 L114 98 L110 100 L102 58 L105 172 L68 172 L68 18 M62 18 L62 172 L25 172 L28 58 L20 100 L16 98 L28 24 Z',
            'M30 18 Q65 32 100 18'],
    type: 'coat',
  },
  'puffer': {
    vb: '0 0 130 160',
    paths: ['M30 20 Q65 10 100 20 L102 25 L115 95 L108 98 L102 60 L104 150 L26 150 L28 60 L22 98 L15 95 L28 25 Z',
            'M30 45 Q65 42 100 45', 'M28 65 Q65 62 102 65', 'M26 85 Q65 82 104 85', 'M26 105 Q65 102 104 105', 'M26 125 Q65 122 104 125'],
    type: 'coat',
  },
  'leather-jacket': {
    vb: '0 0 130 180',
    paths: ['M32 18 Q65 10 98 18 L100 22 L112 90 L108 92 L100 55 L102 170 L28 170 L30 55 L22 92 L18 90 L30 22 Z',
            'M64 18 L64 170', 'M50 52 L80 52'],
    type: 'coat',
  },
  'blazer': {
    vb: '0 0 130 170',
    paths: ['M35 18 Q65 10 95 18 L97 22 L110 92 L106 94 L98 58 L100 165 L68 165 L68 18 M62 18 L62 165 L30 165 L32 58 L24 94 L20 92 L33 22 Z',
            'M50 22 L62 55 L68 55 L80 22'],
    type: 'coat',
  },
  'cape': {
    vb: '0 0 140 180',
    paths: ['M30 15 Q70 5 110 15 Q120 90 115 172 L25 172 Q20 90 30 15 Z', 'M48 15 Q70 25 92 15'],
    type: 'coat',
  },
  'rain-shell': {
    vb: '0 0 130 155',
    paths: ['M30 15 Q65 5 100 15 L118 90 L112 92 L104 55 L106 148 L24 148 L26 55 L18 92 L12 90 Z',
            'M45 15 L42 8 Q65 2 88 8 L85 15'],
    type: 'coat',
  },
  'bomber': {
    vb: '0 0 130 155',
    paths: ['M35 18 Q65 10 95 18 L97 22 L108 85 L104 88 L97 55 L99 145 L31 145 L33 55 L26 88 L22 85 L33 22 Z',
            'M35 18 Q65 26 95 18', 'M31 140 Q65 136 99 140'],
    type: 'coat',
  },
  'duster': {
    vb: '0 0 130 200',
    paths: ['M35 18 Q65 10 95 18 L97 22 L108 85 L104 88 L97 55 L100 192 L66 192 L66 18 M64 18 L64 192 L30 192 L33 55 L26 88 L22 85 L33 22 Z'],
    type: 'coat',
  },
  'parka': {
    vb: '0 0 130 185',
    paths: ['M30 15 Q65 5 100 15 L102 20 L115 92 L110 95 L102 58 L105 178 L25 178 L28 58 L20 95 L15 92 L28 20 Z',
            'M42 15 Q65 10 88 15 L86 8 Q65 2 44 8 Z',
            'M25 175 L105 175'],
    type: 'coat',
  },
  'shacket': {
    vb: '0 0 130 165',
    paths: ['M35 18 Q65 10 95 18 L97 22 L110 88 L106 90 L98 55 L100 158 L66 158 L66 18 M64 18 L64 158 L30 158 L32 55 L24 90 L20 88 L33 22 Z',
            'M36 55 L94 55 M36 57 L94 57'],
    type: 'coat',
  },
  // === BOTTOMS ===
  'trouser': {
    vb: '0 0 120 160',
    paths: ['M30 10 L90 10 L92 15 Q92 40 88 50 L95 155 L68 155 L62 50 L58 50 L52 155 L25 155 L32 50 Q28 40 28 15 Z'],
    type: 'bottom',
  },
  'jean': {
    vb: '0 0 120 160',
    paths: ['M32 10 L88 10 L90 15 Q90 38 86 48 L92 155 L66 155 L62 48 L58 48 L54 155 L28 155 L34 48 Q30 38 30 15 Z',
            'M32 12 L40 12 M80 12 L88 12', 'M58 10 L60 48'],
    type: 'bottom',
  },
  'midi-skirt': {
    vb: '0 0 120 150',
    paths: ['M35 10 L85 10 L88 15 Q92 40 95 145 L25 145 Q28 40 32 15 Z',
            'M42 18 L38 145 M50 15 L46 145 M58 14 L55 145 M66 14 L64 145 M74 15 L73 145 M82 18 L82 145'],
    type: 'bottom',
  },
  'mini-skirt': {
    vb: '0 0 120 110',
    paths: ['M38 10 L82 10 L85 15 Q90 50 95 100 L25 100 Q30 50 35 15 Z',
            'M38 10 L82 10'],
    type: 'bottom',
  },
  'maxi-skirt': {
    vb: '0 0 120 170',
    paths: ['M35 10 L85 10 L88 15 Q94 70 98 165 L22 165 Q26 70 32 15 Z',
            'M60 10 Q65 80 72 165'],
    type: 'bottom',
  },
  'short': {
    vb: '0 0 120 100',
    paths: ['M30 10 L90 10 L92 15 Q92 35 88 42 L92 92 L66 92 L62 42 L58 42 L54 92 L28 92 L32 42 Q28 35 28 15 Z'],
    type: 'bottom',
  },
  'culottes': {
    vb: '0 0 120 120',
    paths: ['M30 10 L90 10 L92 15 Q92 35 88 42 L98 112 L66 112 L62 42 L58 42 L54 112 L22 112 L32 42 Q28 35 28 15 Z'],
    type: 'bottom',
  },
  'cargo-pant': {
    vb: '0 0 120 160',
    paths: ['M30 10 L90 10 L92 15 Q92 40 88 50 L94 155 L66 155 L62 50 L58 50 L54 155 L26 155 L32 50 Q28 40 28 15 Z',
            'M34 75 L50 75 L50 95 L34 95 Z', 'M70 75 L86 75 L86 95 L70 95 Z'],
    type: 'bottom',
  },
  'wide-leg': {
    vb: '0 0 120 160',
    paths: ['M32 10 L88 10 L90 15 Q90 38 86 48 L98 155 L66 155 L62 48 L58 48 L54 155 L22 155 L34 48 Q30 38 30 15 Z'],
    type: 'bottom',
  },
  // === DRESSES ===
  'wrap-dress': {
    vb: '0 0 120 200',
    paths: ['M40 12 Q60 8 80 12 L82 18 L92 65 L88 68 L82 45 Q88 120 92 190 L28 190 Q32 120 38 45 L32 68 L28 65 L38 18 Z',
            'M55 12 Q68 80 85 190'],
    type: 'dress',
  },
  'shirt-dress': {
    vb: '0 0 120 200',
    paths: ['M38 14 Q60 8 82 14 L84 18 L96 72 L92 74 L84 48 Q88 120 92 185 L28 185 Q32 120 36 48 L28 74 L24 72 L36 18 Z',
            'M58 14 L58 185',
            'M56 40 L56 42 M56 60 L56 62 M56 80 L56 82 M56 100 L56 102 M56 120 L56 122 M56 140 L56 142'],
    type: 'dress',
  },
  'slip-dress': {
    vb: '0 0 120 210',
    paths: ['M44 8 L48 3 Q60 0 72 3 L76 8 Q82 60 86 200 L34 200 Q38 60 44 8 Z',
            'M44 8 Q60 16 76 8'],
    type: 'dress',
  },
  'mini-dress': {
    vb: '0 0 120 150',
    paths: ['M42 12 Q60 8 78 12 L80 16 L88 55 L85 58 L80 40 Q84 80 88 140 L32 140 Q36 80 40 40 L35 58 L32 55 L38 16 Z',
            'M42 12 Q60 18 78 12'],
    type: 'dress',
  },
  'midi-dress': {
    vb: '0 0 120 190',
    paths: ['M42 12 Q60 8 78 12 L80 16 L90 60 L86 62 L80 42 Q85 110 90 182 L30 182 Q35 110 40 42 L34 62 L30 60 L38 16 Z',
            'M42 12 Q60 18 78 12'],
    type: 'dress',
  },
  'maxi-dress': {
    vb: '0 0 120 220',
    paths: ['M42 12 Q60 6 78 12 L80 16 L88 55 L84 58 L80 40 Q86 130 94 210 L26 210 Q34 130 40 40 L36 58 L32 55 L38 16 Z',
            'M32 100 Q60 96 88 100', 'M30 145 Q60 140 90 145', 'M28 185 Q60 180 92 185'],
    type: 'dress',
  },
  'knit-dress': {
    vb: '0 0 120 195',
    paths: ['M40 14 Q60 8 80 14 L82 18 L92 65 L88 68 L82 44 Q86 110 88 188 L32 188 Q34 110 38 44 L32 68 L28 65 L38 18 Z',
            'M40 14 Q60 22 80 14', 'M32 182 L88 182'],
    type: 'dress',
  },
  'shift-dress': {
    vb: '0 0 120 185',
    paths: ['M42 12 Q60 8 78 12 L80 16 L82 55 L82 178 L38 178 L38 55 L38 16 Z',
            'M42 12 Q60 18 78 12'],
    type: 'dress',
  },
  // === SHOES ===
  'loafer': {
    vb: '0 0 120 70',
    paths: ['M15 35 Q15 20 40 18 L80 18 Q110 20 115 35 L115 42 Q115 55 80 58 L40 58 Q15 55 15 42 Z',
            'M40 18 Q60 25 80 18', 'M15 42 L115 42'],
    type: 'shoe',
  },
  'derby': {
    vb: '0 0 120 70',
    paths: ['M12 35 Q12 18 42 16 L82 16 Q112 18 118 35 L118 44 Q118 58 82 60 L42 60 Q12 58 12 44 Z',
            'M42 16 L48 28 L72 28 L78 16', 'M12 44 L118 44'],
    type: 'shoe',
  },
  'sneaker': {
    vb: '0 0 120 70',
    paths: ['M10 32 Q10 15 45 14 L75 14 Q108 14 115 28 L118 38 Q118 55 80 58 L40 58 Q10 55 10 40 Z',
            'M45 14 Q60 20 75 14', 'M10 40 L118 40', 'M30 40 L30 55 M60 40 L60 55 M90 40 L90 55'],
    type: 'shoe',
  },
  'mary-jane': {
    vb: '0 0 120 70',
    paths: ['M15 32 Q15 18 42 16 L82 16 Q112 18 115 32 L115 42 Q115 56 82 58 L42 58 Q15 56 15 42 Z',
            'M55 16 L55 5 Q60 2 65 5 L65 16', 'M15 42 L115 42'],
    type: 'shoe',
  },
  'ankle-boot': {
    vb: '0 0 100 110',
    paths: ['M25 8 L75 8 Q78 8 78 12 L80 65 Q80 68 85 72 L90 78 Q95 82 95 90 L95 100 Q95 105 80 105 L20 105 Q5 105 5 100 L5 90 Q5 82 10 78 L15 72 Q20 68 20 65 L22 12 Q22 8 25 8 Z',
            'M22 30 L78 30', 'M22 50 L78 50', 'M5 90 L95 90'],
    type: 'shoe',
  },
  'chelsea-boot': {
    vb: '0 0 100 110',
    paths: ['M25 8 L75 8 Q78 8 78 12 L80 65 Q80 68 85 72 L92 80 Q98 85 98 92 L98 100 Q98 105 82 105 L18 105 Q2 105 2 100 L2 92 Q2 85 8 80 L15 72 Q20 68 20 65 L22 12 Q22 8 25 8 Z',
            'M78 25 Q82 40 78 55', 'M22 25 Q18 40 22 55', 'M2 92 L98 92'],
    type: 'shoe',
  },
  'mule': {
    vb: '0 0 120 70',
    paths: ['M25 30 Q25 18 50 16 L85 16 Q112 18 115 30 L115 42 Q115 55 85 58 L50 58 Q25 56 25 42 Z',
            'M25 42 L115 42'],
    type: 'shoe',
  },
  'sandal': {
    vb: '0 0 120 70',
    paths: ['M15 40 Q15 32 40 30 L80 30 Q110 32 115 40 L115 48 Q115 58 80 60 L40 60 Q15 58 15 48 Z',
            'M35 20 Q60 15 85 20 L85 30 M35 30 L35 20', 'M55 18 L65 18 L65 30 M55 30 L55 18'],
    type: 'shoe',
  },
  'platform': {
    vb: '0 0 120 80',
    paths: ['M12 30 Q12 15 42 14 L82 14 Q112 15 115 30 L115 48 Q115 62 82 65 L42 65 Q12 62 12 48 Z',
            'M42 14 Q60 20 82 14', 'M12 48 L115 48', 'M12 55 L115 55'],
    type: 'shoe',
  },
  'ballet-flat': {
    vb: '0 0 120 60',
    paths: ['M15 30 Q15 18 42 16 L82 16 Q112 18 115 30 L115 38 Q115 50 82 52 L42 52 Q15 50 15 38 Z',
            'M55 16 Q60 22 65 16', 'M15 38 L115 38'],
    type: 'shoe',
  },
};

// Fallback silhouette by layer type
const FALLBACK_SILHOUETTES = {
  Base:  { vb: '0 0 120 140', paths: ['M35 20 Q60 15 85 20 L90 55 Q90 110 85 130 L35 130 Q30 110 30 55 Z'] },
  Mid:   { vb: '0 0 120 150', paths: ['M36 20 Q60 14 84 20 L96 85 L92 88 L86 55 L88 145 L32 145 L34 55 L28 88 L24 85 Z'] },
  Outer: { vb: '0 0 130 180', paths: ['M30 18 Q65 6 100 18 L114 98 L110 100 L102 58 L105 172 L25 172 L28 58 L20 100 L16 98 Z'] },
  Bottom:{ vb: '0 0 120 160', paths: ['M30 10 L90 10 L92 15 Q92 40 88 50 L95 155 L68 155 L62 50 L58 50 L52 155 L25 155 L32 50 Q28 40 28 15 Z'] },
  Dress: { vb: '0 0 120 200', paths: ['M40 12 Q60 8 80 12 L82 18 L92 65 L88 68 L82 45 Q88 120 92 190 L28 190 Q32 120 38 45 L32 68 L28 65 L38 18 Z'] },
  Shoes: { vb: '0 0 120 70',  paths: ['M15 35 Q15 20 40 18 L80 18 Q110 20 115 35 L115 42 Q115 55 80 58 L40 58 Q15 55 15 42 Z'] },
};

function getGarmentSVG(item, layer) {
  if (item) {
    const key = item.archetype || item.id;
    if (GARMENT_PATHS[key]) return GARMENT_PATHS[key];
  }
  return FALLBACK_SILHOUETTES[layer] || FALLBACK_SILHOUETTES.Base;
}

/* ---------- Pattern overlays for SVG ---------- */
function PatternDefs({ id, pattern, fg }) {
  if (!pattern || pattern === 'plain') return null;
  const patId = `${id}-pat`;
  const pats = {
    stripe: (
      <pattern id={patId} width="8" height="8" patternUnits="userSpaceOnUse">
        <line x1="0" y1="0" x2="0" y2="8" stroke={fg} strokeWidth="2" strokeOpacity="0.25" />
      </pattern>
    ),
    check: (
      <pattern id={patId} width="10" height="10" patternUnits="userSpaceOnUse">
        <rect width="5" height="5" fill={fg} fillOpacity="0.15" />
        <rect x="5" y="5" width="5" height="5" fill={fg} fillOpacity="0.15" />
      </pattern>
    ),
    dot: (
      <pattern id={patId} width="12" height="12" patternUnits="userSpaceOnUse">
        <circle cx="3" cy="3" r="1.8" fill={fg} fillOpacity="0.22" />
        <circle cx="9" cy="9" r="1.8" fill={fg} fillOpacity="0.22" />
      </pattern>
    ),
    floral: (
      <pattern id={patId} width="16" height="16" patternUnits="userSpaceOnUse">
        <circle cx="8" cy="8" r="2.5" fill={fg} fillOpacity="0.18" />
        <circle cx="5" cy="5" r="1" fill={fg} fillOpacity="0.12" />
        <circle cx="11" cy="5" r="1" fill={fg} fillOpacity="0.12" />
        <circle cx="5" cy="11" r="1" fill={fg} fillOpacity="0.12" />
        <circle cx="11" cy="11" r="1" fill={fg} fillOpacity="0.12" />
      </pattern>
    ),
    geo: (
      <pattern id={patId} width="14" height="14" patternUnits="userSpaceOnUse">
        <polygon points="7,1 13,7 7,13 1,7" fill="none" stroke={fg} strokeWidth="0.8" strokeOpacity="0.2" />
      </pattern>
    ),
    houndstooth: (
      <pattern id={patId} width="10" height="10" patternUnits="userSpaceOnUse">
        <path d="M0 0 L5 0 L5 5 Z" fill={fg} fillOpacity="0.18" />
        <path d="M5 5 L10 5 L10 10 Z" fill={fg} fillOpacity="0.18" />
      </pattern>
    ),
    plaid: (
      <pattern id={patId} width="16" height="16" patternUnits="userSpaceOnUse">
        <line x1="0" y1="4" x2="16" y2="4" stroke={fg} strokeWidth="1.5" strokeOpacity="0.15" />
        <line x1="0" y1="12" x2="16" y2="12" stroke={fg} strokeWidth="1.5" strokeOpacity="0.15" />
        <line x1="4" y1="0" x2="4" y2="16" stroke={fg} strokeWidth="1.5" strokeOpacity="0.15" />
        <line x1="12" y1="0" x2="12" y2="16" stroke={fg} strokeWidth="1.5" strokeOpacity="0.15" />
      </pattern>
    ),
    abstract: (
      <pattern id={patId} width="20" height="20" patternUnits="userSpaceOnUse">
        <path d="M5 2 Q10 8 15 2 Q20 10 15 18 Q10 12 5 18 Q0 10 5 2 Z" fill="none" stroke={fg} strokeWidth="0.7" strokeOpacity="0.18" />
      </pattern>
    ),
    animal: (
      <pattern id={patId} width="12" height="12" patternUnits="userSpaceOnUse">
        <ellipse cx="4" cy="4" rx="2.5" ry="3" fill={fg} fillOpacity="0.14" />
        <ellipse cx="9" cy="9" rx="2" ry="2.5" fill={fg} fillOpacity="0.10" />
      </pattern>
    ),
    paisley: (
      <pattern id={patId} width="18" height="18" patternUnits="userSpaceOnUse">
        <path d="M9 3 Q14 6 12 12 Q9 15 6 12 Q4 6 9 3 Z" fill="none" stroke={fg} strokeWidth="0.8" strokeOpacity="0.18" />
        <circle cx="9" cy="9" r="1.5" fill={fg} fillOpacity="0.12" />
      </pattern>
    ),
    colorblock: (
      <pattern id={patId} width="20" height="20" patternUnits="userSpaceOnUse">
        <rect x="0" y="0" width="10" height="20" fill={fg} fillOpacity="0.1" />
      </pattern>
    ),
  };
  return <defs>{pats[pattern] || null}</defs>;
}

/* ---------- MoodboardTile — SVG garment illustration ---------- */
function MoodboardTile({ item, color, layer, pattern, bg, fg, area }) {
  const svg = getGarmentSVG(item, layer);
  const name = item ? item.name : layer;
  const tileOpacity = area === 'hero' ? 0.92 : 0.82;
  const pat = pattern || (item && item.pattern) || 'plain';
  const tileId = `tile-${(item ? item.id : layer)}-${area}`;
  const patFill = pat !== 'plain' ? `url(#${tileId}-pat)` : 'none';

  return (
    <div className={`mb-tile mb-${area}`} style={{ background: bg }}>
      <svg viewBox={svg.vb} className="mb-silhouette" preserveAspectRatio="xMidYMid meet">
        <PatternDefs id={tileId} pattern={pat} fg={fg} />
        {svg.paths.map((d, i) => (
          <path key={i} d={d}
                fill={i === 0 ? fg : 'none'}
                fillOpacity={i === 0 ? 0.12 : 0}
                stroke={fg}
                strokeWidth={i === 0 ? '1.5' : '1'}
                strokeOpacity={tileOpacity}
                strokeLinecap="round"
                strokeLinejoin="round" />
        ))}
        {pat !== 'plain' && svg.paths[0] && (
          <path d={svg.paths[0]} fill={patFill} stroke="none" />
        )}
      </svg>
      <span className="mb-label mono">{pat !== 'plain' ? `${pat} · ` : ''}{color ? `${color} · ` : ''}{name}</span>
    </div>
  );
}

/* ---------- ShopItemRow — expandable layer with retailer buttons ---------- */
function ShopItemRow({ layer, item, color, t }) {
  const [open, setOpen] = useState2(false);
  const links = item ? SC.getShopLinks(item) : [];

  return (
    <div className={`shop-item-row ${open ? 'is-open' : ''}`}>
      <div className="layer-row" onClick={() => links.length && setOpen(o => !o)}
           style={{ cursor: links.length ? 'pointer' : 'default' }}>
        <dt className="mono">{t[layer.toLowerCase()] || layer}</dt>
        <dd>
          <span className="serif">{item && item.name}</span>
          {color && <span className="mono color-tag"> · {color}</span>}
          {links.length > 0 && <span className="shop-arrow mono">{open ? '▾' : '▸'}</span>}
        </dd>
      </div>
      {links.length > 0 && (
        <div className="shop-row">
          {links.map(l => (
            <a key={l.retailer} className="shop-btn mono"
               href={l.url} target="_blank" rel="noopener noreferrer"
               onClick={e => e.stopPropagation()}>
              {l.label} ↗
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

function OutfitCard({ outfit, city, etiquette, controls, t, index }) {
  const [hover, setHover] = useState2(false);
  const flags = SC.etiquetteFlagsForOutfit(outfit, etiquette);
  const [bg, fg] = outfit.palette;

  // Stable seed per outfit for deterministic images
  const baseSeed = Array.from(outfit.name).reduce((h, c) => ((h << 5) - h + c.charCodeAt(0)) | 0, 0);

  // Assign grid areas: hero = outer/mid/dress, then base, bottom, shoes
  const heroLayer = outfit.layers.find(l => l.layer === 'Outer')
                 || outfit.layers.find(l => l.layer === 'Dress')
                 || outfit.layers.find(l => l.layer === 'Mid')
                 || outfit.layers[0];

  // Build tile list — hero first (largest), then the rest
  const tiles = [];
  const used = new Set();
  if (heroLayer) {
    tiles.push({ ...heroLayer, area: 'hero', seed: baseSeed });
    used.add(heroLayer);
  }
  const areaSlots = ['top', 'side', 'corner', 'foot'];
  let slotIdx = 0;
  outfit.layers.forEach(l => {
    if (used.has(l) || slotIdx >= areaSlots.length) return;
    tiles.push({ ...l, area: areaSlots[slotIdx++], seed: baseSeed + slotIdx + index });
  });

  return (
    <article className={`outfit-card ${hover ? 'is-hover' : ''}`}
             onMouseEnter={() => setHover(true)}
             onMouseLeave={() => setHover(false)}>
      <div className="outfit-image moodboard" style={{ background: bg, color: fg }}>
        {/* Moodboard collage grid */}
        <div className="mb-grid">
          {tiles.map((tl, i) => (
            <MoodboardTile key={tl.area + i} item={tl.item} color={tl.color}
                           layer={tl.layer} pattern={tl.pattern}
                           bg={bg} fg={fg} area={tl.area} />
          ))}
        </div>

        {/* Index badge */}
        <span className="mb-idx mono" style={{ color: fg }}>
          {String(index + 1).padStart(2,'0')} / 03
        </span>
        <span className="mb-style mono" style={{ color: fg }}>
          {outfit.style.toUpperCase()}
        </span>

        {/* Hover "Stylist Note" overlay */}
        <div className="hover-note" role="group" aria-label={t.stylistNote}>
          <div className="hover-note-inner">
            <span className="kicker">{t.stylistNote}</span>
            <p className="serif">{outfit.stylistNote}</p>
            {flags.length > 0 && (
              <ul className="flag-list mono">
                {flags.map((f, i) => (
                  <li key={i} className={`flag flag-${f.status}`}>
                    <span className="flag-dot" />
                    <span className="flag-title">{f.title}</span>
                    <span className="flag-reason">{f.reason}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Inline etiquette badges */}
        {flags.length > 0 && (
          <div className="flag-badges">
            {flags.slice(0, 2).map((f, i) => (
              <span key={i} className={`badge badge-${f.status}`}>
                <span className="badge-dot" />
                <span className="mono">{f.title}</span>
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="outfit-meta">
        <div className="outfit-head">
          <h3 className="serif">{outfit.name}</h3>
          <span className="mono tagline">{t[outfit.context] || outfit.context} · {outfit.style}</span>
        </div>

        <dl className="layers">
          {outfit.layers.map((l, i) => (
            <ShopItemRow key={i} layer={l.layer} item={l.item} color={l.color} t={t} />
          ))}
        </dl>

        {outfit.accessories.length > 0 && (
          <div className="accessories">
            <span className="mono label">{t.accessories}</span>
            <span className="serif">{outfit.accessories.join(' · ')}</span>
          </div>
        )}
      </div>
    </article>
  );
}

function OutfitSuggestionGrid({ stop, controls, t }) {
  return (
    <div className="outfit-grid">
      {stop.outfits.map((o, i) => (
        <OutfitCard key={i} outfit={o} city={stop.city}
                    etiquette={stop.etiquette} controls={controls} t={t} index={i} />
      ))}
    </div>
  );
}

window.OutfitCard = OutfitCard;
window.OutfitSuggestionGrid = OutfitSuggestionGrid;
