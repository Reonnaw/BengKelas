import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Loading } from "@/components/loading";
import { getCurrentUser, homePathFor } from "@/lib/session";

export default function HomePage() {
  return (
    <Suspense fallback={<Loading what="BengKelas" />}>
      <RedirectByRole />
    </Suspense>
  );
}

async function RedirectByRole(): Promise<never> {
  const user = await getCurrentUser();
  redirect(user ? homePathFor(user.role) : "/masuk");
}
