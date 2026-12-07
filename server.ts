import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import { buildCuratedLesson, getCuratedPack } from './src/data/curatedCurriculum';
import { CURATED_LANGUAGE_CODES, getLanguageByCode } from './src/data/worldLanguages';
import type {
  AnsweredQuestionRecord,
  BrainGameWordItem,
  LessonQuestion,
  UserProfile,
  UserProgress,
} from './src/types/app';
import {
  buildLessonReport,
  calculateLessonXp,
  calculateLevelFromXp,
  createInitialProgress,
  evaluateUnlockedBadges,
  getLevelInfo,
  getLocalIsoDate,
  updateDailyStreak,
} from './src/utils/progression';

dotenv.config();

const PORT = 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'store.json');
const SESSION_COOKIE_NAME = 'baykus_session';
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 gün kalıcı oturum

interface StoredUser {
  id: string;
  username: string;
  usernameLower: string;
  passwordHash: string;
  createdAt: string;
  progress: UserProgress;
}

interface StoredSession {
  token: string;
  userId: string;
  expiresAt: number;
}

interface StoreData {
  users: StoredUser[];
  sessions: StoredSession[];
}

function ensureStoreFile(): StoreData {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial: StoreData = { users: [], sessions: [] };
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as StoreData;
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
    };
  } catch {
    return { users: [], sessions: [] };
  }
}

function saveStore(data: StoreData): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = path.resolve(DATA_DIR, `store.${process.pid}.${Date.now()}.tmp`);
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmpPath, STORE_PATH);
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (derivedBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(derivedBuf, expectedBuf);
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const result: Record<string, string> = {};
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(';')) {
    const eqIndex = part.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = part.slice(0, eqIndex).trim();
    const val = decodeURIComponent(part.slice(eqIndex + 1).trim());
    result[key] = val;
  }
  return result;
}

function setSessionCookie(res: Response, token: string): void {
  res.cookie(SESSION_COOKIE_NAME, token, {
    maxAge: SESSION_MAX_AGE_SECONDS * 1000,
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    partitioned: true,
    path: '/',
  });
}

function clearSessionCookie(res: Response): void {
  res.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    partitioned: true,
    path: '/',
  });
}

function toPublicProfile(user: StoredUser): UserProfile {
  return {
    id: user.id,
    username: user.username,
    createdAt: user.createdAt,
    progress: user.progress,
  };
}

function verifyCsrfOrOrigin(req: Request, res: Response, next: NextFunction): void {
  const method = req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    next();
    return;
  }

  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] || req.headers.host || '') as string;
  const customHeader = req.headers['x-requested-with'];

  if (customHeader === 'XMLHttpRequest') {
    next();
    return;
  }

  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost === host) {
        next();
        return;
      }
    } catch {
      // Invalid origin falls through to 403
    }
  }

  res.status(403).json({ error: 'İstek doğrulaması başarısız oldu.' });
}

function getAuthenticatedUser(req: Request): { store: StoreData; user: StoredUser } | null {
  const cookies = parseCookies(req.headers.cookie);
  const token = cookies[SESSION_COOKIE_NAME];
  if (!token) return null;

  const store = ensureStoreFile();
  const now = Date.now();
  const session = store.sessions.find((s) => s.token === token && s.expiresAt > now);
  if (!session) return null;

  const user = store.users.find((u) => u.id === session.userId);
  if (!user) return null;

  return { store, user };
}

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function generateLessonWithGemini(params: {
  languageCode: string;
  level: number;
  questionCount: number;
}): Promise<LessonQuestion[]> {
  const ai = createGeminiClient();
  if (!ai) {
    throw new Error('GEMINI_API_KEY_MISSING');
  }

  const lang = getLanguageByCode(params.languageCode);
  const levelInfo = getLevelInfo(params.level);

  const prompt = `Sen BilgeBaykuş adlı sevimli mor baykuş öğretmenisin. Türk bir öğrenciye ${lang.turkishName} (${lang.nativeName}, Alfabe: ${lang.script}) dilini Seviye ${levelInfo.level} (${levelInfo.cefr} - ${levelInfo.title}: ${levelInfo.description}) düzeyinde öğretiyorsun.
Tam olarak ${params.questionCount} adet çoktan seçmeli Türkçe açıklamalı dil öğrenme sorusu üret.
Kurallar:
- Sorular doğrudan ${lang.turkishName} dilinin gerçek kelime, kalıp, selamlaşma, dilbilgisi veya kültürel ifadelerini öğretsin.
- Seviye ${levelInfo.level} (${levelInfo.cefr}) zorluğuna tam uygun olsun.
- Latin alfabesi dışındaki dillerde (ör. Japonca, Korece, Arapça, Rusça, Hintçe, Yunanca vb.) mutlaka romanization (okunuş) alanını doldur.
- Her soruda 4 seçenek ("options") olsun ve yalnızca 1 doğru cevap ("correctIndex": 0-3) bulunsun.
- "owlTip" alanında mor baykuş ağzıyla kısa, sıcak ve öğretici 1 cümlelik Türkçe ipucu ver.
- "explanation" alanında cevabın neden doğru olduğunu 1 cümleyle Türkçe açıkla.
- "wrongExplanations" dizisinde 4 seçenekle aynı sırada 4 kısa Türkçe açıklama yaz: yanlış seçenekler için öğrencinin seçtiği anlamın neden yanlış olduğunu ve doğru anlamın ne olduğunu açıkla; doğru seçenek için neden doğru olduğunu belirt.`;

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            prompt: { type: Type.STRING, description: 'Türkçe soru metni' },
            targetPhrase: { type: Type.STRING, description: 'Hedef dildeki kelime veya cümle' },
            romanization: { type: Type.STRING, description: 'Latin harfli okunuşu (opsiyonel)' },
            options: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '4 adet Türkçe seçenek',
            },
            correctIndex: { type: Type.INTEGER, description: '0 ile 3 arası doğru seçenek indeksi' },
            owlTip: { type: Type.STRING, description: 'Baykuş rehberin kısa ipucu' },
            explanation: { type: Type.STRING, description: 'Doğru cevabın kısa açıklaması' },
            wrongExplanations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Her seçenek için neden doğru veya neden yanlış olduğunu açıklayan 4 kısa Türkçe cümle',
            },
            category: { type: Type.STRING, description: 'kelime, dilbilgisi, ifade veya kültür' },
          },
          required: ['prompt', 'targetPhrase', 'options', 'correctIndex', 'owlTip', 'explanation', 'wrongExplanations'],
        },
      },
    },
  });

  const rawText = (response.text ?? '[]').trim();
  const parsed = JSON.parse(rawText) as Array<{
    prompt: string;
    targetPhrase: string;
    romanization?: string;
    options: string[];
    correctIndex: number;
    owlTip: string;
    explanation: string;
    wrongExplanations?: string[];
    category?: string;
  }>;

  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error('Boş soru yanıtı alındı.');
  }

  return parsed.slice(0, params.questionCount).map((q, idx) => {
    const safeOptions = Array.isArray(q.options) && q.options.length >= 2
      ? q.options.slice(0, 4)
      : ['Doğru Anlam', 'Seçenek 2', 'Seçenek 3', 'Seçenek 4'];
    const safeCorrect =
      typeof q.correctIndex === 'number' &&
      q.correctIndex >= 0 &&
      q.correctIndex < safeOptions.length
        ? q.correctIndex
        : 0;
    const cat = q.category === 'dilbilgisi' || q.category === 'ifade' || q.category === 'kültür'
      ? q.category
      : 'kelime';
    const correctText = safeOptions[safeCorrect];
    const safeWrongExplanations = safeOptions.map((opt, optIdx) => {
      const provided = Array.isArray(q.wrongExplanations) ? q.wrongExplanations[optIdx] : undefined;
      if (typeof provided === 'string' && provided.trim().length > 5) {
        return provided.trim();
      }
      if (optIdx === safeCorrect) {
        return q.explanation;
      }
      return `Seçtiğin "${opt}" anlamı bu ifadeyi karşılamıyor; "${q.targetPhrase}" ifadesinin doğru karşılığı "${correctText}" demektir.`;
    });

    return {
      id: `ai-${params.languageCode}-l${params.level}-${Date.now()}-${idx}`,
      prompt: q.prompt,
      targetPhrase: q.targetPhrase,
      romanization: q.romanization || undefined,
      options: safeOptions,
      correctIndex: safeCorrect,
      owlTip: q.owlTip,
      explanation: q.explanation,
      wrongExplanations: safeWrongExplanations,
      category: cat,
    };
  });
}

async function generateBrainWordsWithGemini(params: {
  languageCode: string;
  level: number;
}): Promise<BrainGameWordItem[]> {
  const ai = createGeminiClient();
  if (!ai) {
    throw new Error('GEMINI_API_KEY_MISSING');
  }

  const lang = getLanguageByCode(params.languageCode);
  const levelInfo = getLevelInfo(params.level);

  const prompt = `${lang.turkishName} (${lang.nativeName}, Alfabe: ${lang.script}) dili için Seviye ${levelInfo.level} (${levelInfo.cefr}) düzeyinde zeka oyunlarında (hafıza kartı, harf dizme/anagram ve hızlı eşleştirme) kullanılacak 8 adet tekil kelime üret.
Kurallar:
- Her kelime en az 2 karakterli ve en fazla 10 karakterlik tek bir kelime olsun ki harf karıştırma oyununda rahatça çözülebilsin.
- Gerçek, yaygın ve doğru ${lang.turkishName} kelimeleri olsun.
- Türkçe anlamı ("turkishMeaning") kısa ve net olsun.
- Latin dışındaki alfabeler için kelimenin tam okunuşunu ("romanization") ve "targetWord" içindeki her bir karakterin okunuşunu sırasıyla "charReadings" dizisi olarak doldur.
- "owlHint" alanında mor baykuştan 1 cümlelik ipucu yaz.`;

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            targetWord: { type: Type.STRING },
            turkishMeaning: { type: Type.STRING },
            romanization: { type: Type.STRING },
            charReadings: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'targetWord karakterlerinin sırayla okunuşları',
            },
            owlHint: { type: Type.STRING },
          },
          required: ['targetWord', 'turkishMeaning', 'owlHint'],
        },
      },
    },
  });

  const rawText = (response.text ?? '[]').trim();
  const parsed = JSON.parse(rawText) as Array<{
    targetWord: string;
    turkishMeaning: string;
    romanization?: string;
    charReadings?: string[];
    owlHint: string;
  }>;

  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error('Zeka oyunu kelimeleri üretilemedi.');
  }

  return parsed.slice(0, 8).map((item, idx) => ({
    id: `ai-bw-${params.languageCode}-${Date.now()}-${idx}`,
    targetWord: item.targetWord.trim(),
    turkishMeaning: item.turkishMeaning.trim(),
    romanization: item.romanization?.trim() || undefined,
    charReadings: Array.isArray(item.charReadings)
      ? item.charReadings.map((r) => String(r).trim()).filter(Boolean)
      : undefined,
    owlHint: item.owlHint.trim(),
  }));
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  app.use('/api', verifyCsrfOrOrigin);

  // Auth: Get active session user
  app.get('/api/auth/me', (req, res) => {
    const auth = getAuthenticatedUser(req);
    if (!auth) {
      res.json({ user: null });
      return;
    }
    res.json({ user: toPublicProfile(auth.user) });
  });

  // Auth: Register new persistent account
  app.post('/api/auth/register', (req, res) => {
    const rawUsername = typeof req.body?.username === 'string' ? req.body.username.trim() : '';
    const rawPassword = typeof req.body?.password === 'string' ? req.body.password : '';

    if (rawUsername.length < 2 || rawUsername.length > 32) {
      res.status(400).json({ error: 'Kullanıcı adı 2 ile 32 karakter arasında olmalıdır.' });
      return;
    }
    if (rawPassword.length < 4 || rawPassword.length > 128) {
      res.status(400).json({ error: 'Şifre en az 4 karakter olmalıdır.' });
      return;
    }

    const store = ensureStoreFile();
    const usernameLower = rawUsername.toLocaleLowerCase('tr-TR');
    if (store.users.some((u) => u.usernameLower === usernameLower)) {
      res.status(409).json({ error: 'Bu kullanıcı adı zaten kayıtlı. Giriş yapmayı deneyin.' });
      return;
    }

    const newUser: StoredUser = {
      id: crypto.randomUUID(),
      username: rawUsername,
      usernameLower,
      passwordHash: hashPassword(rawPassword),
      createdAt: new Date().toISOString(),
      progress: createInitialProgress(),
    };

    const token = crypto.randomBytes(32).toString('hex');
    store.users.push(newUser);
    store.sessions.push({
      token,
      userId: newUser.id,
      expiresAt: Date.now() + SESSION_MAX_AGE_SECONDS * 1000,
    });
    saveStore(store);

    setSessionCookie(res, token);
    res.status(201).json({ user: toPublicProfile(newUser) });
  });

  // Auth: Login with persistent session
  app.post('/api/auth/login', (req, res) => {
    const rawUsername = typeof req.body?.username === 'string' ? req.body.username.trim() : '';
    const rawPassword = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!rawUsername || !rawPassword) {
      res.status(400).json({ error: 'Lütfen kullanıcı adı ve şifrenizi girin.' });
      return;
    }

    const store = ensureStoreFile();
    const usernameLower = rawUsername.toLocaleLowerCase('tr-TR');
    const user = store.users.find((u) => u.usernameLower === usernameLower);
    if (!user || !verifyPassword(rawPassword, user.passwordHash)) {
      res.status(401).json({ error: 'Kullanıcı adı veya şifre hatalı.' });
      return;
    }

    // Prune expired sessions and issue a fresh 30-day persistent token
    const now = Date.now();
    store.sessions = store.sessions.filter((s) => s.expiresAt > now);
    const token = crypto.randomBytes(32).toString('hex');
    store.sessions.push({
      token,
      userId: user.id,
      expiresAt: now + SESSION_MAX_AGE_SECONDS * 1000,
    });
    saveStore(store);

    setSessionCookie(res, token);
    res.json({ user: toPublicProfile(user) });
  });

  // Auth: Logout
  app.post('/api/auth/logout', (req, res) => {
    const cookies = parseCookies(req.headers.cookie);
    const token = cookies[SESSION_COOKIE_NAME];
    if (token) {
      const store = ensureStoreFile();
      store.sessions = store.sessions.filter((s) => s.token !== token);
      saveStore(store);
    }
    clearSessionCookie(res);
    res.json({ ok: true });
  });

  // Progress: Select active language
  app.post('/api/progress/select-language', (req, res) => {
    const auth = getAuthenticatedUser(req);
    if (!auth) {
      res.status(401).json({ error: 'Oturum bulunamadı. Lütfen giriş yapın.' });
      return;
    }

    const languageCode = typeof req.body?.languageCode === 'string' ? req.body.languageCode : 'en';
    const lang = getLanguageByCode(languageCode);
    auth.user.progress.selectedLanguageCode = lang.code;
    saveStore(auth.store);

    res.json({ progress: auth.user.progress });
  });

  // Lesson generation (curated instant packs + Gemini for all 190+ world languages)
  app.post('/api/lesson/generate', async (req, res) => {
    const languageCode = typeof req.body?.languageCode === 'string' ? req.body.languageCode : 'en';
    const rawLevel = Number(req.body?.level ?? 1);
    const level = Math.min(6, Math.max(1, Number.isFinite(rawLevel) ? rawLevel : 1));
    const rawCount = Number(req.body?.questionCount ?? 5);
    const questionCount = rawCount === 15 ? 15 : rawCount === 10 ? 10 : 5;
    const preferAi = Boolean(req.body?.preferAi);

    const hasCurated = CURATED_LANGUAGE_CODES.has(languageCode);

    if (hasCurated && !preferAi) {
      const questions = buildCuratedLesson(languageCode, questionCount, level);
      res.json({ questions, source: 'curated' });
      return;
    }

    try {
      const questions = await generateLessonWithGemini({
        languageCode,
        level,
        questionCount,
      });
      res.json({ questions, source: 'gemini' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Ders oluşturulamadı.';
      if (message === 'GEMINI_API_KEY_MISSING') {
        if (hasCurated) {
          const questions = buildCuratedLesson(languageCode, questionCount, level);
          res.json({ questions, source: 'curated' });
          return;
        }
        res.status(503).json({
          error:
            'Bu dil için dinamik ders üretimi Gemini API anahtarı gerektirir. Hazır müfredatlı dillerden birini hemen seçebilirsiniz.',
          code: 'GEMINI_API_KEY_MISSING',
        });
        return;
      }
      res.status(500).json({ error: `Ders hazırlanırken hata oluştu: ${message}` });
    }
  });

  // Brain games word generation
  app.post('/api/game/generate', async (req, res) => {
    const languageCode = typeof req.body?.languageCode === 'string' ? req.body.languageCode : 'en';
    const rawLevel = Number(req.body?.level ?? 1);
    const level = Math.min(6, Math.max(1, Number.isFinite(rawLevel) ? rawLevel : 1));
    const preferAi = Boolean(req.body?.preferAi);

    const curated = getCuratedPack(languageCode);
    if (curated && !preferAi) {
      res.json({ words: curated.brainWords, source: 'curated' });
      return;
    }

    try {
      const words = await generateBrainWordsWithGemini({ languageCode, level });
      res.json({ words, source: 'gemini' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Zeka oyunu hazırlanamadı.';
      if (message === 'GEMINI_API_KEY_MISSING') {
        if (curated) {
          res.json({ words: curated.brainWords, source: 'curated' });
          return;
        }
        res.status(503).json({
          error:
            'Bu dil için yapay zeka destekli zeka oyunu kelimeleri üretmek üzere Gemini API anahtarı gereklidir.',
          code: 'GEMINI_API_KEY_MISSING',
        });
        return;
      }
      res.status(500).json({ error: `Zeka oyunu hazırlanırken hata oluştu: ${message}` });
    }
  });

  // Progress: Complete a lesson and generate official report
  app.post('/api/progress/complete-lesson', (req, res) => {
    const auth = getAuthenticatedUser(req);
    if (!auth) {
      res.status(401).json({ error: 'Oturum bulunamadı. Lütfen giriş yapın.' });
      return;
    }

    const languageCode = typeof req.body?.languageCode === 'string' ? req.body.languageCode : 'en';
    const level = Math.min(6, Math.max(1, Number(req.body?.level ?? 1)));
    const isTimed = Boolean(req.body?.isTimed);
    const timedOut = Boolean(req.body?.timedOut);
    const durationSeconds = Math.max(0, Number(req.body?.durationSeconds ?? 0));
    const records = Array.isArray(req.body?.records)
      ? (req.body.records as AnsweredQuestionRecord[])
      : [];

    const lang = getLanguageByCode(languageCode);
    const prevProgress = structuredClone(auth.user.progress);

    const correctCount = records.filter((r) => r.isCorrect).length;
    const totalQuestions = records.length;
    const accuracyPercent =
      totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

    const xpEarned = calculateLessonXp({
      correctCount,
      totalQuestions,
      isTimed,
      level,
    });

    const newXp = prevProgress.xp + xpEarned;
    const newLevel = calculateLevelFromXp(newXp);
    const streakUpdate = updateDailyStreak(
      prevProgress.streakCount,
      prevProgress.lastActiveDate,
      prevProgress.activeDates,
      getLocalIsoDate()
    );

    const practiced = prevProgress.languagesPracticed.includes(lang.code)
      ? prevProgress.languagesPracticed
      : [...prevProgress.languagesPracticed, lang.code];

    const currentLangLevel = prevProgress.languageLevels[lang.code] ?? 1;
    const updatedLangLevel =
      accuracyPercent >= 60 ? Math.min(6, Math.max(currentLangLevel, level + 1)) : currentLangLevel;

    const updatedProgress: UserProgress = {
      ...prevProgress,
      xp: newXp,
      level: newLevel,
      streakCount: streakUpdate.streakCount,
      lastActiveDate: streakUpdate.lastActiveDate,
      activeDates: streakUpdate.activeDates,
      selectedLanguageCode: lang.code,
      completedLessonsCount: prevProgress.completedLessonsCount + 1,
      languagesPracticed: practiced,
      languageLevels: {
        ...prevProgress.languageLevels,
        [lang.code]: updatedLangLevel,
      },
      recentHistory: [
        {
          id: crypto.randomUUID(),
          date: new Date().toISOString(),
          languageCode: lang.code,
          languageName: lang.turkishName,
          level,
          accuracyPercent,
          xpEarned,
          kind: 'ders' as const,
        },
        ...prevProgress.recentHistory,
      ].slice(0, 20),
    };

    const newlyUnlockedBadges = evaluateUnlockedBadges(updatedProgress, {
      accuracyPercent,
    });
    updatedProgress.unlockedBadgeIds = [
      ...updatedProgress.unlockedBadgeIds,
      ...newlyUnlockedBadges.map((b) => b.id),
    ];

    auth.user.progress = updatedProgress;
    saveStore(auth.store);

    const report = buildLessonReport({
      languageCode: lang.code,
      languageName: lang.turkishName,
      level,
      records,
      durationSeconds,
      isTimed,
      timedOut,
      previousProgress: prevProgress,
      xpEarned,
      newLevel,
      streakAfter: streakUpdate.streakCount,
      newlyUnlockedBadges,
    });

    res.json({ progress: updatedProgress, report });
  });

  // Progress: Complete a brain game round
  app.post('/api/progress/complete-game', (req, res) => {
    const auth = getAuthenticatedUser(req);
    if (!auth) {
      res.status(401).json({ error: 'Oturum bulunamadı. Lütfen giriş yapın.' });
      return;
    }

    const languageCode = typeof req.body?.languageCode === 'string' ? req.body.languageCode : 'en';
    const score = Math.max(0, Number(req.body?.score ?? 50));
    const lang = getLanguageByCode(languageCode);
    const prevProgress = auth.user.progress;

    const xpEarned = Math.min(120, Math.max(25, Math.round(score)));
    const newXp = prevProgress.xp + xpEarned;
    const newLevel = calculateLevelFromXp(newXp);
    const streakUpdate = updateDailyStreak(
      prevProgress.streakCount,
      prevProgress.lastActiveDate,
      prevProgress.activeDates,
      getLocalIsoDate()
    );

    const practiced = prevProgress.languagesPracticed.includes(lang.code)
      ? prevProgress.languagesPracticed
      : [...prevProgress.languagesPracticed, lang.code];

    const updatedProgress: UserProgress = {
      ...prevProgress,
      xp: newXp,
      level: newLevel,
      streakCount: streakUpdate.streakCount,
      lastActiveDate: streakUpdate.lastActiveDate,
      activeDates: streakUpdate.activeDates,
      gamesWonCount: prevProgress.gamesWonCount + 1,
      languagesPracticed: practiced,
      recentHistory: [
        {
          id: crypto.randomUUID(),
          date: new Date().toISOString(),
          languageCode: lang.code,
          languageName: lang.turkishName,
          level: prevProgress.languageLevels[lang.code] ?? 1,
          accuracyPercent: 100,
          xpEarned,
          kind: 'oyun' as const,
        },
        ...prevProgress.recentHistory,
      ].slice(0, 20),
    };

    const newlyUnlockedBadges = evaluateUnlockedBadges(updatedProgress);
    updatedProgress.unlockedBadgeIds = [
      ...updatedProgress.unlockedBadgeIds,
      ...newlyUnlockedBadges.map((b) => b.id),
    ];

    auth.user.progress = updatedProgress;
    saveStore(auth.store);

    res.json({
      progress: updatedProgress,
      xpEarned,
      newlyUnlockedBadges,
    });
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BilgeBaykuş server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
