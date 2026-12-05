"use client";

import { useState } from "react";
import { ArrowRight, BookOpen, CheckCircle2, Clock, Sparkles } from "lucide-react";
import { AppShell, Card, PageHeading } from "./AppShell";
import { CBTI_LESSONS } from "@/features/cbti/lessons";
import { useBiWaveData } from "@/core/use-biwave-data";

export function CbtiApp() {
  const { update } = useBiWaveData();
  const [active, setActive] = useState(CBTI_LESSONS[0].id);
  const [reflection, setReflection] = useState("");
  const [saved, setSaved] = useState(false);
  const lesson = CBTI_LESSONS.find((item) => item.id === active)!;
  function saveReflection() {
    if (!reflection.trim()) return;
    update((current) => ({ ...current, reflections: [{ id: crypto.randomUUID(), prompt: lesson.title, response: reflection.trim(), createdAt: new Date().toISOString() }, ...current.reflections] }));
    setSaved(true); setReflection("");
  }
  return <AppShell>
    <PageHeading eyebrow="BEHAVIORAL & COGNITIVE EDUCATION" title="CBT-I Learning" description="Các mô-đun kiến thức và tự phản tư dựa trên những thành phần phổ biến của CBT-I. Đây là nội dung giáo dục, không phải chương trình điều trị." />
    <div className="learning-layout"><Card className="lesson-sidebar"><div className="eyebrow">LEARNING PATH</div><h3>Chương học</h3>{CBTI_LESSONS.map((item, index) => <button key={item.id} className={`lesson-nav-item ${active === item.id ? "active" : ""}`} onClick={() => { setActive(item.id); setSaved(false); }}><span>{String(index + 1).padStart(2, "0")}</span><div><b>{item.title}</b><small>{item.duration}</small></div><ArrowRight size={15}/></button>)}<div className="lesson-sidebar-note"><BookOpen size={16}/><p>Học theo tốc độ của bạn. Có thể dừng và quay lại bất cứ lúc nào.</p></div></Card>
      <div className="lesson-main"><div className="lesson-hero"><div className="eyebrow">MODULE {String(CBTI_LESSONS.findIndex((item) => item.id === active) + 1).padStart(2, "0")} · EDUCATION</div><h2>{lesson.title}</h2><p>{lesson.subtitle}</p><div className="lesson-meta"><span><Clock size={14}/> {lesson.duration}</span><span><Sparkles size={14}/> Mục tiêu học tập: {lesson.objective}</span></div></div>
        <Card className="lesson-content">{lesson.sections.map((section, index) => <section className="lesson-section" key={section.heading}><div className="lesson-section-number">{String(index + 1).padStart(2, "0")}</div><div><h3>{section.heading}</h3><p>{section.body}</p>{section.prompt && <div className="reflection-prompt"><label htmlFor="reflection">{section.prompt}</label><textarea id="reflection" rows={4} placeholder="Viết suy nghĩ của bạn ở đây…" value={reflection} onChange={(e) => setReflection(e.target.value)} maxLength={1000}/><button className="button button-primary" onClick={saveReflection}>Lưu ghi chú riêng tư</button>{saved && <span className="saved-label"><CheckCircle2 size={14}/> Đã lưu trên thiết bị</span>}</div>}</div></section>)}<div className="lesson-safety">{lesson.safetyNote}</div></Card>
      </div>
    </div>
  </AppShell>;
}
