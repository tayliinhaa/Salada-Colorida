// Catálogo modular de personalização do avatar humano "Meu Personagem"

export const SKIN_TONES = [
  { id: 'porcelana', label: 'Porcelana', base: '#F6DDD0', shadow: '#DFB9A6', blush: '#EBA89B' },
  { id: 'pessego', label: 'Pêssego', base: '#F0CBB6', shadow: '#D4A58B', blush: '#E59B8C' },
  { id: 'mel', label: 'Mel dourado', base: '#DFAF8A', shadow: '#BC8862', blush: '#D4836F' },
  { id: 'caramelo', label: 'Caramelo', base: '#C68D63', shadow: '#9E6842', blush: '#B86958' },
  { id: 'cacau', label: 'Cacau', base: '#946142', shadow: '#6E4229', blush: '#8E493C' },
  { id: 'ebano', label: 'Ébano', base: '#69432F', shadow: '#4A2C1D', blush: '#6E372D' },
];

export const EYE_COLORS = [
  { id: 'castanho', label: 'Castanho', hex: '#4B3325' },
  { id: 'mel', label: 'Âmbar', hex: '#8C6239' },
  { id: 'verde', label: 'Verde sálvia', hex: '#496E56' },
  { id: 'azul', label: 'Azul sereno', hex: '#4D728A' },
  { id: 'cinza', label: 'Cinza', hex: '#687173' },
];

export const HAIR_COLORS = [
  { id: 'preto', label: 'Preto', hex: '#262324', highlight: '#464143' },
  { id: 'castanho_escuro', label: 'Castanho', hex: '#4E372B', highlight: '#735342' },
  { id: 'chocolate', label: 'Chocolate', hex: '#6E4833', highlight: '#96674D' },
  { id: 'ruivo', label: 'Ruivo acobreado', hex: '#A55336', highlight: '#C97252' },
  { id: 'loiro_mel', label: 'Loiro mel', hex: '#C79B5B', highlight: '#E2BA7B' },
  { id: 'loiro_claro', label: 'Loiro claro', hex: '#DFC690', highlight: '#F2DFB4' },
  { id: 'platinado', label: 'Prata cozy', hex: '#BFC4C1', highlight: '#DEE2DF' },
];

export const OUTFIT_COLORS = [
  { id: 'verde_profundo', label: 'Verde profundo', hex: '#214D3A', shade: '#173729' },
  { id: 'salvia', label: 'Verde sálvia', hex: '#789477', shade: '#5B755A' },
  { id: 'creme', label: 'Creme', hex: '#EAE5D7', shade: '#CFC8B6' },
  { id: 'bege', label: 'Bege areia', hex: '#D8C2A8', shade: '#B8A086' },
  { id: 'dourado', label: 'Dourado suave', hex: '#D8AD79', shade: '#B68A57' },
  { id: 'terracota', label: 'Terracota', hex: '#B87259', shade: '#92543E' },
  { id: 'carvao', label: 'Carvão', hex: '#343D38', shade: '#212724' },
  { id: 'lavanda', label: 'Lavanda suave', hex: '#8A819C', shade: '#6A627A' },
];

export const FACE_SHAPES = [
  { id: 'oval', label: 'Oval suave' },
  { id: 'redondo', label: 'Delicado' },
  { id: 'angular', label: 'Marcante' },
  { id: 'coracao', label: 'Coração' },
];

export const EYE_STYLES = [
  { id: 'amendoados', label: 'Amendoados' },
  { id: 'expressivos', label: 'Expressivos' },
  { id: 'serenos', label: 'Serenos' },
  { id: 'redondos', label: 'Abertos' },
];

export const EYEBROW_STYLES = [
  { id: 'suaves', label: 'Suaves' },
  { id: 'arqueadas', label: 'Arqueadas' },
  { id: 'retas', label: 'Retas' },
  { id: 'cheias', label: 'Definidas' },
];

export const NOSE_STYLES = [
  { id: 'delicado', label: 'Delicado' },
  { id: 'reto', label: 'Reto' },
  { id: 'arredondado', label: 'Suave' },
];

export const MOUTH_STYLES = [
  { id: 'sorriso_suave', label: 'Sorriso suave' },
  { id: 'sorriso_aberto', label: 'Sorriso alegre' },
  { id: 'sereno', label: 'Sereno' },
  { id: 'confiante', label: 'Confiante' },
];

export const HAIR_STYLES = [
  { id: 'longo_ondulado', label: 'Longo ondulado' },
  { id: 'bob_elegante', label: 'Bob elegante' },
  { id: 'coque_cozy', label: 'Coque cozy' },
  { id: 'rabo_de_cavalo', label: 'Rabo de cavalo' },
  { id: 'cacheado_volumoso', label: 'Cacheado' },
  { id: 'curto_texturizado', label: 'Curto moderno' },
  { id: 'franja_lateral', label: 'Médio com franja' },
];

export const TOP_STYLES = [
  { id: 'camiseta', label: 'Camiseta básica', category: 'Casual' },
  { id: 'blusa_gola', label: 'Blusa elegante', category: 'Elegante' },
  { id: 'moletom', label: 'Moletom cozy', category: 'Cozy' },
  { id: 'top_esportivo', label: 'Top / Regata fitness', category: 'Esportivo' },
  { id: 'blazer', label: 'Blazer minimalista', category: 'Elegante', achievement: 'primeiro_habito' },
];

export const BOTTOM_STYLES = [
  { id: 'calca_reta', label: 'Calça reta', category: 'Casual' },
  { id: 'calca_legging', label: 'Legging esportiva', category: 'Esportivo' },
  { id: 'shorts', label: 'Shorts confortável', category: 'Esportivo' },
  { id: 'saia_midi', label: 'Saia midi fluida', category: 'Elegante' },
  { id: 'vestido_cozy', label: 'Vestido midi cozy', category: 'Elegante', isFullBody: true },
  { id: 'vestido_linho', label: 'Vestido linho sálvia', category: 'Elegante', isFullBody: true, achievement: 'meta_agua' },
];

export const ACCESSORY_ITEMS = [
  { id: 'oculos_redondos', label: 'Óculos redondos', slot: 'glasses' },
  { id: 'oculos_gatinho', label: 'Óculos modernos', slot: 'glasses' },
  { id: 'brincos_dourados', label: 'Brincos argola', slot: 'earrings' },
  { id: 'colar_dourado', label: 'Colar dourado', slot: 'necklace' },
  { id: 'bone_sport', label: 'Boné esportivo', slot: 'hat' },
  { id: 'chapeu_bucket', label: 'Chapéu bucket', slot: 'hat', achievement: 'meta_agua' },
  { id: 'bolsa_tote', label: 'Bolsa tote minimal', slot: 'bag', achievement: 'primeiro_treino' },
  { id: 'bolsa_tiracolo', label: 'Bolsa tiracolo', slot: 'bag' },
];

export const ACHIEVEMENTS = [
  {
    id: 'primeiro_habito',
    title: 'Primeiro passo',
    description: 'Registre 1 hábito ou tarefa na sua rotina.',
    rewardLabel: 'Desbloqueia: Blazer minimalista',
  },
  {
    id: 'meta_agua',
    title: 'Hidratação em dia',
    description: 'Registre pelo menos 1.000 ml de água em um dia.',
    rewardLabel: 'Desbloqueia: Vestido linho & Chapéu bucket',
  },
  {
    id: 'primeiro_treino',
    title: 'Corpo em movimento',
    description: 'Crie uma divisão de treino ou conclua um treino.',
    rewardLabel: 'Desbloqueia: Bolsa tote minimal',
  },
];

export const DEFAULT_AVATAR = {
  skinTone: 'pessego',
  faceShape: 'oval',
  eyeStyle: 'amendoados',
  eyeColor: 'castanho',
  eyebrowStyle: 'suaves',
  noseStyle: 'delicado',
  mouthStyle: 'sorriso_suave',
  hairStyle: 'longo_ondulado',
  hairColor: 'castanho_escuro',
  topStyle: 'blusa_gola',
  topColor: 'verde_profundo',
  bottomStyle: 'calca_reta',
  bottomColor: 'bege',
  accessories: ['brincos_dourados'],
  reactionsEnabled: true,
};
