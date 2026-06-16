import MemberAssessmentPanel from '../components/member/MemberAssessmentPanel';

interface AssessmentFormViewProps {
  member?: {
    id?: string;
    name?: string;
    nama?: string;
  };
  onBack: () => void;
  onSave?: (assessment: unknown) => void;
}

export default function AssessmentFormView({ member, onBack }: AssessmentFormViewProps) {
  const memberId = member?.id || '';
  const memberName = member?.name || member?.nama || 'Member';

  return (
    <main className="min-h-screen bg-neutral-50 text-neutral-900 px-4 py-6 md:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="rounded-3xl border border-neutral-200 bg-white shadow-sm p-5 flex items-center gap-4">
          <button
            type="button"
            onClick={onBack}
            className="h-11 w-11 rounded-2xl border border-neutral-200 bg-white text-xl font-bold text-neutral-700 hover:bg-neutral-100"
            aria-label="Kembali"
          >
            ←
          </button>

          <div>
            <h1 className="text-2xl font-extrabold text-neutral-900">
              Form Assessment Awal
            </h1>
            <p className="text-sm text-neutral-500">
              Daftarkan fisik biomekanik klien:{' '}
              <strong className="text-neutral-800">{memberName}</strong>
            </p>
          </div>
        </header>

        {!memberId ? (
          <section className="rounded-3xl border border-red-200 bg-red-50 p-6 text-red-700">
            <h2 className="text-lg font-bold">Member tidak ditemukan</h2>
            <p className="mt-2 text-sm">
              Data member belum tersedia. Kembali ke daftar member, lalu buka assessment dari member yang benar.
            </p>
            <button
              type="button"
              onClick={onBack}
              className="mt-4 rounded-xl bg-red-600 px-4 py-2 text-sm font-bold text-white"
            >
              Kembali
            </button>
          </section>
        ) : (
          <MemberAssessmentPanel memberId={memberId} />
        )}
      </div>
    </main>
  );
}
