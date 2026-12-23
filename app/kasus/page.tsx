import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountBar } from "@/components/account-bar";
import { Loading } from "@/components/loading";
import { Page } from "@/components/page";
import { SubmitButton } from "@/components/submit-button";
import { getCasesWithAttempts } from "@/lib/attempts";
import { requireStudent } from "@/lib/session";
import { startCase } from "./actions";

export const metadata: Metadata = { title: "Kasus" };

export default function CasesPage() {
  return (
    <Suspense fallback={<Loading what="kasus" />}>
      <CasesContent />
    </Suspense>
  );
}

async function CasesContent() {
  const student = await requireStudent();
  const cases = await getCasesWithAttempts(student.id);

  return (
    <>
      <AccountBar name={student.name} />
      <Page title="Kasus servis">
        {cases.length === 0 ? (
          <p>Belum ada kasus. Minta guru membagikan kasus.</p>
        ) : (
          <ul className="border-t border-line">
            {cases.map(({ id, title, complaint, attempts: [lastAttempt] }) => (
              <li key={id} className="border-b border-line py-4">
                <h2 className="text-xl">{title}</h2>
                <p className="mt-1">Keluhan: {complaint}</p>
                <p className="mt-1 text-muted">{statusOf(lastAttempt)}</p>
                <form action={startCase} className="mt-3">
                  <input type="hidden" name="caseId" value={id} />
                  <SubmitButton label={actionOf(lastAttempt)} pendingLabel="Membuka..." />
                </form>
              </li>
            ))}
          </ul>
        )}
      </Page>
    </>
  );
}

type LastAttempt = { finishedAt: Date | null } | undefined;

function statusOf(attempt: LastAttempt) {
  if (!attempt) return "Belum dikerjakan";
  return attempt.finishedAt ? "Sudah selesai" : "Sedang dikerjakan";
}

function actionOf(attempt: LastAttempt) {
  if (!attempt) return "Mulai kasus";
  return attempt.finishedAt ? "Kerjakan lagi" : "Lanjutkan";
}
