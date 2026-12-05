"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { Award, CheckCircle2, Compass, ExternalLink, Info, Maximize2, Pause, Play, Sparkles, Wind } from "lucide-react";
import { AppShell, Card, PageHeading } from "./AppShell";
import { VIRTUAL_SPACES } from "@/features/virtual/spaces";
import { useBiWaveData } from "@/core/use-biwave-data";

const SceneCanvas = dynamic(() => import("./SceneCanvas").then((mod) => mod.SceneCanvas), {
  ssr: false,
  loading: () => <div className="scene-fallback">Đang khởi tạo không gian 3D WebGL…</div>,
});

const STIMULUS_SCENARIOS = [
  {
    q: "Tình huống 1: Bạn nằm trên giường nhưng đầu óc vẫn tỉnh táo và bắt đầu thấy khó chịu.",
    options: [
      { id: "clock", label: "Nằm nhìn đồng hồ đếm từng phút xem đã quá 20 phút chưa", ok: false, fb: "Nhìn đồng hồ liên tục làm tăng lo âu và kích hoạt giao cảm. Mốc 15–20 phút chỉ nên cảm nhận ước lượng." },
      { id: "phone", label: "Cầm điện thoại lướt mạng cho đỡ chán ngay trên giường", ok: false, fb: "Ánh sáng xanh và nội dung kích thích khiến não gắn giường với trạng thái tỉnh táo." },
      { id: "leave", label: "Rời giường sang ghế đọc sách ánh sáng ấm (<30 lux) đến khi cơn buồn ngủ quay lại", ok: true, fb: "Chính xác! Rời giường giúp bảo vệ phản xạ có điều kiện 'giường = giấc ngủ' theo chuẩn CBT-I." },
    ],
  },
  {
    q: "Tình huống 2: Đêm qua bạn ngủ ít hơn 2 tiếng so với bình thường và hôm nay cảm thấy mệt.",
    options: [
      { id: "nap3h", label: "Ngủ bù 3 tiếng vào lúc 16:00 chiều", ok: false, fb: "Ngủ trưa quá dài/muộn làm xả hết áp lực ngủ (Process S), khiến đêm nay càng khó vào giấc." },
      { id: "keep", label: "Giữ nguyên giờ thức dậy ổn định, chỉ nghỉ ngắn ≤20 phút trước 14:00 nếu cần và đi ngủ đúng giờ tối nay", ok: true, fb: "Chính xác! Duy trì áp lực ngủ và nhịp sinh học ổn định giúp cơ thể tự phục hồi độ sâu giấc ngủ." },
    ],
  },
];

const LIMINAL_ENVIRONMENTS: { id: "morning-corridor" | "rain-courtyard" | "stillwater-room"; name: string; desc: string }[] = [
  { id: "morning-corridor", name: "The Morning Corridor", desc: "Hành lang tĩnh lặng, ánh sáng chuyển dần từ xanh đêm sang rạng đông ấm dịu." },
  { id: "rain-courtyard", name: "The Rain Courtyard", desc: "Khoảng sân mưa yên ả giúp làm dịu hệ thần kinh giao cảm." },
  { id: "stillwater-room", name: "The Stillwater Room", desc: "Hồ nước tĩnh phản chiếu ánh sáng nhịp nhàng theo hơi thở." },
];

const GROUNDING_54321 = [
  "5 thứ bạn đang nhìn thấy xung quanh",
  "4 cảm giác tiếp xúc cơ thể (lưng tựa ghế, bàn chân chạm sàn…)",
  "3 âm thanh nền nhẹ bạn nghe thấy lúc này",
  "2 mùi hương hoặc không khí bạn cảm nhận",
  "1 điều tích cực nhỏ giúp cơ thể thấy an toàn ngay lúc này",
];

const CBT_THOUGHT_CARDS = [
  {
    id: "cbt1",
    category: "CBT-I · Giấc ngủ",
    distortion: "Thảm họa hóa (Catastrophizing)",
    thought: "Tôi nhất định phải ngủ đủ đúng 8 tiếng mỗi đêm, nếu không ngày mai sẽ sụp đổ hoàn toàn.",
    socratic: "Bạn đã từng hoàn thành tốt công việc/bài thi sau một đêm ngủ ít hơn 8 tiếng chưa? Nhu cầu ngủ có cố định tuyệt đối ở mọi người không?",
    neutral: "Nhu cầu ngủ dao động tự nhiên quanh 7–9 tiếng; cơ thể có khả năng thích nghi và tự bù đắp giấc ngủ sâu vào đêm hôm sau.",
  },
  {
    id: "cbt2",
    category: "CBT-I · Vào giấc",
    distortion: "Tư duy trắng–đen (All-or-Nothing)",
    thought: "Nếu nằm xuống 20 phút mà chưa ngủ được ngay, nghĩa là đêm nay tôi sẽ thức trắng.",
    socratic: "Việc đi vào giấc ngủ có diễn ra như công tắc bật/tắt hay là một quá trình hạ kích hoạt dần dần?",
    neutral: "Mất thời gian để hạ nhịp là hoàn toàn bình thường; nếu còn tỉnh, tôi có thể rời giường thư giãn nhẹ rồi quay lại khi buồn ngủ.",
  },
  {
    id: "cbt3",
    category: "CBT · Căng thẳng & Lo âu tối",
    distortion: "Dự báo tiêu cực (Fortune Telling)",
    thought: "Đầu óc tôi đang nghĩ về quá nhiều việc ngày mai; nếu không giải quyết ngay tối nay mọi thứ sẽ rối tung.",
    socratic: "Suy nghĩ lúc nửa đêm khi não đang mệt có giúp giải quyết vấn đề tốt hơn việc ghi nhanh ra giấy để sáng mai xử lý không?",
    neutral: "Tôi có thể ghi nhanh 3 việc cần làm ra giấy (Constructive Worry) để gửi lại cho ngày mai và cho phép bản thân nghỉ ngơi tối nay.",
  },
];

const BREATH_PACES = [
  { id: "gentle", label: "Nhịp dịu 4–4 giây (~7.5 nhịp/phút)", inhale: 4, exhale: 4 },
  { id: "extended", label: "Thở ra kéo dài 4–6 giây (~6 nhịp/phút)", inhale: 4, exhale: 6 },
  { id: "slow", label: "Nhịp chậm sâu 5–5.5 giây (~5.5 nhịp/phút)", inhale: 5, exhale: 6 },
];

export function VirtualApp() {
  const { data, update } = useBiWaveData();
  const [mode, setMode] = useState<"garden" | "rooms">("garden");
  const [spaceId, setSpaceId] = useState<string>(VIRTUAL_SPACES[0].id);
  const space = VIRTUAL_SPACES.find((item) => item.id === spaceId) ?? VIRTUAL_SPACES[0];
  const [objectId, setObjectId] = useState<string>(space.objects[0].id);
  const activeObject = space.objects.find((item) => item.id === objectId) ?? space.objects[0];

  const [resolvedObjects, setResolvedObjects] = useState<string[]>([]);
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [scenarioChoice, setScenarioChoice] = useState<string | null>(null);
  const [liminalEnv, setLiminalEnv] = useState<"morning-corridor" | "rain-courtyard" | "stillwater-room">("morning-corridor");
  const [paceId, setPaceId] = useState(BREATH_PACES[1].id);
  const [breathingActive, setBreathingActive] = useState(false);
  const [breathPhase, setBreathPhase] = useState<"Hít vào chậm" | "Thở ra nhẹ">("Hít vào chậm");
  const [groundingDone, setGroundingDone] = useState<number[]>([]);
  const [selectedPromptId, setSelectedPromptId] = useState(CBT_THOUGHT_CARDS[0].id);
  const [reframeText, setReframeText] = useState("");
  const [reframeSaved, setReframeSaved] = useState("");

  const pace = BREATH_PACES.find((p) => p.id === paceId) ?? BREATH_PACES[1];
  const activePrompt = CBT_THOUGHT_CARDS.find((p) => p.id === selectedPromptId) ?? CBT_THOUGHT_CARDS[0];
  const currentScenario = STIMULUS_SCENARIOS[scenarioIdx];
  const readinessPct = Math.round((resolvedObjects.length / space.objects.length) * 100);

  useEffect(() => {
    if (!breathingActive) return;
    let isInhale = true;
    setBreathPhase("Hít vào chậm");
    const interval = window.setInterval(() => {
      isInhale = !isInhale;
      setBreathPhase(isInhale ? "Hít vào chậm" : "Thở ra nhẹ");
    }, ((pace.inhale + pace.exhale) / 2) * 1000);
    return () => window.clearInterval(interval);
  }, [breathingActive, pace]);

  function selectSpace(id: string) {
    setSpaceId(id);
    const next = VIRTUAL_SPACES.find((item) => item.id === id) ?? VIRTUAL_SPACES[0];
    setObjectId(next.objects[0].id);
  }

  function handleObjectPick(id: string) {
    setObjectId(id);
    if (space.id === "stimulus-room") {
      setResolvedObjects((curr) => (curr.includes(id) ? curr.filter((x) => x !== id) : [...curr, id]));
    }
  }

  function saveReframing() {
    if (!reframeText.trim()) return;
    update((curr) => ({
      ...curr,
      reflections: [
        {
          id: crypto.randomUUID(),
          prompt: `[${activePrompt.category}] ${activePrompt.thought}`,
          response: reframeText.trim(),
          createdAt: new Date().toISOString(),
        },
        ...curr.reflections,
      ],
    }));
    setReframeText("");
    setReframeSaved("Đã ổn định tinh thể nhận thức và lưu vào nhật ký CBT trên thiết bị.");
  }

  function openFullscreenGarden() {
    const iframe = document.getElementById("mind-garden-iframe");
    if (iframe && iframe.requestFullscreen) {
      iframe.requestFullscreen().catch(() => {});
    }
  }

  return (
    <AppShell>
      <PageHeading
        eyebrow="3D INTERACTIVE RELAXATION & CBT-I SPACES"
        title="Không gian Thư giãn 3D & Phòng CBT-I"
        description="Dạo bước trong Khu Vườn Tâm Trí 3D mở (9 trạm thư giãn, đồng cỏ 24.000 ngọn cỏ, hồ gương soi, Cây Tự Thân, Bàn Cân Suy Nghĩ, Hải Đăng Nhịp Thở) hoặc thực hành tại 3 phòng CBT-I chuyên biệt."
      />

      <div className="layer-toggle-bar">
        <button type="button" className={`layer-tab ${mode === "garden" ? "active" : ""}`} onClick={() => setMode("garden")}>
          <b>Khu Vườn Tâm Trí 3D (9 Trạm Thư Giãn Mở)</b>
          <small>Thế giới 3D mượt mà: Đồi cỏ, Vườn đá, Gương soi &amp; Hồ nước, Cây Tự Thân, Bàn Cân CBT, Hải Đăng</small>
        </button>
        <button type="button" className={`layer-tab ${mode === "rooms" ? "active" : ""}`} onClick={() => setMode("rooms")}>
          <b>3 Phòng Hành vi CBT &amp; CBT-I Chuyên sâu</b>
          <small>Stimulus Control Room · Liminal Down-Regulation · Cognitive Observatory</small>
        </button>
      </div>

      {mode === "garden" ? (
        <Card className="garden-embed-card">
          <div className="card-heading">
            <div>
              <div className="eyebrow">OPEN-WORLD 3D RELAXATION SANCTUARY · 9 INTERACTIVE STATIONS</div>
              <h3>Khu Vườn Tâm Trí 3D</h3>
              <p>Kéo chuột xoay góc nhìn, cuộn để thu phóng, dùng WASD/phím mũi tên đi dạo hoặc bấm thanh điều hướng 9 trạm ngay trong khung 3D.</p>
            </div>
            <div className="bmsep-actions">
              <button type="button" className="button button-secondary" onClick={openFullscreenGarden}>
                <Maximize2 size={15} /> Toàn màn hình
              </button>
              <a className="button button-primary" href="/virtual/khu-vuon-tam-tri-3d.html" target="_blank" rel="noreferrer">
                <ExternalLink size={15} /> Mở tab riêng
              </a>
            </div>
          </div>
          <div className="garden-iframe-wrap">
            <iframe
              id="mind-garden-iframe"
              src="/virtual/khu-vuon-tam-tri-3d.html"
              title="Khu Vườn Tâm Trí 3D — Không Gian Thư Giãn Mở"
              allow="fullscreen; autoplay"
            />
          </div>
        </Card>
      ) : (
        <>
          <div className="space-tabs">
            {VIRTUAL_SPACES.map((item) => (
              <button
                type="button"
                key={item.id}
                className={`space-tab ${item.id === space.id ? "active" : ""}`}
                onClick={() => selectSpace(item.id)}
              >
                <b>{item.title}</b>
                <span>{item.localTitle}</span>
              </button>
            ))}
          </div>

          <div className="virtual-layout">
            <Card className="scene-card">
              <div className="card-heading">
                <div>
                  <div className="eyebrow">INTERACTIVE 3D WEBGL SCENE · CLICK OBJECTS TO TRANSFORM</div>
                  <h3>{space.title}</h3>
                  <p>{space.description}</p>
                </div>
                {space.id === "stimulus-room" ? (
                  <span className="risk-badge risk-low"><Award size={14} style={{ marginRight: 5 }} /> {readinessPct}% tối ưu</span>
                ) : (
                  <Compass size={20} />
                )}
              </div>
              <SceneCanvas
                spaceId={space.id}
                onSelect={handleObjectPick}
                resolvedObjects={resolvedObjects}
                liminalEnv={liminalEnv}
                breathingActive={breathingActive}
                reframedCount={data.reflections.length}
              />
              <div className="hotspot-bar">
                {space.objects.map((item) => (
                  <button
                    type="button"
                    key={item.id}
                    className={`hotspot-chip ${item.id === activeObject.id ? "selected" : ""}`}
                    onClick={() => handleObjectPick(item.id)}
                  >
                    {item.label}
                    {space.id === "stimulus-room" && resolvedObjects.includes(item.id) ? " ✓" : ""}
                  </button>
                ))}
              </div>
            </Card>

            <div className="stack-column">
              <Card className="hotspot-detail">
                <div className="eyebrow">INTERACTION NOTE</div>
                <h3>{activeObject.label}</h3>
                <p className="hotspot-summary">{activeObject.detail}</p>
                <div className="lesson-note">
                  <b>Gợi ý thực hành CBT / CBT-I</b>
                  <p>{activeObject.action}</p>
                </div>
              </Card>

              {space.id === "stimulus-room" && (
                <Card>
                  <div className="card-heading">
                    <div>
                      <div className="eyebrow">STIMULUS CONTROL SCENARIO</div>
                      <h3>Thử thách tình huống ({scenarioIdx + 1}/{STIMULUS_SCENARIOS.length})</h3>
                    </div>
                    <button
                      type="button"
                      className="button button-secondary"
                      onClick={() => {
                        setScenarioIdx((i) => (i + 1) % STIMULUS_SCENARIOS.length);
                        setScenarioChoice(null);
                      }}
                    >
                      Đổi tình huống
                    </button>
                  </div>
                  <p className="side-description">{currentScenario.q}</p>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 10 }}>
                    {currentScenario.options.map((opt) => (
                      <button
                        type="button"
                        key={opt.id}
                        className={`sci8-option ${scenarioChoice === opt.id ? "selected" : ""}`}
                        onClick={() => setScenarioChoice(opt.id)}
                      >
                        <span>{opt.label}</span>
                      </button>
                    ))}
                  </div>
                  {scenarioChoice && (
                    <div className="inline-alert info" style={{ marginTop: 10 }}>
                      {currentScenario.options.find((o) => o.id === scenarioChoice)?.fb}
                    </div>
                  )}
                </Card>
              )}

              {space.id === "liminal-chamber" && (
                <Card>
                  <div className="eyebrow">LIMINAL ENVIRONMENTS · PACED BREATHING · CBT 5-4-3-2-1</div>
                  <h3>Không gian Liminal &amp; Hạ kích hoạt giao cảm</h3>
                  <div className="hotspot-bar" style={{ marginTop: 8 }}>
                    {LIMINAL_ENVIRONMENTS.map((env) => (
                      <button
                        type="button"
                        key={env.id}
                        className={`hotspot-chip ${liminalEnv === env.id ? "selected" : ""}`}
                        onClick={() => setLiminalEnv(env.id)}
                      >
                        {env.name}
                      </button>
                    ))}
                  </div>
                  <p className="side-description" style={{ marginTop: 8 }}>
                    {LIMINAL_ENVIRONMENTS.find((e) => e.id === liminalEnv)?.desc}
                  </p>
                  <div className="field" style={{ marginTop: 10 }}>
                    <span>Chọn nhịp thở thoải mái (có thể dừng bất cứ lúc nào):</span>
                    <select value={paceId} onChange={(e) => setPaceId(e.target.value)}>
                      {BREATH_PACES.map((p) => (
                        <option key={p.id} value={p.id}>{p.label}</option>
                      ))}
                    </select>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 10 }}>
                    <button type="button" className="button button-primary" onClick={() => setBreathingActive((b) => !b)}>
                      {breathingActive ? <><Pause size={15} /> Dừng nhịp thở</> : <><Play size={15} /> Bắt đầu thở cùng khối cầu 3D</>}
                    </button>
                    {breathingActive && (
                      <span className="risk-badge risk-low"><Wind size={14} style={{ marginRight: 5 }} /> {breathPhase}</span>
                    )}
                  </div>
                  <div className="lesson-note" style={{ marginTop: 12 }}>
                    <b>Liên kết Somatic Map (PMR có mục tiêu)</b>
                    <p>
                      {data.somaticMarkers.length > 0
                        ? `Vùng căng bạn đã đánh dấu: ${data.somaticMarkers.map((m) => `${m.region} (mức ${m.intensity})`).join(", ")}. Căng nhẹ 5 giây → thả lỏng hoàn toàn 15 giây tại các nhóm cơ này.`
                        : "Mở Somatic Arousal Map tại mục Bảng kiểm để tự động đồng bộ bài tập PMR theo vùng căng cơ."}
                    </p>
                  </div>
                  <div className="lesson-note" style={{ marginTop: 10 }}>
                    <b>Kỹ thuật CBT Sensory Grounding (5–4–3–2–1 · {groundingDone.length}/5)</b>
                    <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 6 }}>
                      {GROUNDING_54321.map((step, idx) => (
                        <label key={step} className="check-line">
                          <input
                            type="checkbox"
                            checked={groundingDone.includes(idx)}
                            onChange={() =>
                              setGroundingDone((c) => (c.includes(idx) ? c.filter((x) => x !== idx) : [...c, idx]))
                            }
                          />
                          <span>{step}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </Card>
              )}

              {space.id === "cognitive-observatory" && (
                <Card>
                  <div className="eyebrow">CBT &amp; CBT-I COGNITIVE RESTRUCTURING · THOUGHT RECORD</div>
                  <h3>Bóc tách &amp; Tái cấu trúc suy nghĩ ({data.reflections.length} tinh thể đã ổn định)</h3>
                  <div className="hotspot-bar" style={{ marginTop: 8 }}>
                    {CBT_THOUGHT_CARDS.map((p, idx) => (
                      <button
                        type="button"
                        key={p.id}
                        className={`hotspot-chip ${selectedPromptId === p.id ? "selected" : ""}`}
                        onClick={() => { setSelectedPromptId(p.id); setReframeSaved(""); }}
                      >
                        {p.category} #{idx + 1}
                      </button>
                    ))}
                  </div>
                  <div className="lesson-note" style={{ marginTop: 10 }}>
                    <b>Suy nghĩ tự động ({activePrompt.distortion}):</b>
                    <p>{activePrompt.thought}</p>
                  </div>
                  <div className="lesson-note" style={{ marginTop: 8 }}>
                    <b>Câu hỏi kiểm chứng bằng chứng:</b>
                    <p>{activePrompt.socratic}</p>
                  </div>
                  <div className="inline-alert info" style={{ marginTop: 8 }}>
                    <Sparkles size={15} /> <b>Góc nhìn cân bằng tham khảo:</b> {activePrompt.neutral}
                  </div>
                  <label className="field" style={{ marginTop: 10 }}>
                    <span>Viết lại suy nghĩ cân bằng của riêng bạn:</span>
                    <textarea
                      rows={2}
                      value={reframeText}
                      onChange={(e) => setReframeText(e.target.value)}
                      placeholder="Viết lại câu trung tính, thực tế hơn…"
                    />
                  </label>
                  <button type="button" className="button button-primary" style={{ marginTop: 8 }} onClick={saveReframing}>
                    <CheckCircle2 size={15} /> Lưu CBT Thought Record
                  </button>
                  {reframeSaved && <div className="inline-alert info" style={{ marginTop: 8 }}>{reframeSaved}</div>}
                </Card>
              )}

              <div className="inline-alert info">
                <Info size={15} /> Các phòng 3D đóng vai trò mô-đun giáo dục và rèn luyện kỹ năng CBT / CBT-I.
              </div>
            </div>
          </div>
        </>
      )}
    </AppShell>
  );
}
