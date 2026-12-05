"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { Award, Compass, ExternalLink, HelpCircle, Maximize2, Pause, Play, Wind } from "lucide-react";
import { AppShell, Card, PageHeading } from "./AppShell";
import { CognitiveReframingLab } from "./CognitiveReframingLab";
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
  const [showObjectHelp, setShowObjectHelp] = useState(false);

  const [resolvedObjects, setResolvedObjects] = useState<string[]>([]);
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [scenarioChoice, setScenarioChoice] = useState<string | null>(null);
  const [liminalEnv, setLiminalEnv] = useState<"morning-corridor" | "rain-courtyard" | "stillwater-room">("morning-corridor");
  const [paceId, setPaceId] = useState(BREATH_PACES[1].id);
  const [breathingActive, setBreathingActive] = useState(false);
  const [breathPhase, setBreathPhase] = useState<"Hít vào chậm" | "Thở ra nhẹ">("Hít vào chậm");
  const [groundingDone, setGroundingDone] = useState<number[]>([]);

  const pace = BREATH_PACES.find((p) => p.id === paceId) ?? BREATH_PACES[1];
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
    setShowObjectHelp(false);
  }

  function handleObjectPick(id: string) {
    setObjectId(id);
    if (space.id === "stimulus-room") {
      setResolvedObjects((curr) => (curr.includes(id) ? curr.filter((x) => x !== id) : [...curr, id]));
    }
  }

  function handleSaveReframe(promptLabel: string, neutralResponse: string, score: number) {
    update((curr) => ({
      ...curr,
      reflections: [
        {
          id: crypto.randomUUID(),
          prompt: `${promptLabel} (Độ trung tính: ${score}/100)`,
          response: neutralResponse,
          createdAt: new Date().toISOString(),
        },
        ...curr.reflections,
      ],
    }));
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
        eyebrow="Không gian 3D & Thực hành CBT-I"
        title="Khu Vườn Tâm Trí & Phòng Tương tác 3D"
        description="Ưu tiên trải nghiệm 3D trực quan, bảng thông tin chỉ mở khi bấm dấu ? để không che tầm nhìn."
      />

      <div className="layer-toggle-bar">
        <button type="button" className={`layer-tab ${mode === "garden" ? "active" : ""}`} onClick={() => setMode("garden")}>
          <b>Khu Vườn Tâm Trí 3D (9 Trạm Thư Giãn)</b>
          <small>Không gian 3D mở · Bấm nút ? ở góc dưới phải để mở bảng trạm khi cần</small>
        </button>
        <button type="button" className={`layer-tab ${mode === "rooms" ? "active" : ""}`} onClick={() => setMode("rooms")}>
          <b>3 Phòng Hành vi &amp; Nhận thức CBT-I</b>
          <small>Kiểm soát kích thích · Thở nhịp Liminal · Đài phản biện suy nghĩ có chấm điểm</small>
        </button>
      </div>

      {mode === "garden" ? (
        <Card className="garden-embed-card">
          <div className="card-heading">
            <div>
              <h3>Khu Vườn Tâm Trí 3D</h3>
              <p>Kéo chuột xoay 360°, cuộn để thu phóng, bấm nút <b>? Mở trạm</b> ở góc phải dưới khi cần tương tác chi tiết.</p>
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
                  <h3>{space.title}</h3>
                  <p>{space.localTitle}</p>
                </div>
                <div className="bmsep-actions">
                  {space.id === "stimulus-room" ? (
                    <span className="risk-badge risk-low"><Award size={14} style={{ marginRight: 5 }} /> {readinessPct}% tối ưu</span>
                  ) : (
                    <Compass size={19} />
                  )}
                  <button
                    type="button"
                    className={`q-help-btn ${showObjectHelp ? "active" : ""}`}
                    title="Xem ghi chú vật thể đang chọn"
                    onClick={() => setShowObjectHelp((v) => !v)}
                  >
                    <HelpCircle size={16} />
                  </button>
                </div>
              </div>

              {showObjectHelp && (
                <div className="inline-alert info" style={{ marginBottom: 10 }}>
                  <div>
                    <b>{activeObject.label}:</b> {activeObject.detail} — <i>Gợi ý: {activeObject.action}</i>
                  </div>
                </div>
              )}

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
              {space.id === "stimulus-room" && (
                <Card>
                  <div className="card-heading">
                    <div>
                      <div className="eyebrow">Thử thách tình huống ({scenarioIdx + 1}/{STIMULUS_SCENARIOS.length})</div>
                      <h3>Kiểm soát Kích thích (Stimulus Control)</h3>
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
                  <div className="eyebrow">Thở nhịp sinh học · 5-4-3-2-1</div>
                  <h3>Hạ kích hoạt giao cảm</h3>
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
                  <div className="field" style={{ marginTop: 10 }}>
                    <span>Nhịp thở thoải mái:</span>
                    <select value={paceId} onChange={(e) => setPaceId(e.target.value)}>
                      {BREATH_PACES.map((p) => (
                        <option key={p.id} value={p.id}>{p.label}</option>
                      ))}
                    </select>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 10 }}>
                    <button type="button" className="button button-primary" onClick={() => setBreathingActive((b) => !b)}>
                      {breathingActive ? <><Pause size={15} /> Dừng nhịp thở</> : <><Play size={15} /> Thở cùng khối cầu 3D</>}
                    </button>
                    {breathingActive && (
                      <span className="risk-badge risk-low"><Wind size={14} style={{ marginRight: 5 }} /> {breathPhase}</span>
                    )}
                  </div>
                  <div className="lesson-note" style={{ marginTop: 12 }}>
                    <b>Grounding 5–4–3–2–1 ({groundingDone.length}/5)</b>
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
                  <div className="eyebrow">Phòng Thực hành CBT · Phản biện &amp; Chấm độ trung tính</div>
                  <h3>Tái cấu trúc suy nghĩ tương tác</h3>
                  <CognitiveReframingLab
                    onSaveReframe={handleSaveReframe}
                    completedCount={data.reflections.length}
                  />
                </Card>
              )}
            </div>
          </div>
        </>
      )}
    </AppShell>
  );
}
