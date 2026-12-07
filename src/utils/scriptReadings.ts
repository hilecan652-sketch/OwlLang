import type { BrainGameWordItem } from '../types/app';

const HIRAGANA_READINGS: Record<string, string> = {
  あ: 'a', い: 'i', う: 'u', え: 'e', お: 'o',
  か: 'ka', き: 'ki', く: 'ku', け: 'ke', こ: 'ko',
  が: 'ga', ぎ: 'gi', ぐ: 'gu', げ: 'ge', ご: 'go',
  さ: 'sa', し: 'shi', す: 'su', せ: 'se', そ: 'so',
  ざ: 'za', じ: 'ji', ず: 'zu', ぜ: 'ze', ぞ: 'zo',
  た: 'ta', ち: 'chi', つ: 'tsu', て: 'te', と: 'to',
  だ: 'da', ぢ: 'ji', づ: 'zu', で: 'de', ど: 'do',
  な: 'na', に: 'ni', ぬ: 'nu', ね: 'ne', の: 'no',
  は: 'ha', ひ: 'hi', ふ: 'fu', へ: 'he', ほ: 'ho',
  ば: 'ba', び: 'bi', ぶ: 'bu', べ: 'be', ぼ: 'bo',
  ぱ: 'pa', ぴ: 'pi', ぷ: 'pu', ぺ: 'pe', ぽ: 'po',
  ま: 'ma', み: 'mi', む: 'mu', め: 'me', も: 'mo',
  や: 'ya', ゆ: 'yu', よ: 'yo',
  ゃ: 'ya', ゅ: 'yu', ょ: 'yo',
  ら: 'ra', り: 'ri', る: 'ru', れ: 're', ろ: 'ro',
  わ: 'wa', を: 'wo', ん: 'n',
  っ: '·', ー: '—',
};

const KATAKANA_READINGS: Record<string, string> = {
  ア: 'a', イ: 'i', ウ: 'u', エ: 'e', オ: 'o',
  カ: 'ka', キ: 'ki', ク: 'ku', ケ: 'ke', コ: 'ko',
  ガ: 'ga', ギ: 'gi', グ: 'gu', ゲ: 'ge', ゴ: 'go',
  サ: 'sa', シ: 'shi', ス: 'su', セ: 'se', ソ: 'so',
  ザ: 'za', ジ: 'ji', ズ: 'zu', ゼ: 'ze', ゾ: 'zo',
  タ: 'ta', チ: 'chi', ツ: 'tsu', テ: 'te', ト: 'to',
  ダ: 'da', ヂ: 'ji', ヅ: 'zu', デ: 'de', ド: 'do',
  ナ: 'na', ニ: 'ni', ヌ: 'nu', ネ: 'ne', ノ: 'no',
  ハ: 'ha', ヒ: 'hi', フ: 'fu', ヘ: 'he', ホ: 'ho',
  バ: 'ba', ビ: 'bi', ブ: 'bu', ベ: 'be', ボ: 'bo',
  パ: 'pa', ピ: 'pi', プ: 'pu', ペ: 'pe', ポ: 'po',
  マ: 'ma', ミ: 'mi', ム: 'mu', メ: 'me', モ: 'mo',
  ヤ: 'ya', ユ: 'yu', ヨ: 'yo',
  ャ: 'ya', ュ: 'yu', ョ: 'yo',
  ラ: 'ra', リ: 'ri', ル: 'ru', レ: 're', ロ: 'ro',
  ワ: 'wa', ヲ: 'wo', ン: 'n',
  ッ: '·',
};

const JAPANESE_KANJI_READINGS: Record<string, string> = {
  知: 'chi',
  恵: 'e',
  図: 'to',
  書: 'sho',
  館: 'kan',
  冒: 'bō',
  険: 'ken',
  星: 'hoshi',
  記: 'ki',
  憶: 'oku',
  成: 'sei',
  功: 'kō',
  忍: 'nin',
  耐: 'tai',
  紫: 'murasaki',
  賢: 'kashiko',
  私: 'watashi',
  日: 'ni',
  本: 'hon',
  語: 'go',
  水: 'mizu',
  火: 'hi',
  山: 'yama',
  川: 'kawa',
  月: 'tsuki',
  木: 'ki',
  花: 'hana',
  愛: 'ai',
  心: 'kokoro',
  友: 'tomo',
  達: 'dachi',
  学: 'gaku',
  校: 'kō',
  先: 'sen',
  生: 'sei',
  梟: 'fukurō',
  桜: 'sakura',
};

const CHINESE_HANZI_READINGS: Record<string, string> = {
  你: 'nǐ',
  好: 'hǎo',
  谢: 'xiè',
  猫: 'māo',
  头: 'tóu',
  鹰: 'yīng',
  智: 'zhì',
  慧: 'huì',
  图: 'tú',
  书: 'shū',
  馆: 'guǎn',
  冒: 'mào',
  险: 'xiǎn',
  星: 'xīng',
  记: 'jì',
  忆: 'yì',
  成: 'chéng',
  功: 'gōng',
  耐: 'nài',
  心: 'xīn',
  今: 'jīn',
  天: 'tiān',
  吗: 'ma',
  水: 'shuǐ',
  火: 'huǒ',
  山: 'shān',
};

const CYRILLIC_READINGS: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'ye', ё: 'yo', ж: 'j',
  з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o',
  п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'ts',
  ч: 'ç', ш: 'ş', щ: 'şç', ъ: '·', ы: 'ı', ь: 'ʹ', э: 'e', ю: 'yu', я: 'ya',
  қ: 'q', ң: 'ng', ө: 'ö', ү: 'ü', ұ: 'u', һ: 'h', ә: 'ä', і: 'i',
  ґ: 'g', є: 'ye', ї: 'yi',
};

const GREEK_READINGS: Record<string, string> = {
  α: 'a', ά: 'a', β: 'v', γ: 'g', δ: 'd', ε: 'e', έ: 'e', ζ: 'z',
  η: 'i', ή: 'i', θ: 'th', ι: 'i', ί: 'i', κ: 'k', λ: 'l', μ: 'm',
  ν: 'n', ξ: 'ks', ο: 'o', ό: 'o', π: 'p', ρ: 'r', σ: 's', ς: 's',
  τ: 't', υ: 'i', ύ: 'i', φ: 'f', χ: 'h', ψ: 'ps', ω: 'o', ώ: 'o',
};

const ARABIC_PERSIAN_READINGS: Record<string, string> = {
  ا: 'a/e', أ: 'e', إ: 'i', آ: 'â', ب: 'b', پ: 'p', ت: 't', ث: 's',
  ج: 'c', چ: 'ç', ح: 'h', خ: 'h', د: 'd', ذ: 'z', ر: 'r', ز: 'z',
  ژ: 'j', س: 's', ش: 'ş', ص: 's', ض: 'd', ط: 't', ظ: 'z', ع: 'a',
  غ: 'ğ', ف: 'f', ق: 'k', ك: 'k', ک: 'k', گ: 'g', ل: 'l', م: 'm',
  ن: 'n', ه: 'h', ة: 'e', و: 'v/u', ي: 'y/i', ی: 'y/i', ى: 'a',
  ئ: 'y', ؤ: 'v', ء: 'ʼ',
  'ً': 'an', 'ٌ': 'un', 'ٍ': 'in', 'َ': 'e', 'ُ': 'u', 'ِ': 'i', 'ّ': '··', 'ْ': '·',
};

const DEVANAGARI_READINGS: Record<string, string> = {
  अ: 'a', आ: 'ā', इ: 'i', ई: 'ī', उ: 'u', ऊ: 'ū', ए: 'e', ऐ: 'ai', ओ: 'o', औ: 'au',
  क: 'ka', ख: 'kha', ग: 'ga', घ: 'gha', च: 'ca', छ: 'cha', ज: 'ja', झ: 'jha',
  ट: 'ṭa', ठ: 'ṭha', ड: 'ḍa', ढ: 'ḍha', ण: 'ṇa',
  त: 'ta', थ: 'tha', द: 'da', ध: 'dha', न: 'na',
  प: 'pa', फ: 'pha', ब: 'ba', भ: 'bha', म: 'ma',
  य: 'ya', र: 'ra', ल: 'la', व: 'va', श: 'sha', ष: 'ṣa', स: 'sa', ह: 'ha',
  'ा': 'ā', 'ि': 'i', 'ी': 'ī', 'ु': 'u', 'ू': 'ū', 'ृ': 'ṛ',
  'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', '्': '·', 'ं': 'n', 'ँ': 'n',
};

const HANGUL_INITIALS = [
  'g', 'kk', 'n', 'd', 'tt', 'r', 'm', 'b', 'pp', 's',
  'ss', '', 'j', 'jj', 'ch', 'k', 't', 'p', 'h',
];
const HANGUL_MEDIALS = [
  'a', 'ae', 'ya', 'yae', 'eo', 'e', 'yeo', 'ye', 'o', 'wa',
  'wae', 'oe', 'yo', 'u', 'wo', 'we', 'wi', 'yu', 'eu', 'ui', 'i',
];
const HANGUL_FINALS = [
  '', 'k', 'k', 'k', 'n', 'n', 'n', 't', 'l', 'l',
  'l', 'l', 'l', 'l', 'l', 'l', 'm', 'p', 'p', 't',
  't', 'ng', 't', 't', 'k', 't', 'p', 't',
];

function decomposeHangul(char: string): string | null {
  const code = char.charCodeAt(0);
  if (code < 0xac00 || code > 0xd7a3) return null;
  const offset = code - 0xac00;
  const initialIdx = Math.floor(offset / 588);
  const medialIdx = Math.floor((offset % 588) / 28);
  const finalIdx = offset % 28;
  return `${HANGUL_INITIALS[initialIdx] ?? ''}${HANGUL_MEDIALS[medialIdx] ?? ''}${HANGUL_FINALS[finalIdx] ?? ''}`;
}

export function isNonLatinChar(char: string): boolean {
  if (!char || char.trim().length === 0) return false;
  const code = char.codePointAt(0) ?? 0;
  // ASCII + Latin-1 Supplement + Latin Extended-A/B + Turkish/European punctuation
  if (code <= 0x024f || (code >= 0x1e00 && code <= 0x1eff) || (code >= 0x2000 && code <= 0x206f)) {
    return false;
  }
  return true;
}

export function containsNonLatinScript(text: string): boolean {
  return Array.from(text).some((ch) => isNonLatinChar(ch));
}

export function getCharacterReading(char: string, languageCode: string): string | null {
  if (!char || char.trim().length === 0) return null;

  if (HIRAGANA_READINGS[char]) return HIRAGANA_READINGS[char];
  if (KATAKANA_READINGS[char]) return KATAKANA_READINGS[char];

  if (languageCode === 'ja' && JAPANESE_KANJI_READINGS[char]) {
    return JAPANESE_KANJI_READINGS[char];
  }
  if ((languageCode === 'zh' || languageCode === 'yue' || languageCode === 'nan') && CHINESE_HANZI_READINGS[char]) {
    return CHINESE_HANZI_READINGS[char];
  }
  if (JAPANESE_KANJI_READINGS[char]) return JAPANESE_KANJI_READINGS[char];
  if (CHINESE_HANZI_READINGS[char]) return CHINESE_HANZI_READINGS[char];

  const hangul = decomposeHangul(char);
  if (hangul) return hangul;

  const lower = char.toLowerCase();
  if (CYRILLIC_READINGS[lower]) return CYRILLIC_READINGS[lower];
  if (GREEK_READINGS[lower]) return GREEK_READINGS[lower];
  if (ARABIC_PERSIAN_READINGS[char]) return ARABIC_PERSIAN_READINGS[char];
  if (DEVANAGARI_READINGS[char]) return DEVANAGARI_READINGS[char];

  return null;
}

export function getWordCharacterReadings(
  word: string,
  languageCode: string,
  explicitReadings?: string[]
): Array<{ char: string; reading: string | null }> {
  const chars = Array.from(word.trim());
  return chars.map((char, idx) => {
    const explicit = explicitReadings?.[idx];
    if (typeof explicit === 'string' && explicit.trim().length > 0) {
      return { char, reading: explicit.trim() };
    }
    return {
      char,
      reading: getCharacterReading(char, languageCode),
    };
  });
}

export function filterScrambleEligibleWords(
  words: BrainGameWordItem[]
): BrainGameWordItem[] {
  const multiChar = words.filter((w) => Array.from(w.targetWord.trim()).length >= 2);
  if (multiChar.length >= 3) {
    return multiChar.slice(0, 5);
  }
  return words.slice(0, 5);
}
