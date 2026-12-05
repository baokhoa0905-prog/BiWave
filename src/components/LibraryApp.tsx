"use client";

import { useState } from "react";
import { BookOpen, ChevronDown, ChevronUp, ExternalLink, Search, Sparkles } from "lucide-react";
import { AppShell, Card, PageHeading } from "./AppShell";
import { LIBRARY_ARTICLES } from "@/data/library";

const LAB_MODES = [
  { id: "glymph", label: "3D Hệ Glymphatic (AQP4)" },
  { id: "brain", label: "3D Giải phẫu Não & Công tắc Ngủ" },
  { id: "fmri", label: "3D fMRI / PET Tưới máu não" },
  { id: "psg", label: "3D Đa ký Giấc ngủ (PSG)" },
] as const;

export function LibraryApp() {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(LIBRARY_ARTICLES[0].id);
  const [show3DLab, setShow3DLab] = useState(true);
  const [labMode, setLabMode] = useState<"glymph" | "brain" | "fmri" | "psg">("glymph");
  const [showFullText, setShowFullText] = useState(false);

  const filtered = LIBRARY_ARTICLES.filter((item) =>
    `${item.title} ${item.summary} ${item.category}`.toLowerCase().includes(query.toLowerCase())
  );
  const article = LIBRARY_ARTICLES.find((item) => item.id === active) ?? filtered[0];

  return (
    <AppShell>
      <PageHeading
        eyebrow="Thư viện Khoa học Giấc ngủ · Minh họa 3D"
        title="Thư viện Kiến thức & Phòng Lab 3D"
        description="Khám phá trực tiếp mô hình 3D Hệ Glymphatic, Giải phẫu Não, fMRI tưới máu não và Đa ký PSG kèm tóm tắt ngắn gọn."
      />

      {/* INTERACTIVE 3D NEURO-SLEEP LAB EXPLORER (OPTIONAL COLLAPSIBLE) */}
      <Card style={{ marginBottom: 18 }}>
        <div className="card-heading">
          <div>
            <div className="eyebrow">Phòng Lab 3D Tách Lớp · Nhấp dấu ? trong khung 3D để xem ghi chú</div>
            <h3>Minh họa Khoa học Thần kinh Giấc ngủ 3D</h3>
          </div>
          <div className="bmsep-actions">
            <button type="button" className="button button-secondary" onClick={() => setShow3DLab((v) => !v)}>
              {show3DLab ? <><ChevronUp size={15} /> Thu gọn 3D</> : <><Sparkles size={15} /> Mở Lab 3D</>}
            </button>
            <a className="button button-primary" href={`/virtual/neurosleep-3d-embed.html?mode=${labMode}`} target="_blank" rel="noreferrer">
              <ExternalLink size={14} /> Mở toàn trang
            </a>
          </div>
        </div>

        {show3DLab && (
          <>
            <div className="hotspot-bar" style={{ marginBottom: 10 }}>
              {LAB_MODES.map((m) => (
                <button
                  type="button"
                  key={m.id}
                  className={`hotspot-chip ${labMode === m.id ? "selected" : ""}`}
                  onClick={() => setLabMode(m.id)}
                >
                  {m.label}
                </button>
              ))}
            </div>
            <div className="neuro-embed-frame">
              <iframe
                src={`/virtual/neurosleep-3d-embed.html?mode=${labMode}&compact=1`}
                title="BiWave 3D NeuroSleep Lab"
                allow="fullscreen"
              />
            </div>
          </>
        )}
      </Card>

      <div className="library-layout">
        <Card className="library-list">
          <div className="search-box">
            <Search size={16} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Tìm chủ đề…" />
          </div>
          {filtered.map((item) => (
            <button
              type="button"
              className={`library-item ${article?.id === item.id ? "active" : ""}`}
              key={item.id}
              onClick={() => {
                setActive(item.id);
                setShowFullText(false);
              }}
            >
              <small>{item.category}</small>
              <b>{item.title}</b>
              <span>{item.summary}</span>
            </button>
          ))}
          {!filtered.length && <div className="chart-empty">Không tìm thấy nội dung.</div>}
        </Card>

        {article ? (
          <Card className="article-card">
            <div className="article-symbol"><BookOpen size={22} /></div>
            <div className="eyebrow">{article.category}</div>
            <h2>{article.title}</h2>
            <p className="article-summary">{article.summary}</p>

            <button
              type="button"
              className="button button-secondary"
              style={{ marginBottom: 14 }}
              onClick={() => setShowFullText((v) => !v)}
            >
              {showFullText ? <><ChevronUp size={15} /> Thu gọn bài đọc</> : <><ChevronDown size={15} /> Đọc phân tích chi tiết</>}
            </button>

            {showFullText && <div className="article-body">{article.body}</div>}

            <div className="article-source">
              <b>Nguồn tham khảo</b>
              <p>{article.source}</p>
            </div>
          </Card>
        ) : (
          <Card><div className="chart-empty">Chọn một chủ đề để đọc.</div></Card>
        )}
      </div>
    </AppShell>
  );
}
