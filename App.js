import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Lock, Plus, Trash2, Edit3, KeyRound, Image as ImageIcon, Tags, X, Loader2, Check, ChevronLeft, ChevronRight } from "lucide-react";

// ---- Utilities ----
const cn = (...classes) => classes.filter(Boolean).join(" ");
const DEFAULT_PASSWORD = "0213";
const LS_KEY = "photoStudio.photos.v1";

// Sample starter photos (royalty-free placeholders)
const STARTER = [
  {
    id: crypto.randomUUID(),
    title: "바다에 부서지는 햇살",
    url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1400&auto=format&fit=crop",
    tags: ["바다", "낮", "맑음", "가로", "여름", "파랑"],
    width: 1400,
    height: 933,
  },
  {
    id: crypto.randomUUID(),
    title: "비 내리는 골목",
    url: "https://images.unsplash.com/photo-1496307042754-b4aa456c4a2d?q=80&w=1400&auto=format&fit=crop",
    tags: ["도시", "비", "세로", "야간", "감성", "우산"],
    width: 933,
    height: 1400,
  },
  {
    id: crypto.randomUUID(),
    title: "고요한 산 안개",
    url: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?q=80&w=1400&auto=format&fit=crop",
    tags: ["산", "안개", "아침", "가로", "초록", "자연"],
    width: 1400,
    height: 934,
  },
  {
    id: crypto.randomUUID(),
    title: "유리관의 미술관 홀",
    url: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1400&auto=format&fit=crop",
    tags: ["실내", "미술관", "건축", "가로", "대칭", "모던"],
    width: 1400,
    height: 934,
  },
  {
    id: crypto.randomUUID(),
    title: "노을빛 해변 산책",
    url: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?q=80&w=1400&auto=format&fit=crop",
    tags: ["바다", "노을", "가로", "산책", "따뜻함", "주황"],
    width: 1400,
    height: 934,
  },
  {
    id: crypto.randomUUID(),
    title: "겨울 호수의 고요",
    url: "https://images.unsplash.com/photo-1511497584788-876760111969?q=80&w=1400&auto=format&fit=crop",
    tags: ["호수", "겨울", "차분", "세로", "회색", "차가움"],
    width: 934,
    height: 1400,
  },
];

function useLocalPhotos() {
  const [photos, setPhotos] = useState(() => {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return STARTER;
  });

  useEffect(() => {
    localStorage.setItem(LS_KEY, JSON.stringify(photos));
  }, [photos]);

  return [photos, setPhotos];
}

function uniqueTags(photos) {
  const s = new Set();
  photos.forEach((p) => p.tags.forEach((t) => s.add(t)));
  return Array.from(s).sort((a, b) => a.localeCompare(b, "ko"));
}

// ---- Main App ----
export default function App() {
  const [photos, setPhotos] = useLocalPhotos();
  const [mode, setMode] = useState("suggest"); // default landing: 추천
  const [queryTags, setQueryTags] = useState([]); // selected tags for suggestion
  const [devOpen, setDevOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [pw, setPw] = useState("");
  const [pwError, setPwError] = useState("");

  const tags = useMemo(() => uniqueTags(photos), [photos]);

  const todayPicks = useMemo(() => {
    // pick 5 for "오늘의 사진 추천"
    const arr = [...photos];
    // simple deterministic shuffle by date seed
    const seed = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
    let hash = 0;
    for (let i = 0; i < seed.length; i++) hash = (hash * 33 + seed.charCodeAt(i)) >>> 0;
    arr.sort((a, b) => (hash % (a.id.charCodeAt(0) + 7)) - (hash % (b.id.charCodeAt(0) + 7)));
    return arr.slice(0, 5);
  }, [photos]);

  const filtered = useMemo(() => {
    if (queryTags.length === 0) return photos;
    return photos.filter((p) => queryTags.every((t) => p.tags.includes(t)));
  }, [photos, queryTags]);

  const clearAll = () => setQueryTags([]);

  // Developer auth
  const onCheckPw = () => {
    if (pw === DEFAULT_PASSWORD) {
      setIsAdmin(true);
      setPwError("");
      setDevOpen(false);
      setPw("");
    } else {
      setPwError("비밀번호가 올바르지 않습니다.");
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      {/* Top Hero: 오늘의 사진 추천 */}
      <HeroCarousel picks={todayPicks} />

      {/* Switcher */}
      <div className="sticky top-0 z-30 backdrop-blur bg-white/70 border-b">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4 p-4">
          <div className="flex items-center gap-3">
            <span className="text-sm tracking-widest text-neutral-500">STUDIO</span>
            <span className="font-semibold">가정적인 지훈 · 사진관</span>
          </div>
          <div className="flex items-center gap-2">
            <SegmentedControl
              value={mode}
              onChange={setMode}
              items={[
                { value: "suggest", label: "추천" },
                { value: "all", label: "모든 사진" },
              ]}
            />
          </div>
        </div>
      </div>

      {/* Content */}
      <main className="max-w-6xl mx-auto px-4 pb-28">
        {mode === "suggest" ? (
          <SuggestSection
            tags={tags}
            selected={queryTags}
            onToggleTag={(t) =>
              setQueryTags((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]))
            }
            onClear={clearAll}
            results={filtered}
          />
        ) : (
          <AllSection photos={photos} />
        )}
      </main>

      {/* Footer / Dev mode */}
      <footer className="border-t bg-white/70 backdrop-blur sticky bottom-0 z-30">
        <div className="max-w-6xl mx-auto flex items-center justify-between p-3">
          <p className="text-xs text-neutral-500">
            © {new Date().getFullYear()} 사진 추천 온라인 사진관 · 고급진 미술관 무드
          </p>
          <button
            onClick={() => setDevOpen(true)}
            className="inline-flex items-center gap-2 px-3 py-2 text-sm rounded-xl border shadow-sm hover:shadow transition-all"
          >
            <Lock className="w-4 h-4" /> 개발자 모드
          </button>
        </div>
      </footer>

      {/* Dev Modal */}
      <AnimatePresence>
        {devOpen && (
          <Modal onClose={() => setDevOpen(false)}>
            <div className="p-4">
              <h3 className="text-lg font-semibold mb-1">개발자 모드</h3>
              <p className="text-sm text-neutral-500 mb-4">비밀번호를 입력하세요.</p>
              <div className="flex items-center gap-2 mb-2">
                <div className="relative flex-1">
                  <KeyRound className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                  <input
                    type="password"
                    value={pw}
                    onChange={(e) => setPw(e.target.value)}
                    placeholder="비밀번호"
                    className="w-full pl-9 pr-3 py-2 rounded-xl border focus:outline-none focus:ring-2 focus:ring-neutral-800"
                  />
                </div>
                <button
                  onClick={onCheckPw}
                  className="px-3 py-2 rounded-xl bg-neutral-900 text-white hover:bg-neutral-800"
                >
                  확인
                </button>
              </div>
              {pwError && <p className="text-sm text-red-500 mt-1">{pwError}</p>}
            </div>
          </Modal>
        )}
      </AnimatePresence>

      {/* Admin Panel */}
      <AnimatePresence>{isAdmin && <AdminPanel photos={photos} setPhotos={setPhotos} onClose={() => setIsAdmin(false)} />}</AnimatePresence>
    </div>
  );
}

// ---- Components ----
function HeroCarousel({ picks }) {
  const [index, setIndex] = useState(0);
  const timer = useRef(null);

  useEffect(() => {
    timer.current = setInterval(() => setIndex((i) => (i + 1) % picks.length), 4000);
    return () => clearInterval(timer.current);
  }, [picks.length]);

  const go = (dir) => setIndex((i) => (i + dir + picks.length) % picks.length);

  return (
    <section className="relative">
      <div className="aspect-[16/8] w-full bg-black">
        <AnimatePresence initial={false}>
          <motion.img
            key={picks[index]?.id}
            src={picks[index]?.url}
            alt={picks[index]?.title || "오늘의 사진"}
            className="w-full h-full object-cover"
            initial={{ opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.6 }}
          />
        </AnimatePresence>
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/20 to-transparent" />
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-center text-white">
        <p className="text-xs tracking-[0.3em] opacity-80">TODAY'S CURATION</p>
        <h1 className="text-2xl md:text-4xl font-semibold text-center mt-1">
          오늘의 사진 추천
        </h1>
        <p className="text-sm opacity-90 mt-2 line-clamp-1">{picks[index]?.title}</p>
      </div>
      <button
        onClick={() => go(-1)}
        className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/70 hover:bg-white shadow"
        aria-label="이전"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button
        onClick={() => go(1)}
        className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/70 hover:bg-white shadow"
        aria-label="다음"
      >
        <ChevronRight className="w-5 h-5" />
      </button>
    </section>
  );
}

function SegmentedControl({ items, value, onChange }) {
  return (
    <div className="inline-flex items-center p-1 rounded-2xl bg-neutral-100 border">
      {items.map((it) => (
        <button
          key={it.value}
          onClick={() => onChange(it.value)}
          className={cn(
            "px-4 py-2 text-sm rounded-xl transition-all",
            value === it.value ? "bg-white shadow font-medium" : "text-neutral-500 hover:text-neutral-800"
          )}
        >
          {it.label}
        </button>
      ))}
    </div>
  );
}

function TagChip({ label, selected, onClick }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "px-3 py-1.5 rounded-full border text-sm transition-all",
        selected ? "bg-neutral-900 text-white border-neutral-900" : "hover:bg-neutral-100"
      )}
    >
      #{label}
    </button>
  );
}

function SuggestSection({ tags, selected, onToggleTag, onClear, results }) {
  return (
    <section className="py-10">
      <div className="mb-6 flex items-center gap-2">
        <Search className="w-5 h-5 text-neutral-500" />
        <h2 className="text-xl font-semibold">사진 추천</h2>
        <span className="text-sm text-neutral-500">키워드를 선택해보세요</span>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {tags.map((t) => (
          <TagChip key={t} label={t} selected={selected.includes(t)} onClick={() => onToggleTag(t)} />
        ))}
      </div>
      <div className="flex items-center gap-2 mb-8">
        <button onClick={onClear} className="text-sm underline text-neutral-600 hover:text-neutral-900">
          선택 초기화
        </button>
        {selected.length > 0 && (
          <span className="text-sm text-neutral-500">선택됨: {selected.map((s) => `#${s}`).join(" ")}</span>
        )}
      </div>

      <Masonry photos={results} />

      {results.length === 0 && (
        <div className="text-center text-neutral-500 py-16">
          해당 키워드 조합에 맞는 사진이 없습니다.
        </div>
      )}
    </section>
  );
}

function AllSection({ photos }) {
  return (
    <section className="py-10">
      <div className="mb-6 flex items-center gap-2">
        <ImageIcon className="w-5 h-5 text-neutral-500" />
        <h2 className="text-xl font-semibold">모든 사진 보기</h2>
        <span className="text-sm text-neutral-500">Instagram 스타일 그리드</span>
      </div>
      <Masonry photos={photos} />
    </section>
  );
}

function Masonry({ photos }) {
  return (
    <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-4 [column-fill:_balance]">
      {photos.map((p) => (
        <figure key={p.id} className="mb-4 break-inside-avoid rounded-2xl overflow-hidden bg-white shadow-sm">
          <img src={p.url} alt={p.title} className="w-full h-auto object-cover" />
          <figcaption className="p-3">
            <div className="text-sm font-medium line-clamp-1">{p.title}</div>
            <div className="mt-1 flex flex-wrap gap-1">
              {p.tags.map((t) => (
                <span key={t} className="text-xs px-2 py-1 rounded-full bg-neutral-100 border text-neutral-600">
                  #{t}
                </span>
              ))}
            </div>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

function Modal({ children, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <motion.div className="fixed inset-0 z-50 grid place-items-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 20, opacity: 0 }}
        className="relative w-full max-w-md rounded-2xl bg-white shadow-xl border overflow-hidden"
      >
        <button onClick={onClose} className="absolute right-3 top-3 p-1 rounded-full hover:bg-neutral-100">
          <X className="w-4 h-4" />
        </button>
        {children}
      </motion.div>
    </motion.div>
  );
}

function AdminPanel({ photos, setPhotos, onClose }) {
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [busy, setBusy] = useState(false);

  const onAdd = async () => {
    if (!url) return;
    setBusy(true);
    const img = await loadImage(url).catch(() => null);
    const width = img?.naturalWidth || 1200;
    const height = img?.naturalHeight || 800;
    const newItem = {
      id: crypto.randomUUID(),
      title: title || "Untitled",
      url,
      tags: tagsInput.split(",").map((s) => s.trim()).filter(Boolean),
      width,
      height,
    };
    setPhotos([newItem, ...photos]);
    setTitle("");
    setUrl("");
    setTagsInput("");
    setBusy(false);
  };

  const onUpload = async (file) => {
    setBusy(true);
    const dataUrl = await fileToDataUrl(file);
    const img = await dataUrlToImage(dataUrl);
    const newItem = {
      id: crypto.randomUUID(),
      title: title || file.name,
      url: dataUrl,
      tags: tagsInput.split(",").map((s) => s.trim()).filter(Boolean),
      width: img.naturalWidth,
      height: img.naturalHeight,
    };
    setPhotos([newItem, ...photos]);
    setTitle("");
    setTagsInput("");
    setBusy(false);
  };

  const onRemove = (id) => setPhotos(photos.filter((p) => p.id !== id));

  return (
    <Modal onClose={onClose}>
      <div className="p-4">
        <div className="flex items-center gap-2 mb-4">
          <Lock className="w-4 h-4" />
          <h3 className="text-lg font-semibold">관리자 창</h3>
          <span className="text-sm text-neutral-500">사진 및 키워드 수정</span>
        </div>

        <div className="grid md:grid-cols-2 gap-3 mb-3">
          <div className="col-span-1">
            <label className="text-sm text-neutral-600">제목</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="사진 제목"
              className="w-full mt-1 px-3 py-2 rounded-xl border focus:outline-none focus:ring-2 focus:ring-neutral-800"
            />
          </div>
          <div className="col-span-1">
            <label className="text-sm text-neutral-600">태그 (쉼표로 구분)</label>
            <input
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="예: 바다, 낮, 가로, 맑음"
              className="w-full mt-1 px-3 py-2 rounded-xl border focus:outline-none focus:ring-2 focus:ring-neutral-800"
            />
          </div>
          <div className="md:col-span-2">
            <label className="text-sm text-neutral-600">이미지 URL</label>
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://..."
              className="w-full mt-1 px-3 py-2 rounded-xl border focus:outline-none focus:ring-2 focus:ring-neutral-800"
            />
          </div>
          <div className="md:col-span-2">
            <label className="text-sm text-neutral-600">또는 파일 업로드</label>
            <label className="mt-1 flex items-center justify-center gap-2 w-full px-4 py-10 border-2 border-dashed rounded-2xl cursor-pointer hover:bg-neutral-50">
              <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && onUpload(e.target.files[0])} />
              <ImageIcon className="w-5 h-5" />
              <span className="text-sm">이미지 파일을 선택하세요</span>
            </label>
          </div>
        </div>
        <div className="flex items-center gap-2 mb-6">
          <button
            onClick={onAdd}
            disabled={busy || !url}
            className={cn(
              "inline-flex items-center gap-2 px-4 py-2 rounded-xl text-white",
              busy ? "bg-neutral-400" : "bg-neutral-900 hover:bg-neutral-800"
            )}
          >
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            URL로 추가
          </button>
          <button onClick={onClose} className="px-4 py-2 rounded-xl border">닫기</button>
        </div>

        <div className="max-h-[40vh] overflow-auto pr-1">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-white">
              <tr className="text-left text-neutral-500">
                <th className="py-2">미리보기</th>
                <th>제목</th>
                <th>태그</th>
                <th className="w-16">삭제</th>
              </tr>
            </thead>
            <tbody>
              {photos.map((p) => (
                <tr key={p.id} className="align-top border-t">
                  <td className="py-2">
                    <img src={p.url} alt={p.title} className="w-16 h-16 object-cover rounded-lg" />
                  </td>
                  <td className="pr-2">
                    <ContentEditable text={p.title} onChange={(t) => setPhotos(photos.map((x) => (x.id === p.id ? { ...x, title: t } : x)))} />
                  </td>
                  <td className="pr-2">
                    <ContentEditable
                      text={p.tags.join(", ")}
                      onChange={(t) =>
                        setPhotos(
                          photos.map((x) => (x.id === p.id ? { ...x, tags: t.split(",").map((s) => s.trim()).filter(Boolean) } : x))
                        )
                      }
                    />
                  </td>
                  <td>
                    <button onClick={() => onRemove(p.id)} className="p-2 rounded-lg hover:bg-neutral-100">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Modal>
  );
}

function ContentEditable({ text, onChange }) {
  const [value, setValue] = useState(text);
  useEffect(() => setValue(text), [text]);
  return (
    <div
      contentEditable
      suppressContentEditableWarning
      className="min-w-[10rem] max-w-[24rem] px-2 py-1 rounded-lg border hover:border-neutral-400 focus:outline-none"
      onInput={(e) => setValue(e.currentTarget.textContent)}
      onBlur={() => onChange(value || "")}
    >
      {value}
    </div>
  );
}

// ---- helpers ----
function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function dataUrlToImage(dataUrl) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.src = dataUrl;
  });
}

