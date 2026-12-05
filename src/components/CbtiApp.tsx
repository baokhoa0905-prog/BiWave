"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle2, ChevronDown, ChevronUp, Clock, ExternalLink, HelpCircle, Sparkles, Wind } from "lucide-react";
import { AppShell, Card, PageHeading } from "./AppShell";
import { CognitiveReframingLab } from "./CognitiveReframingLab";
import { CBTI_LESSONS } from "@/features/cbti/lessons";
import { useBiWaveData } from "@/core/use-biwave-data";

const BEDROOM_AUDIT_ITEMS = [
  { id: "phone", label: "Điện thoại trên gối", fix: "Đặt sạc ngoài tầm tay, bật chế độ ban đêm 45 phút trước ngủ." },
  { id: "light", label: "Đèn trần trắng sáng", fix: "Chuyển sang đèn ngủ vàng ấm < 30 lux giúp Melatonin tiết tự nhiên." },
  { id: "clock", label: "Đồng hồ quay mặt về giường", fix: "Xoay mặt đồng hồ đi chỗ khác để tránh tính nhẩm giờ còn lại." },
  { id: "desk", label: "Laptop / công việc trên giường", fix: "Tách hẳn bàn làm việc khỏi giường để não gắn giường = nghỉ ngơi." },
  { id: "temp", label: "Phòng nóng bí > 26°C", fix: "Giữ phòng thoáng mát quanh 20–23°C hỗ trợ hạ thân nhiệt lõi." },
];

export function CbtiApp() {
  const { data, update } = useBiWaveData();
  const [active, setActive] = useState(CBTI_LESSONS[0].id);
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});
  const [wakeHours, setWakeHours] = useState(16);
  const [fixedItems, setFixedItems] = useState<string[]>([]);
  const [breathOn, setBreathOn] = useState(false);

  const lessonIdx = Math.max(0, CBTI_LESSONS.findIndex((item) => item.id === active));
  const lesson = CBTI_LESSONS[lessonIdx];

  function toggleSection(key: string) {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function handleSaveReframe(promptLabel: string, neutralResponse: string, score: number) {
    update((current) => ({
      ...current,
      reflections: [
        {
          id: crypto.randomUUID(),
          prompt: `${promptLabel} (${score}/100)`,
          response: neutralResponse,
          createdAt: new Date().toISOString(),
        },
        ...current.reflections,
      ],
    }));
  }

  const adenosinePct = Math.min(98, Math.round(18 + (wakeHours / 24) * 80));
  const sleepPressureHint =
    wakeHours < 10
      ? "Áp lực ngủ (Adenosine) còn thấp — chưa phù hợp để lên giường."
      : wakeHours < 15
        ? "Áp lực ngủ đang tích lũy đều; tránh ngủ trưa muộn sau 14:00."
        : "Áp lực ngủ đạt ngưỡng chín muồi — kết hợp ánh sáng dịu sẽ dễ vào giấc tự nhiên.";

  return (
    <AppShell>
      <PageHeading
        eyebrow="Học qua Tương tác & Mô phỏng 3D"
        title="CBT & CBT-I Interactive Studio"
        description="Mỗi chương tập trung vào 1 mô hình 3D hoặc bài thực hành trực quan trước; phần lý thuyết được thu gọn sau nút ? để tránh quá tải chữ."
      />

      <div className="learning-layout">
        <Card className="lesson-sidebar">
          <div className="eyebrow">5 Chương tương tác</div>
          <h3>Lộ trình thực hành</h3>
          {CBTI_LESSONS.map((item, index) => (
            <button
              type="button"
              key={item.id}
              className={`lesson-nav-item ${active === item.id ? "active" : ""}`}
              onClick={() => setActive(item.id)}
            >
              <span>{String(index + 1).padStart(2, "0")}</span>
              <div>
                <b>{item.title}</b>
                <small>{item.duration}</small>
              </div>
              <ArrowRight size={15} />
            </button>
          ))}
        </Card>

        <div className="lesson-main">
          <div className="lesson-hero">
            <div className="eyebrow">Chương {String(lessonIdx + 1).padStart(2, "0")} · Thực hành trực quan</div>
            <h2>{lesson.title}</h2>
            <p>{lesson.subtitle}</p>
            <div className="lesson-meta">
              <span><Clock size={14} /> {lesson.duration}</span>
              <span><Sparkles size={14} /> {lesson.objective}</span>
            </div>
          </div>

          {/* INTERACTIVE MODULE FIRST — ZERO WALL OF TEXT */}
          <Card style={{ marginBottom: 16 }}>
            {lessonIdx === 0 && (
              <div>
                <div className="card-heading">
                  <div>
                    <div className="eyebrow">Tương tác 3D · Giải phẫu Não &amp; Công tắc Ngủ</div>
                    <h3>Xoay mô hình Não 3D &amp; thử đổi giai đoạn Wake → N3 → REM</h3>
                    <p>Bấm các nút giai đoạn ngay thanh trên của khung 3D và dấu <b>?</b> ở góc phải khi cần xem giải thích vùng não.</p>
                  </div>
                  <a className="button button-secondary" href="/virtual/neurosleep-3d-embed.html?mode=brain" target="_blank" rel="noreferrer">
                    <ExternalLink size={14} /> Bản 3D đầy đủ
                  </a>
                </div>
                <div className="neuro-embed-frame">
                  <iframe
                    src="/virtual/neurosleep-3d-embed.html?mode=brain&compact=1"
                    title="Giải phẫu Não 3D & Công tắc Ngủ"
                    allow="fullscreen"
                  />
                </div>
                <div className="interactive-mini-box" style={{ marginTop: 14 }}>
                  <label className="field">
                    <span>Thử kéo số giờ bạn đã thức liên tục: <b>{wakeHours} giờ</b> → Áp lực ngủ Adenosine: <b>{adenosinePct}%</b></span>
                    <input type="range" min={2} max={24} step={1} value={wakeHours} onChange={(e) => setWakeHours(Number(e.target.value))} />
                  </label>
                  <p className="side-description" style={{ marginTop: 6 }}>{sleepPressureHint}</p>
                </div>
              </div>
            )}

            {lessonIdx === 1 && (
              <div>
                <div className="card-heading">
                  <div>
                    <div className="eyebrow">Mini-game 1 chạm · Kiểm soát Kích thích</div>
                    <h3>Dọn 5 tác nhân gây tỉnh táo trong phòng ngủ ({fixedItems.length}/5)</h3>
                    <p>Chạm vào từng vật gây nhiễu để xử lý theo nguyên tắc Stimulus Control.</p>
                  </div>
                  <span className="risk-badge risk-low">{Math.round((fixedItems.length / 5) * 100)}% sẵn sàng</span>
                </div>
                <div className="sound-choice-grid" style={{ marginTop: 10 }}>
                  {BEDROOM_AUDIT_ITEMS.map((it) => {
                    const done = fixedItems.includes(it.id);
                    return (
                      <button
                        type="button"
                        key={it.id}
                        className={`sci8-option ${done ? "selected" : ""}`}
                        onClick={() =>
                          setFixedItems((curr) => (curr.includes(it.id) ? curr.filter((x) => x !== it.id) : [...curr, it.id]))
                        }
                      >
                        <span>{done ? "✓ " : ""}{it.label}</span>
                        <small>{done ? it.fix : "Chạm để tối ưu"}</small>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {lessonIdx === 2 && (
              <div>
                <div className="card-heading">
                  <div>
                    <div className="eyebrow">Phòng thực hành CBT · Có chấm điểm độ trung tính</div>
                    <h3>Trắc nghiệm suy nghĩ → Phản biện Socratic → Tự viết câu trung tính</h3>
                  </div>
                </div>
                <CognitiveReframingLab
                  onSaveReframe={handleSaveReframe}
                  completedCount={data.reflections.length}
                />
              </div>
            )}

            {lessonIdx === 3 && (
              <div>
                <div className="card-heading">
                  <div>
                    <div className="eyebrow">Tương tác 3D · Hệ Glymphatic (AQP4) &amp; Dọn β-Amyloid</div>
                    <h3>Quan sát não &ldquo;tự rửa sạch&rdquo; trong giấc ngủ sâu N3</h3>
                    <p>Chuyển giữa <b>Wake</b> và <b>N3</b> trên thanh trên để thấy tế bào hình sao co nhỏ, mở rộng khoảng gian bào +60% cuốn trôi β-Amyloid.</p>
                  </div>
                  <a className="button button-secondary" href="/virtual/neurosleep-3d-embed.html?mode=glymph" target="_blank" rel="noreferrer">
                    <ExternalLink size={14} /> Bản 3D đầy đủ
                  </a>
                </div>
                <div className="neuro-embed-frame">
                  <iframe
                    src="/virtual/neurosleep-3d-embed.html?mode=glymph&compact=1&stage=N3"
                    title="Hệ thống Glymphatic 3D (AQP4)"
                    allow="fullscreen"
                  />
                </div>
              </div>
            )}

            {lessonIdx === 4 && (
              <div>
                <div className="card-heading">
                  <div>
                    <div className="eyebrow">Tương tác 3D · Đa ký Giấc ngủ PSG &amp; Thở hạ nhịp</div>
                    <h3>Quan sát tín hiệu sinh lý cơ thể khi ngủ (EEG · EOG · EMG · EDA)</h3>
                    <p>Bấm trực tiếp vào các cảm biến trên mô hình 3D hoặc bấm nút <b>?</b> ở góc phải để xem vai trò từng kênh.</p>
                  </div>
                  <a className="button button-secondary" href="/virtual/neurosleep-3d-embed.html?mode=psg" target="_blank" rel="noreferrer">
                    <ExternalLink size={14} /> Bản 3D đầy đủ
                  </a>
                </div>
                <div className="neuro-embed-frame">
                  <iframe
                    src="/virtual/neurosleep-3d-embed.html?mode=psg&compact=1&stage=N2"
                    title="Đa ký Giấc ngủ 3D PSG"
                    allow="fullscreen"
                  />
                </div>
                <div className="interactive-mini-box" style={{ marginTop: 14, display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
                  <div>
                    <b>Thực hành nhanh: Thở ra kéo dài 4–6 giây</b>
                    <p className="side-description" style={{ margin: "2px 0 0" }}>Hít vào 4 giây → Thở ra êm 6 giây giúp tăng trương lực phó giao cảm.</p>
                  </div>
                  <button type="button" className="button button-primary" onClick={() => setBreathOn((v) => !v)}>
                    <Wind size={15} /> {breathOn ? "Đang dẫn nhịp thở (Dừng)" : "Bật vòng thở thư giãn"}
                  </button>
                </div>
                {breathOn && (
                  <div className="breath-orb" style={{ marginTop: 14 }}>
                    Hít 4s · Thở 6s
                  </div>
                )}
              </div>
            )}
          </Card>

          {/* OPTIONAL COLLAPSIBLE KNOWLEDGE CARDS — ZERO INFORMATION DUMP */}
          <Card className="lesson-content">
            <div className="card-heading" style={{ marginBottom: 12 }}>
              <div>
                <div className="eyebrow">Tài liệu tham khảo tùy chọn</div>
                <h3>Điểm cốt lõi cần nhớ (bấm để mở chi tiết)</h3>
              </div>
              <HelpCircle size={18} />
            </div>

            <div className="collapsible-list">
              {lesson.sections.map((section, index) => {
                const key = `${lesson.id}-${index}`;
                const isOpen = !!openSections[key];
                return (
                  <div key={section.heading} className="collapsible-item">
                    <button
                      type="button"
                      className="collapsible-trigger"
                      onClick={() => toggleSection(key)}
                    >
                      <span className="lesson-section-number">{String(index + 1).padStart(2, "0")}</span>
                      <b>{section.heading}</b>
                      {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                    {isOpen && (
                      <div className="collapsible-body">
                        <p>{section.body}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="lesson-safety" style={{ marginTop: 14 }}>
              <CheckCircle2 size={14} style={{ display: "inline", marginRight: 6 }} />
              {lesson.safetyNote}
            </div>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
