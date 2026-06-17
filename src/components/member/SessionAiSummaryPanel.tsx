import { useEffect, useMemo, useState } from 'react';
import {
  downloadSessionReportPdf,
  generateSessionReport,
  getSessionReport,
  updateSessionReport,
} from '../../services/sessionReportService';

type Props = {
  memberId: string;
  sessionId: string;
  dataVersion?: number;
};

function getReportText(report: any, field: string, fallback = '') {
  return report?.[field] || report?.result?.[field] || fallback;
}

export default function SessionAiSummaryPanel({ memberId, sessionId, dataVersion }: Props) {
  const [report, setReport] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const [editForm, setEditForm] = useState({
    trainerNotes: '',
    status: 'draft',
  });

  const reportFields = useMemo(
    () => ({
      aiSummary: getReportText(report, 'aiSummary') || getReportText(report, 'sessionSummary'),
      performanceNotes:
        getReportText(report, 'performanceNotes') || getReportText(report, 'performanceEvaluation'),
      techniqueNotes: getReportText(report, 'techniqueNotes'),
      riskNotes: getReportText(report, 'riskNotes'),
      nextSessionRecommendation: getReportText(report, 'nextSessionRecommendation'),
      homework: getReportText(report, 'homework'),
      trainerNotes: getReportText(report, 'trainerNotes'),
      memberFriendlyMessage: getReportText(report, 'memberFriendlyMessage'),
      status: report?.status || 'draft',
    }),
    [report]
  );

  async function loadReport() {
    if (!memberId || !sessionId) return;

    setIsLoading(true);
    setErrorMessage('');

    try {
      const response = await getSessionReport(memberId, sessionId);
      const nextReport = response.report || null;
      setReport(nextReport);
      setEditForm({
        trainerNotes: nextReport?.trainerNotes || nextReport?.result?.trainerNotes || '',
        status: nextReport?.status || 'draft',
      });
    } catch (error: any) {
      const message = error?.message || String(error);

      if (message.includes('Session report not found') || message.includes('404')) {
        setReport(null);
        setEditForm({
          trainerNotes: '',
          status: 'draft',
        });
      } else {
        setErrorMessage('Gagal mengambil AI Session Summary.');
        console.error('GET session report failed:', error);
      }
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadReport();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [memberId, sessionId, dataVersion]);

  async function handleGenerate() {
    if (!memberId || !sessionId) return;

    setIsGenerating(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const response = await generateSessionReport(memberId, sessionId);
      const nextReport = response.report || null;

      setReport(nextReport);
      setEditForm({
        trainerNotes: nextReport?.trainerNotes || nextReport?.result?.trainerNotes || '',
        status: nextReport?.status || 'draft',
      });
      setSuccessMessage('AI Session Summary berhasil dibuat.');
    } catch (error: any) {
      setErrorMessage(error?.message || 'Gagal generate AI Session Summary.');
      console.error('Generate session report failed:', error);
    } finally {
      setIsGenerating(false);
    }
  }

  async function handleSaveEdit() {
    if (!memberId || !sessionId) return;

    setIsSaving(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const response = await updateSessionReport(memberId, sessionId, {
        trainerNotes: editForm.trainerNotes,
        status: editForm.status,
      });

      setReport(response.report || null);
      setSuccessMessage('Edit report berhasil disimpan.');
      await loadReport();
    } catch (error: any) {
      setErrorMessage(error?.message || 'Gagal menyimpan edit report.');
      console.error('Update session report failed:', error);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDownloadPdf() {
    if (!memberId || !sessionId) return;

    setIsDownloading(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const { blob, filename } = await downloadSessionReportPdf(memberId, sessionId);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');

      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => {
        window.URL.revokeObjectURL(url);
      }, 1000);

      setSuccessMessage('PDF berhasil disiapkan.');
    } catch (error: any) {
      setErrorMessage(error?.message || 'Gagal download PDF report.');
      console.error('Download session report PDF failed:', error);
    } finally {
      setIsDownloading(false);
    }
  }

  return (
    <section className="rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm md:p-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.22em] text-emerald-600">
            AI Session Summary
          </p>
          <h4 className="mt-1 text-lg font-black text-neutral-950">
            Ringkasan AI Sesi Latihan
          </h4>
          <p className="mt-1 max-w-2xl text-sm font-semibold leading-relaxed text-neutral-500">
            AI membaca data sesi dan workout log, lalu membuat ringkasan performa, teknik,
            risk note, rekomendasi sesi berikutnya, dan homework.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={loadReport}
            disabled={isLoading}
            className="rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-sm font-black text-neutral-700 hover:bg-neutral-50 disabled:opacity-50"
          >
            {isLoading ? 'Memuat...' : 'Refresh'}
          </button>

          <button
            type="button"
            onClick={handleGenerate}
            disabled={isGenerating}
            className="rounded-2xl bg-neutral-950 px-4 py-3 text-sm font-black text-white hover:bg-neutral-800 disabled:cursor-wait disabled:opacity-60"
          >
            {isGenerating ? 'Generate AI...' : report ? 'Generate Ulang' : 'Generate AI Summary'}
          </button>

          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={isDownloading || !report}
            className="rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-sm font-black text-neutral-700 hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isDownloading ? 'Menyiapkan PDF...' : 'Download PDF'}
          </button>
        </div>
      </div>

      <div className="mt-4 min-h-[20px] text-sm font-bold">
        {successMessage && <span className="text-emerald-600">{successMessage}</span>}
        {errorMessage && <span className="text-red-600">{errorMessage}</span>}
      </div>

      {!isLoading && !report && (
        <div className="mt-5 rounded-2xl border border-dashed border-neutral-300 bg-neutral-50 p-6 text-center">
          <h5 className="text-base font-black text-neutral-900">
            Belum ada AI Session Summary
          </h5>
          <p className="mx-auto mt-2 max-w-xl text-sm font-semibold leading-relaxed text-neutral-500">
            Pastikan session sudah punya workout log, lalu klik Generate AI Summary.
          </p>
        </div>
      )}

      {report && (
        <div className="mt-5 space-y-4">
          <div className="rounded-2xl bg-neutral-50 p-4">
            <p className="text-[10px] font-black uppercase tracking-wide text-neutral-400">
              Ringkasan Sesi
            </p>
            <p className="mt-2 text-sm font-semibold leading-relaxed text-neutral-700">
              {reportFields.aiSummary || '-'}
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-neutral-200 p-4">
              <p className="text-[10px] font-black uppercase tracking-wide text-neutral-400">
                Evaluasi Performa
              </p>
              <p className="mt-2 text-sm font-semibold leading-relaxed text-neutral-700">
                {reportFields.performanceNotes || '-'}
              </p>
            </div>

            <div className="rounded-2xl border border-neutral-200 p-4">
              <p className="text-[10px] font-black uppercase tracking-wide text-neutral-400">
                Catatan Teknik
              </p>
              <p className="mt-2 text-sm font-semibold leading-relaxed text-neutral-700">
                {reportFields.techniqueNotes || '-'}
              </p>
            </div>

            <div className="rounded-2xl border border-red-100 bg-red-50 p-4">
              <p className="text-[10px] font-black uppercase tracking-wide text-red-500">
                Risk Notes
              </p>
              <p className="mt-2 text-sm font-semibold leading-relaxed text-red-700">
                {reportFields.riskNotes || '-'}
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-4">
              <p className="text-[10px] font-black uppercase tracking-wide text-emerald-600">
                Rekomendasi Sesi Berikutnya
              </p>
              <p className="mt-2 text-sm font-semibold leading-relaxed text-emerald-800">
                {reportFields.nextSessionRecommendation || '-'}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-neutral-200 p-4">
            <p className="text-[10px] font-black uppercase tracking-wide text-neutral-400">
              Homework
            </p>
            <p className="mt-2 text-sm font-semibold leading-relaxed text-neutral-700">
              {reportFields.homework || '-'}
            </p>
          </div>

          <div className="rounded-2xl border border-neutral-200 p-4">
            <p className="text-[10px] font-black uppercase tracking-wide text-neutral-400">
              Pesan untuk Member
            </p>
            <p className="mt-2 text-sm font-semibold leading-relaxed text-neutral-700">
              {reportFields.memberFriendlyMessage || '-'}
            </p>
          </div>

          <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4">
            <div className="grid gap-4 md:grid-cols-[1fr_180px]">
              <label>
                <span className="mb-1.5 block text-[11px] font-extrabold uppercase tracking-wide text-neutral-500">
                  Catatan Trainer
                </span>
                <textarea
                  className="w-full min-h-[96px] rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-sm font-semibold text-neutral-900 outline-none focus:border-emerald-400 focus:ring-4 focus:ring-emerald-50"
                  value={editForm.trainerNotes}
                  onChange={(event) =>
                    setEditForm((current) => ({
                      ...current,
                      trainerNotes: event.target.value,
                    }))
                  }
                />
              </label>

              <label>
                <span className="mb-1.5 block text-[11px] font-extrabold uppercase tracking-wide text-neutral-500">
                  Status Report
                </span>
                <select
                  className="w-full rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-sm font-semibold text-neutral-900 outline-none focus:border-emerald-400 focus:ring-4 focus:ring-emerald-50"
                  value={editForm.status}
                  onChange={(event) =>
                    setEditForm((current) => ({
                      ...current,
                      status: event.target.value,
                    }))
                  }
                >
                  <option value="draft">Draft</option>
                  <option value="approved">Approved</option>
                  <option value="sent">Sent</option>
                </select>

                <button
                  type="button"
                  onClick={handleSaveEdit}
                  disabled={isSaving}
                  className="mt-3 w-full rounded-2xl bg-emerald-500 px-4 py-3 text-sm font-black text-neutral-950 hover:bg-emerald-400 disabled:cursor-wait disabled:opacity-60"
                >
                  {isSaving ? 'Menyimpan...' : 'Simpan Edit'}
                </button>
              </label>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
