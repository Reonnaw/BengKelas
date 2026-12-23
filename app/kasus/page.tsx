import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountBar } from "@/components/account-bar";
import { Loading } from "@/components/loading";
import { Page } from "@/components/page";
import { requireStudent } from "@/lib/session";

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

  return (
    <>
      <AccountBar name={student.name} />
      <Page title="Kasus servis">
        <p>Belum ada kasus. Minta guru membagikan kasus.</p>
      </Page>
    </>
  );
}
