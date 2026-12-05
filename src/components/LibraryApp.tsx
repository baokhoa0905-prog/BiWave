"use client";

import { useState } from "react";
import { BookOpen, ExternalLink, Search } from "lucide-react";
import { AppShell, Card, PageHeading } from "./AppShell";
import { LIBRARY_ARTICLES } from "@/data/library";

export function LibraryApp() {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(LIBRARY_ARTICLES[0].id);
  const filtered = LIBRARY_ARTICLES.filter((item) => `${item.title} ${item.summary} ${item.category}`.toLowerCase().includes(query.toLowerCase()));
  const article = LIBRARY_ARTICLES.find((item) => item.id === active) ?? filtered[0];
  return <AppShell><PageHeading eyebrow="SLEEP SCIENCE LIBRARY" title="Thư viện kiến thức" description="Các nội dung giáo dục ngắn, có ghi nguồn tham khảo và nêu rõ giới hạn diễn giải."/><div className="library-layout"><Card className="library-list"><div className="search-box"><Search size={16}/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Tìm chủ đề…"/></div>{filtered.map((item) => <button className={`library-item ${article?.id === item.id ? "active" : ""}`} key={item.id} onClick={() => setActive(item.id)}><small>{item.category}</small><b>{item.title}</b><span>{item.summary}</span></button>)}{!filtered.length && <div className="chart-empty">Không tìm thấy nội dung.</div>}</Card>{article ? <Card className="article-card"><div className="article-symbol"><BookOpen size={22}/></div><div className="eyebrow">{article.category}</div><h2>{article.title}</h2><p className="article-summary">{article.summary}</p><div className="article-body">{article.body}</div><div className="article-source"><b>Nguồn tham khảo</b><p>{article.source}</p></div><div className="inline-alert info">Nội dung được cung cấp cho mục đích giáo dục, không thay thế tư vấn của chuyên gia y tế.</div></Card> : <Card><div className="chart-empty">Chọn một chủ đề để đọc.</div></Card>}</div></AppShell>;
}
