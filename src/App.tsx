import React, { useState, useEffect, useRef } from "react";
import { 
  Gift, Sparkles, Heart, Star, Send, Volume2, VolumeX, 
  MessageCircle, TreePine, RefreshCw
} from "lucide-react";

export default function App() {
  const [recipient] = useState("Família e Amigos");
  const [sender] = useState("Guilherme");
  const [year] = useState("2027");

  // AI Blessing State
  const [aiBlessing, setAiBlessing] = useState("");
  const [loadingBlessing, setLoadingBlessing] = useState(false);

  // Santa Letter State
  const [santaWish, setSantaWish] = useState("");
  const [santaReply, setSantaReply] = useState("");
  const [loadingSanta, setLoadingSanta] = useState(false);

  // Audio / Music State
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const chimeIntervalRef = useRef<number | null>(null);

  // Interactive Gift Box State
  const [openedGifts, setOpenedGifts] = useState<number[]>([]);
  const [activeGiftModal, setActiveGiftModal] = useState<{title: string; text: string} | null>(null);

  // Snowfall canvas effect
  useEffect(() => {
    const canvas = document.getElementById("snowCanvas") as HTMLCanvasElement;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    const flakes = Array.from({ length: 90 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 3 + 1,
      speed: Math.random() * 1.5 + 0.5,
      wind: Math.random() * 0.5 - 0.25,
    }));

    let animationFrameId: number;
    const render = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
      ctx.beginPath();
      flakes.forEach((flake) => {
        ctx.moveTo(flake.x, flake.y);
        ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2, true);
        flake.y += flake.speed;
        flake.x += flake.wind;
        if (flake.y > height) {
          flake.y = -10;
          flake.x = Math.random() * width;
        }
      });
      ctx.fill();
      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  // Web Audio chime generator for festive sound
  const toggleMusic = () => {
    if (!isPlayingMusic) {
      try {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        audioCtxRef.current = new AudioContextClass();
        
        const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
        let i = 0;
        
        const playChime = () => {
          if (!audioCtxRef.current) return;
          const ctx = audioCtxRef.current;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          
          osc.type = "sine";
          osc.frequency.setValueAtTime(notes[i % notes.length], ctx.currentTime);
          i++;
          
          gain.gain.setValueAtTime(0.08, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.2);
          
          osc.connect(gain);
          gain.connect(ctx.destination);
          
          osc.start();
          osc.stop(ctx.currentTime + 1.2);
        };

        playChime();
        chimeIntervalRef.current = window.setInterval(playChime, 1800);
        setIsPlayingMusic(true);
      } catch (e) {
        console.error("Audio error:", e);
      }
    } else {
      if (chimeIntervalRef.current) clearInterval(chimeIntervalRef.current);
      if (audioCtxRef.current) {
        audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
      setIsPlayingMusic(false);
    }
  };

  // Generate AI Blessing
  const handleGenerateBlessing = async () => {
    setLoadingBlessing(true);
    try {
      const res = await fetch("/api/gemini/blessing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recipient, sender, year }),
      });
      const data = await res.json();
      if (data.message) {
        setAiBlessing(data.message);
      }
    } catch (err) {
      console.error(err);
      setAiBlessing("Que o espírito do Natal renove nossas esperanças e que 2027 traga paz, saúde e abundantes bênçãos divinas para todos!");
    } finally {
      setLoadingBlessing(false);
    }
  };

  // Generate Santa Reply
  const handleSantaLetter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!santaWish.trim()) return;
    setLoadingSanta(true);
    try {
      const res = await fetch("/api/gemini/santa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wish: santaWish, name: sender }),
      });
      const data = await res.json();
      if (data.reply) {
        setSantaReply(data.reply);
      }
    } catch (err) {
      console.error(err);
      setSantaReply("Ho ho ho! Recebi sua cartinha com muito carinho! Que o seu Natal seja mágico e que 2027 seja um ano extraordinário!");
    } finally {
      setLoadingSanta(false);
    }
  };

  // Gift box contents
  const giftSurprises = [
    { title: "🎁 Bênção de Família", text: "Que o lar de vocês seja sempre um refúgio de paz, amor incondicional e união. Que Deus abençoe cada passo em 2027!" },
    { title: "⭐ Estrela Guia (2007 - 2027)", text: "Relembrando os melhores momentos desde 2007 até chegarmos em 2027, nossa jornada é marcada por superação, amor e lindas memórias!" },
    { title: "🎄 Magia do Natal", text: "O verdadeiro espírito natalino vive em nossos corações quando praticamos a generosidade, o perdão e o carinho com quem amamos." },
    { title: "🕊️ Próspero Ano Novo", text: "Que 2027 venha repleto de portas abertas, sorrisos sinceros, conquistas inesquecíveis e muita saúde!" }
  ];

  const openGift = (idx: number) => {
    if (!openedGifts.includes(idx)) {
      setOpenedGifts([...openedGifts, idx]);
    }
    setActiveGiftModal(giftSurprises[idx]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-red-950 via-slate-900 to-emerald-950 text-white relative overflow-x-hidden font-sans">
      {/* Snowfall Canvas */}
      <canvas id="snowCanvas" className="absolute inset-0 pointer-events-none z-10" />

      {/* Top Floating Header */}
      <header className="relative z-20 container mx-auto px-4 py-4 flex flex-wrap items-center justify-between border-b border-red-500/20 backdrop-blur-md bg-black/30 sticky top-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-red-600 flex items-center justify-center shadow-lg shadow-red-600/50 animate-pulse">
            <TreePine className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-red-400 via-amber-200 to-emerald-400 bg-clip-text text-transparent">
              Natal de Guilherme
            </h1>
            <p className="text-xs text-amber-200/80">Feliz Natal & Próspero 2027</p>
          </div>
        </div>

        <div className="flex items-center gap-3 mt-2 sm:mt-0">
          <button
            onClick={toggleMusic}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition-all shadow-lg ${
              isPlayingMusic 
                ? "bg-amber-500 text-slate-950 shadow-amber-500/50 animate-bounce" 
                : "bg-red-900/60 hover:bg-red-800 text-amber-200 border border-amber-500/30"
            }`}
          >
            {isPlayingMusic ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            {isPlayingMusic ? "Sons de Natal Ativos" : "Tocar Sinos de Natal"}
          </button>
        </div>
      </header>

      {/* Main Hero Banner */}
      <section className="relative z-20 container mx-auto px-4 py-12 md:py-20 text-center">
        <div className="max-w-4xl mx-auto backdrop-blur-xl bg-white/5 border border-amber-500/30 rounded-3xl p-8 md:p-12 shadow-2xl shadow-red-950/80 relative overflow-hidden">
          {/* Glowing background circles */}
          <div className="absolute -top-24 -left-24 w-72 h-72 bg-red-600/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-emerald-600/20 rounded-full blur-3xl pointer-events-none" />

          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-sm font-medium mb-6">
            <Sparkles className="w-4 h-4" /> Especial de Natal & Boas Festas para {year}
          </div>

          <h2 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6 leading-tight">
            Feliz Natal, <span className="bg-gradient-to-r from-red-400 via-amber-300 to-emerald-300 bg-clip-text text-transparent">{recipient}</span>!
          </h2>

          {/* Nostalgia 2007 & Future 2027 mention */}
          <div className="flex flex-wrap justify-center gap-4 text-xs md:text-sm text-amber-200/90 font-medium mb-8">
            <span className="px-3 py-1 rounded-full bg-red-900/40 border border-red-500/30">✨ Memórias desde 2007</span>
            <span className="px-3 py-1 rounded-full bg-emerald-900/40 border border-emerald-500/30">🌟 Rumo a {year} com Bênçãos</span>
            <span className="px-3 py-1 rounded-full bg-amber-900/40 border border-amber-500/30">❤️ Família & União</span>
          </div>

          {/* Greeting Message Card */}
          <div className="bg-slate-900/80 border border-amber-500/20 rounded-2xl p-6 md:p-8 mb-8 text-left shadow-inner">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs uppercase tracking-wider text-amber-400 font-bold flex items-center gap-1.5">
                <Heart className="w-4 h-4 text-red-500 fill-red-500" /> Mensagem de Guilherme
              </span>
              <span className="text-xs text-slate-400">De: Guilherme</span>
            </div>
            
            {aiBlessing ? (
              <p className="text-lg md:text-xl text-amber-100 italic leading-relaxed font-serif whitespace-pre-line animate-fadeIn">
                "{aiBlessing}"
              </p>
            ) : (
              <p className="text-lg md:text-xl text-amber-100 italic leading-relaxed font-serif">
                "Que nesta noite sagrada, o menino Jesus renasça em nossos corações trazendo paz, harmonia e muita luz. Que Deus abençoe grandemente cada pessoa da sua família, hoje e em todo o ano de {year}!"
              </p>
            )}

            <div className="mt-6 flex flex-wrap gap-3 items-center justify-between pt-4 border-t border-slate-800">
              <button
                onClick={handleGenerateBlessing}
                disabled={loadingBlessing}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white font-semibold text-sm shadow-lg shadow-red-900/50 transition-all cursor-pointer disabled:opacity-50"
              >
                {loadingBlessing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                {loadingBlessing ? "Gerando Bênção com IA..." : "✨ Gerar Nova Bênção Mágica com IA"}
              </button>

              <span className="text-xs text-slate-400">Com fé e esperança para {year}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Gift Boxes Section */}
      <section className="relative z-25 container mx-auto px-4 py-12">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h3 className="text-2xl md:text-3xl font-bold text-amber-200 mb-2">🎁 Caixas de Presente Mágicas</h3>
          <p className="text-sm text-slate-300">Clique nas caixas abaixo para abrir as surpresas de Natal e bênçãos para {year}!</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
          {giftSurprises.map((gift, idx) => {
            const isOpened = openedGifts.includes(idx);
            return (
              <div
                key={idx}
                onClick={() => openGift(idx)}
                className={`cursor-pointer rounded-2xl p-6 border transition-all duration-300 transform hover:-translate-y-2 flex flex-col items-center text-center shadow-xl ${
                  isOpened 
                    ? "bg-slate-900/90 border-amber-500/50 shadow-amber-500/10" 
                    : "bg-gradient-to-b from-red-900/80 to-red-950/90 border-red-500/40 shadow-red-950/50 animate-pulse"
                }`}
              >
                <div className="w-16 h-16 rounded-2xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center mb-4 relative">
                  <Gift className={`w-8 h-8 ${isOpened ? "text-amber-400" : "text-amber-300"}`} />
                  {!isOpened && (
                    <span className="absolute -top-2 -right-2 w-5 h-5 bg-red-600 rounded-full text-[10px] font-bold flex items-center justify-center text-white">
                      !
                    </span>
                  )}
                </div>
                <h4 className="font-bold text-amber-200 text-base mb-1">{gift.title}</h4>
                <p className="text-xs text-slate-300">
                  {isOpened ? "Toque para ler novamente" : "Toque para abrir o presente"}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Santa Claus Interactive Letter Section */}
      <section className="relative z-20 container mx-auto px-4 py-12 max-w-4xl">
        <div className="backdrop-blur-xl bg-gradient-to-br from-red-950/70 via-slate-900/90 to-emerald-950/70 border border-amber-500/30 rounded-3xl p-8 md:p-10 shadow-2xl">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-red-600/30 border border-red-500/50 text-red-400 mb-3 shadow-lg">
              🎅
            </div>
            <h3 className="text-2xl font-bold text-amber-200">Cartinha Mágica para o Papai Noel</h3>
            <p className="text-sm text-slate-300">Escreva seu pedido de Natal ou mensagem de fim de ano para receber uma resposta especial.</p>
          </div>

          <form onSubmit={handleSantaLetter} className="space-y-4">
            <div>
              <textarea
                rows={3}
                value={santaWish}
                onChange={(e) => setSantaWish(e.target.value)}
                placeholder="Querido Papai Noel, neste Natal eu gostaria de pedir paz, saúde para minha família e que 2027 seja..."
                className="w-full bg-slate-950/80 border border-amber-500/30 rounded-2xl p-4 text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 text-sm"
              />
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={loadingSanta || !santaWish.trim()}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold text-sm shadow-lg shadow-emerald-900/50 transition-all cursor-pointer disabled:opacity-50"
              >
                {loadingSanta ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                {loadingSanta ? "Papai Noel está escrevendo..." : "Enviar Cartinha ao Papai Noel"}
              </button>
            </div>
          </form>

          {santaReply && (
            <div className="mt-8 bg-amber-950/30 border border-amber-500/40 rounded-2xl p-6 relative animate-fadeIn">
              <div className="absolute -top-3 left-6 px-3 py-0.5 bg-amber-500 text-slate-950 font-bold text-xs rounded-full">
                Resposta do Papai Noel 🎅
              </div>
              <p className="text-amber-100 italic font-serif leading-relaxed mt-2 whitespace-pre-line">
                "{santaReply}"
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Gift Modal Popup */}
      {activeGiftModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-slate-900 border border-amber-500/50 rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl relative text-center">
            <div className="w-16 h-16 rounded-full bg-amber-500/20 border border-amber-400/50 flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-8 h-8 text-amber-400 animate-pulse" />
            </div>
            <h4 className="text-xl font-bold text-amber-200 mb-3">{activeGiftModal.title}</h4>
            <p className="text-slate-200 text-sm md:text-base italic font-serif leading-relaxed mb-6">
              "{activeGiftModal.text}"
            </p>
            <button
              onClick={() => setActiveGiftModal(null)}
              className="px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-semibold text-sm shadow-lg transition-all cursor-pointer"
            >
              Fechar Presente
            </button>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="relative z-20 container mx-auto px-4 py-8 text-center border-t border-red-500/20 text-xs text-slate-400 space-y-2">
        <p className="text-amber-200/90 font-medium">
          Que Deus abençoe grandemente a sua vida, sua família e todos os seus entes queridos neste Natal e em todo o ano de {year}! ❤️🎄
        </p>
        <p>© {new Date().getFullYear()} - Natal de Guilherme.</p>
      </footer>
    </div>
  );
}
