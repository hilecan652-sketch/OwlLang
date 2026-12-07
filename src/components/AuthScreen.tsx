import { useState, type FormEvent } from 'react';
import { AlertCircle, ArrowRight, Lock, User } from 'lucide-react';
import { loginAccount, registerAccount } from '../services/api';
import type { UserProfile } from '../types/app';
import { OWL_IMAGE_PATH } from './OwlMascot';

interface AuthScreenProps {
  onAuthenticated: (user: UserProfile) => void;
}

export function AuthScreen({ onAuthenticated }: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'register'>('register');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const trimmedName = username.trim();
    if (trimmedName.length < 2) {
      setError('Kullanıcı adı en az 2 karakter olmalıdır.');
      return;
    }
    if (password.length < 4) {
      setError('Şifre en az 4 karakter olmalıdır.');
      return;
    }

    setSubmitting(true);
    try {
      const res =
        mode === 'register'
          ? await registerAccount(trimmedName, password)
          : await loginAccount(trimmedName, password);
      onAuthenticated(res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Giriş yapılamadı.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F8F7FB] flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 bg-white border border-[#E5E0F0] rounded-3xl overflow-hidden shadow-sm">
        {/* Sol tanıtım ve Mor Baykuş bölümü */}
        <div className="lg:col-span-6 bg-[#F4F0FA] p-8 sm:p-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#E5E0F0]">
          <div>
            <p className="font-display text-lg font-extrabold text-[#5B32AC] tracking-tight">
              BilgeBaykuş Akademisi
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#181326] mt-4 leading-tight text-balance">
              Dünyadaki tüm dilleri mor baykuş rehberliğinde keşfet
            </h1>
            <p className="mt-4 text-[15px] leading-relaxed text-[#4B435E] max-w-md">
              190’dan fazla dünya dilinde seviye seviye ilerle, süreli veya süresiz testler çöz, dile özel zeka oyunları oyna ve günlük serini koruyarak rozetler kazan.
            </p>
          </div>

          <div className="mt-8 flex items-center gap-5 bg-white border border-[#E5E0F0] rounded-2xl p-4">
            <div className="w-24 h-24 shrink-0 rounded-xl bg-white flex items-center justify-center overflow-hidden">
              <img
                src={OWL_IMAGE_PATH}
                alt="BilgeBaykuş mor baykuş maskotu"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain scale-[1.45]"
              />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#5E35B1]">
                Mor Baykuş Rehberin Diyor ki:
              </p>
              <p className="text-sm text-[#2A223D] mt-1 leading-relaxed">
                Bir kez ismin ve şifrenle giriş yaptığında seni unutmam; her açılışta kaldığın seviyeden ve günlük serinden devam edersin!
              </p>
            </div>
          </div>
        </div>

        {/* Sağ giriş / kayıt formu */}
        <div className="lg:col-span-6 p-8 sm:p-10 flex flex-col justify-center">
          <div className="flex items-center gap-1 p-1 bg-[#F2EFF8] rounded-xl mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError(null);
              }}
              className={`flex-1 py-2 px-4 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'register'
                  ? 'bg-white text-[#181326] shadow-xs'
                  : 'text-[#5C5370] hover:text-[#181326]'
              }`}
            >
              Yeni Hesap Oluştur
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`flex-1 py-2 px-4 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'login'
                  ? 'bg-white text-[#181326] shadow-xs'
                  : 'text-[#5C5370] hover:text-[#181326]'
              }`}
            >
              Giriş Yap
            </button>
          </div>

          <h2 className="font-display text-2xl font-bold text-[#181326]">
            {mode === 'register' ? 'Aramıza Katıl' : 'Tekrar Hoş Geldin'}
          </h2>
          <p className="text-sm text-[#574E6B] mt-1">
            {mode === 'register'
              ? 'İsmini ve şifreni belirle; ilerlemen, rozetlerin ve günlük serin güvenle saklansın.'
              : 'Kayıtlı ismin ve şifrenle kaldığın dersten devam et.'}
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="auth-username"
                className="block text-sm font-medium text-[#2B2340] mb-1.5"
              >
                İsim / Kullanıcı Adı
              </label>
              <div className="relative">
                <User
                  aria-hidden="true"
                  className="w-4 h-4 text-[#776D8C] absolute left-3.5 top-1/2 -translate-y-1/2"
                />
                <input
                  id="auth-username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Örn. Zeynep"
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#D8D1E8] rounded-xl text-[#181326] placeholder:text-[#968CA9] focus:outline-none focus:border-[#6D3FC7] focus:ring-2 focus:ring-[#6D3FC7]/15"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-sm font-medium text-[#2B2340] mb-1.5"
              >
                Şifre
              </label>
              <div className="relative">
                <Lock
                  aria-hidden="true"
                  className="w-4 h-4 text-[#776D8C] absolute left-3.5 top-1/2 -translate-y-1/2"
                />
                <input
                  id="auth-password"
                  name="password"
                  type="password"
                  autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="En az 4 karakter"
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#D8D1E8] rounded-xl text-[#181326] placeholder:text-[#968CA9] focus:outline-none focus:border-[#6D3FC7] focus:ring-2 focus:ring-[#6D3FC7]/15"
                />
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-sm"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-5 bg-[#6D3FC7] hover:bg-[#5B32AC] disabled:opacity-60 text-white font-semibold text-sm rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>
                {submitting
                  ? 'İşleniyor...'
                  : mode === 'register'
                    ? 'Kaydol ve Öğrenmeye Başla'
                    : 'Kalıcı Olarak Giriş Yap'}
              </span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>

          <p className="mt-5 text-xs text-[#6A617F] leading-relaxed">
            Kalıcı oturum etkindir: Uygulamayı kapatıp yeniden açtığınızda tekrar giriş yapmanız gerekmez.
          </p>
        </div>
      </div>
    </div>
  );
}
