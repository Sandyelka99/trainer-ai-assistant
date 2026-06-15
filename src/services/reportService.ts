import { Member, Session } from '../types';

export interface ReportPreview {
  title: string;
  summary: string;
  details: string;
}

export async function fetchReportPreview(session: Session, member: Member): Promise<ReportPreview> {
  return Promise.resolve({
    title: `Laporan Sesi ${session.sesiKe} - ${member.nama}`,
    summary: `Ringkasan sesi latihan untuk ${member.nama}. Fokus: ${session.fokusSesi}.` ,
    details: `Sesi dilakukan pada ${session.tanggalSesi} dengan catatan: ${session.catatanTrainer}`
  });
}
