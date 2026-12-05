"use client";

import { useRef, useState } from "react";
import { Download, FileUp, Trash2, ShieldCheck, Database, AlertTriangle } from "lucide-react";
import { AppShell, Card, PageHeading } from "./AppShell";
import { useBiWaveData } from "@/core/use-biwave-data";
import { exportData, importDataFile, EMPTY_DATA } from "@/core/storage";

export function SettingsApp() {
  const { data, setData } = useBiWaveData();
  const fileRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");
  async function importFile(file?: File) {
    if (!file) return;
    try { const parsed = await importDataFile(file); setData(parsed); setMessage("Đã nhập dữ liệu thành công."); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Không thể nhập file."); }
  }
  function clearAll() {
    if (!window.confirm("Xóa toàn bộ nhật ký, bản ghi đánh giá và ghi chú khỏi trình duyệt này? Hãy xuất dữ liệu trước nếu cần giữ lại.")) return;
    setData(EMPTY_DATA); setMessage("Đã xóa dữ liệu khỏi bộ nhớ trình duyệt này.");
  }
  return <AppShell><PageHeading eyebrow="PRIVACY & DATA CONTROL" title="Cài đặt & dữ liệu" description="BiWave V1.2.2 lưu dữ liệu trong localStorage của trình duyệt. Bạn kiểm soát việc xuất, nhập và xóa dữ liệu."/><div className="settings-grid"><Card><div className="settings-icon"><ShieldCheck size={20}/></div><h3>Quyền riêng tư mặc định</h3><p>Nhật ký và dữ liệu tự phản ánh chỉ lưu trên trình duyệt đang sử dụng. V1 không gửi dữ liệu đến Gemini, Pinecone hoặc Supabase.</p><div className="settings-stat"><span>Bản ghi nhật ký</span><b>{data.diaryEntries.length}</b></div><div className="settings-stat"><span>Bản ghi đánh giá</span><b>{data.assessmentRecords.length}</b></div><div className="settings-stat"><span>Ghi chú phản tư</span><b>{data.reflections.length}</b></div></Card>
      <Card><div className="settings-icon mint"><Database size={20}/></div><h3>Sao lưu & chuyển dữ liệu</h3><p>Xuất dữ liệu thành tệp JSON để sao lưu trên thiết bị cá nhân. Không gửi file chứa thông tin nhạy cảm qua kênh không an toàn.</p><div className="settings-actions"><button className="button button-primary" onClick={() => exportData(data)}><Download size={16}/> Xuất dữ liệu JSON</button><button className="button button-secondary" onClick={() => fileRef.current?.click()}><FileUp size={16}/> Nhập dữ liệu JSON</button><input ref={fileRef} type="file" accept="application/json,.json" className="visually-hidden" onChange={(e) => importFile(e.target.files?.[0])}/></div></Card>
      <Card className="settings-danger"><div className="settings-icon amber"><AlertTriangle size={20}/></div><h3>Xóa dữ liệu</h3><p>Thao tác này chỉ xóa dữ liệu BiWave trong trình duyệt hiện tại. Không thể xóa các bản sao bạn đã tải xuống.</p><button className="button button-danger" onClick={clearAll}><Trash2 size={16}/> Xóa tất cả dữ liệu tại thiết bị này</button></Card></div>{message && <div className="inline-alert info settings-message">{message}</div>}<Card className="privacy-details"><h3>Những điều cần biết</h3><ul><li>Dữ liệu có thể bị mất khi xóa dữ liệu website, đổi trình duyệt hoặc thiết bị.</li><li>Người dùng thiết bị dùng chung có thể truy cập dữ liệu trong cùng hồ sơ trình duyệt.</li><li>Không nhập tên thật, địa chỉ, số điện thoại, hồ sơ bệnh án hoặc dữ liệu nhận diện người khác.</li><li>V1 chưa có tài khoản, đồng bộ đám mây hoặc phân quyền chuyên gia.</li></ul></Card></AppShell>;
}
