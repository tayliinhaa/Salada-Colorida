import {
  DEFAULT_AVATAR,
  EYE_COLORS,
  HAIR_COLORS,
  OUTFIT_COLORS,
  SKIN_TONES,
} from '../data/avatarCatalog.js';

let uidCounter = 0;

function pick(list, id) {
  return list.find((item) => item.id === id) || list[0];
}

function renderBackHair(style, hairHex, hairHighlight) {
  switch (style) {
    case 'longo_ondulado':
      return `
        <path d="M84 95 C72 135, 76 195, 86 226 C98 232, 112 222, 116 205 L144 205 C148 222, 162 232, 174 226 C184 195, 188 135, 176 95 Z" fill="${hairHex}" />
        <path d="M88 125 C82 160, 84 192, 92 214" stroke="${hairHighlight}" stroke-width="4" stroke-linecap="round" fill="none" opacity="0.45" />
        <path d="M172 125 C178 160, 176 192, 168 214" stroke="${hairHighlight}" stroke-width="4" stroke-linecap="round" fill="none" opacity="0.45" />
      `;
    case 'bob_elegante':
      return `
        <path d="M84 92 C76 122, 78 156, 94 166 L166 166 C182 156, 184 122, 176 92 Z" fill="${hairHex}" />
      `;
    case 'coque_cozy':
      return `
        <circle cx="130" cy="48" r="22" fill="${hairHex}" />
        <path d="M116 44 C124 34, 138 34, 144 44" stroke="${hairHighlight}" stroke-width="3" stroke-linecap="round" fill="none" opacity="0.55" />
      `;
    case 'rabo_de_cavalo':
      return `
        <path d="M150 76 C178 86, 190 132, 176 184 C166 186, 158 172, 162 146 C165 124, 158 98, 144 88 Z" fill="${hairHex}" />
        <ellipse cx="152" cy="82" rx="7" ry="5" fill="#D8AD79" />
      `;
    case 'cacheado_volumoso':
      return `
        <g fill="${hairHex}">
          <circle cx="84" cy="96" r="18" />
          <circle cx="78" cy="120" r="18" />
          <circle cx="84" cy="144" r="16" />
          <circle cx="176" cy="96" r="18" />
          <circle cx="182" cy="120" r="18" />
          <circle cx="176" cy="144" r="16" />
          <circle cx="102" cy="64" r="18" />
          <circle cx="158" cy="64" r="18" />
        </g>
      `;
    case 'franja_lateral':
      return `
        <path d="M84 94 C76 130, 80 174, 94 188 L166 188 C180 174, 184 130, 176 94 Z" fill="${hairHex}" />
      `;
    default:
      return '';
  }
}

function renderFrontHair(style, hairHex, hairHighlight) {
  switch (style) {
    case 'curto_texturizado':
      return `
        <path d="M87 96 C86 60, 108 48, 130 48 C154 48, 174 62, 173 96 C166 78, 152 72, 138 74 C124 76, 114 68, 102 74 C94 78, 90 88, 87 96 Z" fill="${hairHex}" />
        <path d="M104 60 C120 53, 142 54, 156 62" stroke="${hairHighlight}" stroke-width="3" stroke-linecap="round" fill="none" opacity="0.55" />
      `;
    case 'coque_cozy':
    case 'rabo_de_cavalo':
      return `
        <path d="M88 96 C87 62, 108 50, 130 50 C152 50, 173 62, 172 96 C165 78, 148 69, 130 70 C112 69, 95 78, 88 96 Z" fill="${hairHex}" />
        <path d="M104 63 C118 56, 140 56, 155 63" stroke="${hairHighlight}" stroke-width="2.5" stroke-linecap="round" fill="none" opacity="0.5" />
      `;
    case 'cacheado_volumoso':
      return `
        <g fill="${hairHex}">
          <circle cx="104" cy="64" r="14" />
          <circle cx="130" cy="56" r="16" />
          <circle cx="156" cy="64" r="14" />
          <path d="M88 95 C92 75, 110 66, 130 68 C150 66, 168 75, 172 95 C162 80, 148 75, 130 76 C112 75, 98 80, 88 95 Z" />
        </g>
      `;
    case 'franja_lateral':
      return `
        <path d="M87 98 C86 60, 108 48, 130 48 C154 48, 174 60, 173 98 C166 80, 156 76, 148 88 C134 80, 114 82, 95 96 Z" fill="${hairHex}" />
        <path d="M102 62 C118 55, 142 56, 156 64" stroke="${hairHighlight}" stroke-width="2.5" stroke-linecap="round" fill="none" opacity="0.5" />
      `;
    default:
      return `
        <path d="M87 98 C86 60, 108 48, 130 48 C154 48, 174 60, 173 98 C166 78, 148 70, 130 74 C112 70, 94 78, 87 98 Z" fill="${hairHex}" />
        <path d="M103 62 C118 55, 140 55, 156 62" stroke="${hairHighlight}" stroke-width="2.8" stroke-linecap="round" fill="none" opacity="0.5" />
      `;
  }
}

function renderFaceShape(shape, skinFill, skinShadow) {
  switch (shape) {
    case 'redondo':
      return `<path d="M90 96 C90 66, 170 66, 170 96 C172 130, 154 150, 130 150 C106 150, 88 130, 90 96 Z" fill="${skinFill}" stroke="${skinShadow}" stroke-width="0.8" />`;
    case 'angular':
      return `<path d="M91 95 C91 66, 169 66, 169 95 L165 130 L144 150 L116 150 L95 130 Z" fill="${skinFill}" stroke="${skinShadow}" stroke-width="0.8" />`;
    case 'coracao':
      return `<path d="M89 94 C89 65, 171 65, 171 94 C169 124, 148 148, 130 152 C112 148, 91 124, 89 94 Z" fill="${skinFill}" stroke="${skinShadow}" stroke-width="0.8" />`;
    default:
      return `<path d="M90 96 C90 66, 170 66, 170 96 C170 128, 152 151, 130 151 C108 151, 90 128, 90 96 Z" fill="${skinFill}" stroke="${skinShadow}" stroke-width="0.8" />`;
  }
}

function renderEyes(style, eyeHex) {
  const rx = style === 'redondos' ? 6.2 : 5.4;
  const ry = style === 'serenos' ? 4.2 : style === 'expressivos' ? 6.2 : 5.2;
  const irisR = style === 'expressivos' ? 3.5 : 3.0;
  return `
    <g class="avatar-eyes">
      <g class="eye-left">
        <ellipse cx="113" cy="106" rx="${rx}" ry="${ry}" fill="#FFFDF9" />
        <circle cx="113.5" cy="106.2" r="${irisR}" fill="${eyeHex}" />
        <circle cx="113.5" cy="106.2" r="1.4" fill="#1C1E1D" />
        <circle cx="114.8" cy="104.8" r="1.0" fill="#FFFFFF" />
        <path d="M107 104 C110 100.8, 116 100.8, 119 104" stroke="#2B2623" stroke-width="1.6" stroke-linecap="round" fill="none" />
      </g>
      <g class="eye-right">
        <ellipse cx="147" cy="106" rx="${rx}" ry="${ry}" fill="#FFFDF9" />
        <circle cx="146.5" cy="106.2" r="${irisR}" fill="${eyeHex}" />
        <circle cx="146.5" cy="106.2" r="1.4" fill="#1C1E1D" />
        <circle cx="147.8" cy="104.8" r="1.0" fill="#FFFFFF" />
        <path d="M141 104 C144 100.8, 150 100.8, 153 104" stroke="#2B2623" stroke-width="1.6" stroke-linecap="round" fill="none" />
      </g>
    </g>
  `;
}

function renderEyebrows(style, hairHex) {
  const w = style === 'cheias' ? 2.8 : 2.0;
  switch (style) {
    case 'arqueadas':
      return `
        <path d="M105 97 Q113 91 121 96" stroke="${hairHex}" stroke-width="${w}" stroke-linecap="round" fill="none" />
        <path d="M139 96 Q147 91 155 97" stroke="${hairHex}" stroke-width="${w}" stroke-linecap="round" fill="none" />
      `;
    case 'retas':
      return `
        <path d="M105 96 L120 96" stroke="${hairHex}" stroke-width="${w}" stroke-linecap="round" fill="none" />
        <path d="M140 96 L155 96" stroke="${hairHex}" stroke-width="${w}" stroke-linecap="round" fill="none" />
      `;
    default:
      return `
        <path d="M105 97 Q113 93.5 120 96.5" stroke="${hairHex}" stroke-width="${w}" stroke-linecap="round" fill="none" />
        <path d="M140 96.5 Q147 93.5 155 97" stroke="${hairHex}" stroke-width="${w}" stroke-linecap="round" fill="none" />
      `;
  }
}

function renderNose(style, skinShadow) {
  switch (style) {
    case 'reto':
      return `<path d="M130 107 L129 119 L133 120" stroke="${skinShadow}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" fill="none" />`;
    case 'arredondado':
      return `<path d="M126 118 Q130 122 134 118" stroke="${skinShadow}" stroke-width="1.8" stroke-linecap="round" fill="none" />`;
    default:
      return `<path d="M128 117 Q130 120 132 117" stroke="${skinShadow}" stroke-width="1.5" stroke-linecap="round" fill="none" />`;
  }
}

function renderMouth(style) {
  switch (style) {
    case 'sorriso_aberto':
      return `
        <path d="M120 128 Q130 137 140 128 Z" fill="#FFFDF9" stroke="#B66B5E" stroke-width="1.4" stroke-linejoin="round" />
      `;
    case 'sereno':
      return `<path d="M123 130 Q130 132.5 137 130" stroke="#A66054" stroke-width="1.8" stroke-linecap="round" fill="none" />`;
    case 'confiante':
      return `<path d="M121 130 Q131 134 140 128" stroke="#A66054" stroke-width="1.9" stroke-linecap="round" fill="none" />`;
    default:
      return `<path d="M121 129 Q130 135 139 129" stroke="#B66B5E" stroke-width="1.9" stroke-linecap="round" fill="none" />`;
  }
}

function renderBottomAndLegs(bottomStyle, bottomGrad, bottomShade, skinFill) {
  const isDress = bottomStyle === 'vestido_cozy' || bottomStyle === 'vestido_linho';
  const showLowerLegs =
    bottomStyle === 'shorts' || bottomStyle === 'saia_midi' || isDress;

  const shoes = `
    <g>
      <path d="M101 404 C101 398, 121 398, 121 406 L122 414 C112 416, 102 415, 100 412 Z" fill="#FFFDF9" stroke="#C5BEB0" stroke-width="1.2" />
      <path d="M139 406 C139 398, 159 398, 159 404 L160 412 C158 415, 148 416, 138 414 Z" fill="#FFFDF9" stroke="#C5BEB0" stroke-width="1.2" />
      <path d="M100 411 L122 412" stroke="#D8AD79" stroke-width="2.2" stroke-linecap="round" />
      <path d="M138 412 L160 411" stroke="#D8AD79" stroke-width="2.2" stroke-linecap="round" />
    </g>
  `;

  if (showLowerLegs) {
    const legSkin = `
      <path d="M106 276 L104 402 L119 402 L123 276 Z" fill="${skinFill}" />
      <path d="M137 276 L141 402 L156 402 L154 276 Z" fill="${skinFill}" />
    `;
    let garment = '';
    if (bottomStyle === 'shorts') {
      garment = `
        <path d="M98 250 L162 250 L167 302 L134 302 L130 278 L126 302 L93 302 Z" fill="${bottomGrad}" />
      `;
    } else if (bottomStyle === 'saia_midi') {
      garment = `
        <path d="M100 248 L160 248 L178 352 C152 360, 108 360, 82 352 Z" fill="${bottomGrad}" />
        <path d="M118 254 L110 352" stroke="${bottomShade}" stroke-width="1.4" opacity="0.35" />
        <path d="M142 254 L150 352" stroke="${bottomShade}" stroke-width="1.4" opacity="0.35" />
      `;
    } else {
      // Vestidos
      garment = `
        <path d="M97 174 L163 174 L160 248 L180 354 C150 364, 110 364, 80 354 L100 248 Z" fill="${bottomGrad}" />
        <path d="M100 248 L160 248" stroke="#D8AD79" stroke-width="3" opacity="0.7" />
      `;
    }
    return `${legSkin}${garment}${shoes}`;
  }

  // Calça reta ou legging
  const widthAdj = bottomStyle === 'calca_legging' ? 0 : 4;
  return `
    <path d="M99 250 L161 250 L${161 + widthAdj} 402 L139 402 L131 284 L129 284 L121 402 L${99 - widthAdj} 402 Z" fill="${bottomGrad}" />
    <path d="M130 256 L130 284" stroke="${bottomShade}" stroke-width="1.6" opacity="0.5" />
    ${shoes}
  `;
}

function renderTopAndArms(topStyle, bottomStyle, topGrad, topShade, skinFill, pose) {
  const isDress = bottomStyle === 'vestido_cozy' || bottomStyle === 'vestido_linho';
  const sleeveColor = topStyle === 'top_esportivo' ? skinFill : topGrad;

  // Arms geometry based on pose
  let leftArm = `<path d="M97 176 C81 194, 76 234, 81 268 L91 268 C90 238, 92 208, 101 192 Z" fill="${sleeveColor}" />`;
  let rightArm = `<path d="M163 176 C179 194, 184 234, 179 268 L169 268 C170 238, 168 208, 159 192 Z" fill="${sleeveColor}" />`;
  let leftHand = `<circle cx="86" cy="272" r="6.5" fill="${skinFill}" />`;
  let rightHand = `<circle cx="174" cy="272" r="6.5" fill="${skinFill}" />`;

  if (pose === 'wave') {
    rightArm = `<path d="M161 178 C184 176, 198 152, 198 126 L187 126 C186 146, 176 164, 159 168 Z" fill="${sleeveColor}" />`;
    rightHand = `<circle cx="192.5" cy="121" r="6.5" fill="${skinFill}" />`;
  } else if (pose === 'celebrate') {
    leftArm = `<path d="M99 178 C76 172, 64 146, 66 118 L77 119 C76 140, 84 160, 101 168 Z" fill="${sleeveColor}" />`;
    rightArm = `<path d="M161 178 C184 172, 196 146, 194 118 L183 119 C184 140, 176 160, 159 168 Z" fill="${sleeveColor}" />`;
    leftHand = `<circle cx="71.5" cy="113" r="6.5" fill="${skinFill}" />`;
    rightHand = `<circle cx="188.5" cy="113" r="6.5" fill="${skinFill}" />`;
  } else if (pose === 'relax') {
    leftArm = `<path d="M97 176 C84 198, 86 232, 98 256 L107 252 C98 232, 96 206, 102 190 Z" fill="${sleeveColor}" />`;
    rightArm = `<path d="M163 176 C176 198, 174 232, 162 256 L153 252 C162 232, 164 206, 158 190 Z" fill="${sleeveColor}" />`;
    leftHand = `<circle cx="103" cy="257" r="6.5" fill="${skinFill}" />`;
    rightHand = `<circle cx="157" cy="257" r="6.5" fill="${skinFill}" />`;
  }

  if (isDress) {
    return `${leftArm}${rightArm}${leftHand}${rightHand}`;
  }

  let torso = `<path d="M96 172 C108 164, 152 164, 164 172 L160 254 L100 254 Z" fill="${topGrad}" />`;
  if (topStyle === 'top_esportivo') {
    torso = `
      <path d="M104 168 L156 168 L159 236 L101 236 Z" fill="${topGrad}" />
      <path d="M104 168 L112 168 L112 184 L104 184 Z" fill="${topGrad}" />
      <path d="M148 168 L156 168 L156 184 L148 184 Z" fill="${topGrad}" />
      <path d="M101 236 L159 236 L160 252 L100 252 Z" fill="${skinFill}" />
    `;
  } else if (topStyle === 'moletom') {
    torso = `
      <path d="M94 172 C108 162, 152 162, 166 172 L163 258 L97 258 Z" fill="${topGrad}" />
      <path d="M113 166 Q130 182 147 166" stroke="${topShade}" stroke-width="3" fill="none" />
      <path d="M123 175 L123 196 M137 175 L137 196" stroke="#FFFDF9" stroke-width="1.8" stroke-linecap="round" />
      <rect x="110" y="222" width="40" height="22" rx="6" fill="${topShade}" opacity="0.35" />
    `;
  } else if (topStyle === 'blazer') {
    torso = `
      <path d="M94 172 C108 164, 152 164, 166 172 L163 262 L97 262 Z" fill="${topGrad}" />
      <polygon points="116,166 130,214 144,166" fill="#FFFDF9" />
      <path d="M114 168 L128 214 M146 168 L132 214" stroke="${topShade}" stroke-width="2.5" />
    `;
  } else if (topStyle === 'blusa_gola') {
    torso = `
      <path d="M96 172 C108 164, 152 164, 164 172 L160 254 L100 254 Z" fill="${topGrad}" />
      <path d="M116 166 Q130 179 144 166" stroke="#FFFDF9" stroke-width="2.2" fill="none" opacity="0.85" />
    `;
  }

  return `${leftArm}${rightArm}${leftHand}${rightHand}${torso}`;
}

function renderAccessories(accessories, topStyle) {
  const list = Array.isArray(accessories) ? accessories : [];
  let out = '';

  if (list.includes('brincos_dourados')) {
    out += `
      <circle cx="87" cy="119" r="3.5" fill="none" stroke="#D8AD79" stroke-width="2" />
      <circle cx="173" cy="119" r="3.5" fill="none" stroke="#D8AD79" stroke-width="2" />
    `;
  }

  if (list.includes('colar_dourado') && topStyle !== 'moletom') {
    out += `
      <path d="M116 166 Q130 181 144 166" stroke="#D8AD79" stroke-width="1.8" fill="none" />
      <circle cx="130" cy="175" r="2.6" fill="#D8AD79" />
    `;
  }

  if (list.includes('oculos_redondos')) {
    out += `
      <g stroke="#2F2B28" stroke-width="1.9" fill="rgba(255,253,249,0.18)">
        <circle cx="113" cy="106" r="11" />
        <circle cx="147" cy="106" r="11" />
        <path d="M124 106 Q130 103 136 106" fill="none" />
      </g>
    `;
  } else if (list.includes('oculos_gatinho')) {
    out += `
      <g stroke="#214D3A" stroke-width="2" fill="rgba(255,253,249,0.2)">
        <path d="M99 101 L123 102 L121 114 Q110 116 101 111 Z" />
        <path d="M161 101 L137 102 L139 114 Q150 116 159 111 Z" />
        <path d="M123 104 L137 104" fill="none" />
      </g>
    `;
  }

  if (list.includes('bone_sport')) {
    out += `
      <path d="M88 74 C92 50, 168 50, 172 74 Z" fill="#214D3A" />
      <path d="M86 73 Q130 66 184 79 Q142 82 86 76 Z" fill="#173729" />
    `;
  } else if (list.includes('chapeu_bucket')) {
    out += `
      <path d="M94 72 L102 52 L158 52 L166 72 Z" fill="#E7D7C4" stroke="#CBB79E" stroke-width="1" />
      <path d="M78 79 Q130 68 182 79 Q130 85 78 79 Z" fill="#D8C2A8" />
    `;
  }

  if (list.includes('bolsa_tote')) {
    out += `
      <path d="M164 176 L176 264" stroke="#8C6239" stroke-width="2.4" fill="none" />
      <rect x="160" y="256" width="28" height="34" rx="4" fill="#E7D7C4" stroke="#BFA88E" stroke-width="1.2" />
    `;
  } else if (list.includes('bolsa_tiracolo')) {
    out += `
      <path d="M104 168 L168 256" stroke="#4B3325" stroke-width="3" fill="none" />
      <rect x="156" y="252" width="24" height="20" rx="5" fill="#D8AD79" stroke="#A8804F" stroke-width="1.2" />
    `;
  }

  return out;
}

export function renderAvatarSvg(avatarConfig = {}, { pose = 'idle', className = 'avatar-svg' } = {}) {
  const cfg = { ...DEFAULT_AVATAR, ...avatarConfig };
  const uid = ++uidCounter;

  const skin = pick(SKIN_TONES, cfg.skinTone);
  const eyeColor = pick(EYE_COLORS, cfg.eyeColor);
  const hairColor = pick(HAIR_COLORS, cfg.hairColor);
  const topColor = pick(OUTFIT_COLORS, cfg.topColor);
  const bottomColor = pick(OUTFIT_COLORS, cfg.bottomColor);

  const skinGradId = `av-skin-${uid}`;
  const topGradId = `av-top-${uid}`;
  const botGradId = `av-bot-${uid}`;
  const bgGlowId = `av-glow-${uid}`;

  return `
    <svg class="${className} pose-${pose}" viewBox="0 0 260 430" role="img" aria-label="Avatar personalizado">
      <defs>
        <radialGradient id="${skinGradId}" cx="40%" cy="32%" r="70%">
          <stop offset="0%" stop-color="${skin.base}" />
          <stop offset="100%" stop-color="${skin.shadow}" />
        </radialGradient>
        <linearGradient id="${topGradId}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${topColor.hex}" />
          <stop offset="100%" stop-color="${topColor.shade}" />
        </linearGradient>
        <linearGradient id="${botGradId}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${bottomColor.hex}" />
          <stop offset="100%" stop-color="${bottomColor.shade}" />
        </linearGradient>
        <radialGradient id="${bgGlowId}" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#E7D7C4" stop-opacity="0.55" />
          <stop offset="100%" stop-color="#F5F3EC" stop-opacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="130" cy="414" rx="54" ry="10" fill="#214D3A" opacity="0.12" />
      <circle cx="130" cy="190" r="115" fill="url(#${bgGlowId})" />

      <g class="avatar-body-group">
        ${renderBackHair(cfg.hairStyle, hairColor.hex, hairColor.highlight)}
        ${renderBottomAndLegs(cfg.bottomStyle, `url(#${botGradId})`, bottomColor.shade, `url(#${skinGradId})`)}
        ${renderTopAndArms(cfg.topStyle, cfg.bottomStyle, `url(#${topGradId})`, topColor.shade, `url(#${skinGradId})`, pose)}

        <g class="avatar-head-group">
          <rect x="119" y="142" width="22" height="30" rx="8" fill="url(#${skinGradId})" />
          <path d="M119 148 Q130 156 141 148" fill="${skin.shadow}" opacity="0.45" />

          <ellipse cx="89" cy="112" rx="6" ry="9" fill="${skin.shadow}" />
          <ellipse cx="171" cy="112" rx="6" ry="9" fill="${skin.shadow}" />

          ${renderFaceShape(cfg.faceShape, `url(#${skinGradId})`, skin.shadow)}
          <ellipse cx="105" cy="119" rx="8" ry="4.5" fill="${skin.blush}" opacity="0.38" />
          <ellipse cx="155" cy="119" rx="8" ry="4.5" fill="${skin.blush}" opacity="0.38" />

          ${renderEyes(cfg.eyeStyle, eyeColor.hex)}
          ${renderEyebrows(cfg.eyebrowStyle, hairColor.hex)}
          ${renderNose(cfg.noseStyle, skin.shadow)}
          ${renderMouth(cfg.mouthStyle)}
          ${renderFrontHair(cfg.hairStyle, hairColor.hex, hairColor.highlight)}
        </g>

        ${renderAccessories(cfg.accessories, cfg.topStyle)}
      </g>
    </svg>
  `;
}
