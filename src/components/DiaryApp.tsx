"use client";

import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { CalendarDays, Download, Plus, Trash2, Clock3, Info } from "lucide-react";
import { AppShell, Card, PageHeading } from "./AppShell";
import { useBiWaveData } from "@/core/use-biwave-data";
import { calculateSleepMetrics, formatDuration } from "@/core/sleep-calculations";
import { upsertDiaryEntry } from "@/core/storage";
import type { SleepDiaryEntry } from "@/types";

const today = () => { const d = new Date(); const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000); return local.toISOString().slice(0, 10); };
const initial = { date: today(), bedTime: "22:50", attemptTime: "23:00", sleepOnsetTime: "23:30", awakeningsMinutes: "20", finalAwakeningTime: "06:30", outOfBedTime: "06:45", napMinutes: "0", dayType: "workday" as "workday" | "freeDay", caffeineAfterNoon: false, note: "" };

export function DiaryApp() {
  const { data, update, ready } = useBiWaveData();
  const [form, setForm] = useState(initial);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const entries = useMemo(() => [...data.diaryEntries].sort((a, b) => b.date.localeCompare(a.date)), [data.diaryEntries]);

  function saveEntry(event: FormEvent) {
    event.preventDefault(); setError(""); setSuccess("");
    const entry: SleepDiaryEntry = {
      id: editingId ?? crypto.randomUUID(), date: form.date,
      bedTime: form.bedTime, attemptTime: form.attemptTime, sleepOnsetTime: form.sleepOnsetTime,
      awakeningsMinutes: Number(form.awakeningsMinutes), finalAwakeningTime: form.finalAwakeningTime,
      outOfBedTime: form.outOfBedTime, napMinutes: Number(form.napMinutes), dayType: form.dayType,
      caffeineAfterNoon: form.caffeineAfterNoon, note: form.note.trim(),
      createdAt: editingId ? (data.diaryEntries.find((item) => item.id === editingId)?.createdAt ?? new Date().toISOString()) : new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    try {
      if (!Number.isFinite(entry.napMinutes) || entry.napMinutes < 0 || !Number.isFinite(entry.awakeningsMinutes) || entry.awakeningsMinutes < 0) throw new Error("Thời lượng phải là số phút không âm.");
      calculateSleepMetrics(entry);
      update((current) => upsertDiaryEntry(current, entry));
      setSuccess(editingId ? "Đã cập nhật bản ghi." : "Đã lưu nhật ký.");
      setEditingId(null); setForm(initial);
    } catch (err) { setError(err instanceof Error ? err.message : "Không thể lưu bản ghi."); }
  }

  function edit(entry: SleepDiaryEntry) {
    setEditingId(entry.id);
    setForm({ date: entry.date, bedTime: entry.bedTime, attemptTime: entry.attemptTime, sleepOnsetTime: entry.sleepOnsetTime, awakeningsMinutes: String(entry.awakeningsMinutes), finalAwakeningTime: entry.finalAwakeningTime, outOfBedTime: entry.outOfBedTime, napMinutes: String(entry.napMinutes), dayType: entry.dayType, caffeineAfterNoon: entry.caffeineAfterNoon, note: entry.note ?? "" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function remove(id: string) {
    if (!window.confirm("Xóa bản ghi nhật ký này? Thao tác không thể hoàn tác nếu bạn chưa xuất dữ liệu.")) return;
    update((current) => ({ ...current, diaryEntries: current.diaryEntries.filter((item) => item.id !== id) }));
  }

  return <AppShell>
    <PageHeading eyebrow="CORE DATA MODULE" title="Nhật ký giấc ngủ" description="Ghi nhận các mốc thời gian và bối cảnh do bạn tự báo cáo. BiWave tự tính các chỉ số mô tả từ dữ liệu này." action={<span className="privacy-pill"><span className="status-dot"/> Lưu trên thiết bị</span>} />
    <div className="two-column-layout diary-layout">
      <Card className="form-card"><div className="card-heading"><div><div className="eyebrow">NIGHTLY RECORD</div><h3>{editingId ? "Chỉnh sửa bản ghi" : "Ghi nhận một đêm"}</h3><p>Các giờ được phép đi qua nửa đêm.</p></div><span className="round-icon"><CalendarDays size={19}/></span></div>
        <form onSubmit={saveEntry} className="form-stack">
          <label className="field"><span>Ngày bắt đầu ghi nhận</span><input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required/></label>
          <div className="form-grid two"><label className="field"><span>Thời điểm lên giường</span><input type="time" value={form.bedTime} onChange={(e) => setForm({ ...form, bedTime: e.target.value })} required/></label><label className="field"><span>Bắt đầu cố gắng ngủ</span><input type="time" value={form.attemptTime} onChange={(e) => setForm({ ...form, attemptTime: e.target.value })} required/></label><label className="field"><span>Ước tính bắt đầu ngủ</span><input type="time" value={form.sleepOnsetTime} onChange={(e) => setForm({ ...form, sleepOnsetTime: e.target.value })} required/></label><label className="field"><span>Thức giữa đêm, tổng phút</span><input type="number" min="0" max="1440" value={form.awakeningsMinutes} onChange={(e) => setForm({ ...form, awakeningsMinutes: e.target.value })} required/></label><label className="field"><span>Thức giấc cuối cùng</span><input type="time" value={form.finalAwakeningTime} onChange={(e) => setForm({ ...form, finalAwakeningTime: e.target.value })} required/></label><label className="field"><span>Rời giường</span><input type="time" value={form.outOfBedTime} onChange={(e) => setForm({ ...form, outOfBedTime: e.target.value })} required/></label><label className="field"><span>Ngủ trưa, tổng phút</span><input type="number" min="0" max="1440" value={form.napMinutes} onChange={(e) => setForm({ ...form, napMinutes: e.target.value })}/></label></div>
          <div className="field"><span>Loại ngày</span><div className="segmented"><button type="button" className={form.dayType === "workday" ? "selected" : ""} onClick={() => setForm({ ...form, dayType: "workday" })}>Ngày có lịch cố định</button><button type="button" className={form.dayType === "freeDay" ? "selected" : ""} onClick={() => setForm({ ...form, dayType: "freeDay" })}>Ngày tự do</button></div></div>
          <label className="check-line"><input type="checkbox" checked={form.caffeineAfterNoon} onChange={(e) => setForm({ ...form, caffeineAfterNoon: e.target.checked })}/><span>Có sử dụng caffeine sau buổi trưa</span></label>
          <label className="field"><span>Ghi chú tùy chọn</span><textarea rows={3} maxLength={500} placeholder="Ví dụ: môi trường, lịch học, yếu tố bạn muốn ghi nhận…" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })}/></label>
          {error && <div className="inline-alert error">{error}</div>}{success && <div className="inline-alert success">{success}</div>}
          <div className="form-actions"><button className="button button-primary" type="submit"><Plus size={16}/>{editingId ? "Lưu thay đổi" : "Lưu nhật ký"}</button>{editingId && <button className="button button-ghost" type="button" onClick={() => { setEditingId(null); setForm(initial); }}>Hủy chỉnh sửa</button>}</div>
        </form>
      </Card>
      <div className="stack-column"><Card><div className="eyebrow">ABOUT THE METRICS</div><h3>Cách BiWave tính toán</h3><div className="formula-list"><div><b>TIB</b><span>Từ lúc lên giường đến lúc rời giường.</span></div><div><b>SOL</b><span>Từ lúc cố gắng ngủ đến thời điểm ước tính bắt đầu ngủ.</span></div><div><b>Pre-sleep</b><span>Thời gian từ lúc lên giường đến khi bắt đầu cố gắng ngủ.</span></div><div><b>WASO</b><span>Tổng số phút thức giữa các lần ngủ do bạn tự ghi nhận.</span></div><div><b>TST</b><span>TIB trừ thời gian thức trước khi cố gắng ngủ, SOL, WASO và thời gian thức cuối.</span></div><div><b>SE</b><span>TST chia TIB, nhân 100.</span></div></div><div className="inline-alert info"><Info size={16}/> Đây là ước tính từ nhật ký, không phải đo lường PSG.</div></Card>
      <Card className="records-card"><div className="card-heading"><div><div className="eyebrow">YOUR RECORDS</div><h3>{entries.length} bản ghi</h3></div><Link href="/settings" className="subtle-link">Xuất dữ liệu</Link></div>
        {!ready ? <div className="chart-empty">Đang tải dữ liệu…</div> : entries.length === 0 ? <div className="empty-state"><div className="empty-icon"><MoonIcon/></div><b>Chưa có nhật ký</b><p>Thêm bản ghi đầu tiên để xem các chỉ số mô tả.</p></div> : <div className="record-list">{entries.map((entry) => { const metric = calculateSleepMetrics(entry); return <div className="record-row" key={entry.id}><div className="record-date"><b>{new Date(`${entry.date}T12:00:00`).toLocaleDateString("vi-VN", { day: "2-digit", month: "short" })}</b><small>{entry.dayType === "workday" ? "Ngày lịch cố định" : "Ngày tự do"}</small></div><div className="record-main"><b>{formatDuration(metric.tstMinutes)}</b><small>SE {metric.sleepEfficiency?.toFixed(0)}% · SOL {metric.solMinutes} phút</small></div><div className="record-actions"><button className="icon-button" onClick={() => edit(entry)} aria-label="Sửa"><Clock3 size={16}/></button><button className="icon-button danger" onClick={() => remove(entry.id)} aria-label="Xóa"><Trash2 size={16}/></button></div></div>; })}</div>}
      </Card></div>
    </div>
  </AppShell>;
}
function MoonIcon() { return <Clock3 size={25}/>; }
