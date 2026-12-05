"use client";

import { useState } from "react";
import { BookOpen, ChevronDown, ChevronUp, Search } from "lucide-react";
import { AppShell, Card, PageHeading } from "./AppShell";
import { LIBRARY_ARTICLES } from "@/data/library";

/** Maps each library topic to its single focused 3D visual slice (no all-in-one clutter). */
function getTopic3DVisual(articleId: string, title: string): { mode: "brain" | "glymph" | "fmri" | "psg"; caption: string } {
  const lower = `${articleId} ${title}`.toLowerCase();
  if (lower.includes("glymph") || lower.includes("rửa") || lower.includes("n3") || lower.includes("sâu")) {
    return { mode: "glymph", caption: "Mô phỏng 3D Hệ Glymphatic (AQP4) & Thanh thải dịch kẽ" };
  }
  if (lower.includes("nhịp") || lower.includes("sinh học") || lower.includes("circadian") || lower.includes("melatonin")) {
    return { mode: "fmri", caption: "Mô phỏng 3D Tưới máu não (CBF) giữa Thức và Ngủ sâu" };
  }
  if (lower.includes("đa ký") || lower.includes("psg") || lower.includes("giai đoạn") || lower.includes("rem")) {
    return { mode: "psg", caption: "Mô phỏng 3D Tín hiệu Sinh lý Giấc ngủ (EEG · EOG · EMG)" };
  }
  return { mode: "brain", caption: "Mô phỏng 3D Giải phẫu Não & Công tắc Thức–Ngủ" };
}

export function LibraryApp() {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(LIBRARY_ARTICLES[0].id);
  const [showFullText, setShowFullText] = useState(false);

  const filtered = LIBRARY_ARTICLES.filter((item) =>
    `${item.title} ${item.summary} ${item.category}`.toLowerCase().includes(query.toLowerCase())
  );
  const article = LIBRARY_ARTICLES.find((item) => item.id === active) ?? filtered[0];
  const visual = article ? getTopic3DVisual(article.id, article.title) : null;

  return (
    <AppShell>
      <PageHeading
        eyebrow="Thư viện Giấc ngủ"
        title="Kiến thức & Minh họa 3D theo từng chủ đề"
        description="Chọn một chủ đề bên trái để xem mô hình 3D tương ứng và mở phần đọc sâu khi cần."
      />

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

        {article && visual ? (
          <Card className="article-card">
            <div className="article-symbol"><BookOpen size={22} /></div>
            <div className="eyebrow">{article.category}</div>
            <h2>{article.title}</h2>
            <p className="article-summary">{article.summary}</p>

            {/* Focused single-topic 3D visual slice */}
            <div style={{ marginBottom: 16 }}>
              <small style={{ display: "block", marginBottom: 6, color: "#68645c", fontWeight: 600 }}>
                {visual.caption} (bấm dấu ? ở góc khung 3D để xem ghi chú)
              </small>
              <div className="neuro-embed-frame" style={{ height: 420, minHeight: 360 }}>
                <iframe
                  key={visual.mode}
                  src={`/virtual/neurosleep-3d-embed.html?mode=${visual.mode}&compact=1`}
                  title={visual.caption}
                  allow="fullscreen"
                />
              </div>
            </div>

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
