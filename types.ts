export enum VoiceOption {
  Kore = 'Kore',
  Puck = 'Puck',
  Charon = 'Charon',
  Fenrir = 'Fenrir',
  Zephyr = 'Zephyr',
  Atlas = 'Atlas',
  Nova = 'Nova',
  Orion = 'Orion',
}

export enum Emotion {
  Neutral = 'neutra',
  Happy = 'alegre',
  Serious = 'séria',
  Excited = 'empolgada',
  Sensual = 'sensual',
  Calm = 'calma',
  Confident = 'confiante',
  Urgent = 'urgente',
  Whispering = 'sussurrando',
}

export const emotionPrompts: Record<Emotion, string> = {
  [Emotion.Neutral]: 'Fale de forma neutra: ',
  [Emotion.Happy]: 'Fale de forma alegre: ',
  [Emotion.Serious]: 'Fale de forma séria: ',
  [Emotion.Excited]: 'Fale de forma empolgada: ',
  [Emotion.Sensual]: 'Fale de forma sensual: ',
  [Emotion.Calm]: 'Fale de forma calma: ',
  [Emotion.Confident]: 'Fale de forma confiante: ',
  [Emotion.Urgent]: 'Fale de forma urgente: ',
  [Emotion.Whispering]: 'Fale sussurrando: ',
};
