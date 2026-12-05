"use client";

import Link from "next/link";
import { Activity, ArrowRight, BookOpen, CalendarDays, Clock3, Compass, Moon, Plus, Sparkles, Wind } from "lucide-react";
import { AppShell, Card, PageHeading } from "./AppShell";
import { MetricCard } from "./MetricCard";
import { SleepBarChart } from "./SleepBarChart";
import { useBiWaveData } from "@/core/use-biwave-data";
import { formatDuration, summarizeDiary } from "@/core/sleep-calculations";
import { PSQI_ID } from "@/features/assessments/psqi/items";
import { ISI_ID } from "@/features/assessments/clinical-scales/isi";
import { ESS_ID } from "@/features/assessments/clinical-scales/ess";
import { STOP_BANG_ID } from "@/features/assessments/clinical-scales/stop-bang";
import { PHQ4_ID } from "@/features/assessments/clinical-scales/phq4";
import { RMEQ_ID } from "@/features/assessments/clinical-scales/rmeq";

export function Dashboard() {
  const { data, ready } = useBiWaveData();
  const summary = summarizeDiary(data.diaryEntries);
  const avg = summary.averageTst === null ? "—" : formatDuration(summary.averageTst);
  const efficiency = summary.overallSleepEfficiency === null ? "—" : `${summary.overallSleepEfficiency.toFixed(0)}%`;

  const latest = (id: string) => data.assessmentRecords.find((r) => r.instrumentId === id);
  const quickScales = [
    { name: "PSQI", rec: latest(PSQI_ID), max: "/21", note: "Ngưỡng tốt ≤ 5" },
    { name: "ISI", rec: latest(ISI_ID), max: "/28", note: "Mất ngủ ≥ 15" },
    { name: "ESS", rec: latest(ESS_ID), max: "/24", note: "Buồn ngủ > 10" },
    { name: "STOP-Bang", rec: latest(STOP_BANG_ID), max: "/8", note: "2-step OSA" },
    { name: "PHQ-4", rec: latest(PHQ4_ID), max: "/12", note: "GAD-2 & PHQ-2" },
    { name: "rMEQ", rec: latest(RMEQ_ID), max: "/25", note: "Chronotype" },
  ];

  return (
    <AppShell>
      <PageHeading
        eyebrow="YOUR SLEEP WORKSPACE · V2.0.0"
        title="Tổng quan giấc ngủ"
        description="Không gian tích hợp nhật ký giấc ngủ, 9 bảng kiểm chuẩn y khoa (PSQI, ISI, ESS, STOP-Bang, PHQ-4, rMEQ, KSS, SCI-8, BMSEP-12) và trải nghiệm CBT-I 3D."
        action={<Link className="button button-primary" href="/diary"><Plus size={17} /> Ghi nhật ký</Link>}
      />

      <div className="welcome-banner">
        <div className="welcome-glow" />
        <div className="welcome-copy">
          <div className="banner-kicker"><Sparkles size={14} /> SLEEP MEDICINE TOOLKIT · SLEEP SCIENCE TOOLKIT</div>
          <h2>Quan sát giấc ngủ.<br /><em>Chuẩn hóa khoa học.</em></h2>
          <p>BiWave kết hợp nhật ký qua nửa đêm, bộ 9 thang đo y học giấc ngủ đã mở khóa đầy đủ thuật toán chấm điểm và không gian CBT-I tương tác 3D.</p>
          <Link href="/assessments" className="banner-link">Mở bộ bảng kiểm PSQI &amp; Lâm sàng <ArrowRight size={15} /></Link>
        </div>
        <div className="welcome-art">
          <div className="orb orb-one" /><div className="orb orb-two" /><div className="orb orb-three" />
          <div className="orbit orbit-a" /><div className="orbit orbit-b" />
          <div className="art-moon"><Moon size={46} /></div>
          <span className="art-star star-a">✦</span><span className="art-star star-b">✧</span><span className="art-star star-c">·</span>
        </div>
      </div>

      <div className="metric-grid">
        <MetricCard label="Đêm đã ghi nhận" value={ready ? String(summary.nights) : "—"} unit="đêm" hint="Tổng số bản ghi hợp lệ" icon={<CalendarDays size={19} />} tone="blue" />
        <MetricCard label="Thời lượng ngủ TB" value={ready ? avg : "—"} hint="Ước tính từ nhật ký" icon={<Moon size={19} />} tone="violet" />
        <MetricCard label="Hiệu suất ngủ tổng hợp" value={ready ? efficiency : "—"} hint="TST cộng dồn / TIB cộng dồn" icon={<Activity size={19} />} tone="mint" />
        <MetricCard label="Bản ghi đánh giá" value={ready ? String(data.assessmentRecords.length) : "—"} unit="lần" hint="Từ 9 thang đo đã mở khóa" icon={<Clock3 size={19} />} tone="amber" />
      </div>

      <Card className="dashboard-scales-card">
        <div className="card-heading">
          <div>
            <div className="eyebrow">CLINICAL ASSESSMENT SNAPSHOT</div>
            <h3>Chỉ số bảng kiểm gần nhất</h3>
          </div>
          <Link href="/assessments" className="subtle-link">Thực hiện bảng kiểm <ArrowRight size={14} /></Link>
        </div>
        <div className="dashboard-scales-grid">
          {quickScales.map((s) => (
            <Link href="/assessments" className="dash-scale-chip" key={s.name}>
              <span className="dash-scale-name">{s.name}</span>
              <strong>{ready && s.rec?.score !== undefined ? `${s.rec.score}${s.max}` : "—"}</strong>
              <small>{ready && s.rec?.clinicalBand ? s.rec.clinicalBand : s.note}</small>
            </Link>
          ))}
        </div>
      </Card>

      <div className="dashboard-grid">
        <Card className="chart-card">
          <div className="card-heading">
            <div><div className="eyebrow">RECENT PATTERNS</div><h3>Nhật ký gần đây</h3><p>Thời lượng ngủ và khoảng thời gian nằm giường</p></div>
            <Link href="/diary" className="subtle-link">Mở nhật ký <ArrowRight size={14} /></Link>
          </div>
          <SleepBarChart entries={data.diaryEntries} />
        </Card>
        <Card className="quick-card">
          <div className="eyebrow">QUICK ACCESS</div>
          <h3>Bắt đầu từ đâu?</h3>
          <div className="quick-list">
            <Link href="/assessments"><span className="quick-icon violet"><Activity size={18} /></span><span><b>Đánh giá PSQI · ISI · ESS</b><small>9 thang đo chuẩn y khoa có giải thích</small></span><ArrowRight size={16} /></Link>
            <Link href="/diary"><span className="quick-icon blue"><CalendarDays size={18} /></span><span><b>Ghi nhật ký đêm qua</b><small>Tính TST, SOL, WASO, SE% qua nửa đêm</small></span><ArrowRight size={16} /></Link>
            <Link href="/cbti"><span className="quick-icon mint"><BookOpen size={18} /></span><span><b>Học về CBT-I</b><small>Kiến thức và bài tập giáo dục</small></span><ArrowRight size={16} /></Link>
            <Link href="/virtual"><span className="quick-icon amber"><Compass size={18} /></span><span><b>Khu Vườn Tâm Trí 3D</b><small>9 trạm thư giãn mở &amp; 3 phòng CBT-I</small></span><ArrowRight size={16} /></Link><Link href="/sound"><span className="quick-icon blue"><Activity size={18} /></span><span><b>Customize Your Sound</b><small>Âm thanh 3D, Binaural Beat &amp; tải WAV</small></span><ArrowRight size={16} /></Link>
          </div>
        </Card>
      </div>

      <Card className="notice-card">
        <div className="notice-icon"><Wind size={18} /></div>
        <div>
          <b>BiWave là công cụ giáo dục, tự theo dõi và hỗ trợ nghiên cứu khoa học, không thay thế chẩn đoán bác sĩ.</b>
          <p>Toàn bộ dữ liệu lưu cục bộ trên trình duyệt của bạn. Khi có các chỉ số vượt ngưỡng (PSQI &gt; 5, ISI ≥ 15, ESS &gt; 10, STOP-Bang nguy cơ cao), hãy xuất Sleep Profile để trao đổi cùng bác sĩ chuyên khoa.</p>
        </div>
      </Card>
    </AppShell>
  );
}
