import { Suspense } from "react";
import { ExpensesView } from "@/features/finance/components/ExpensesView";

export default function ExpensesPage() {
  // useSearchParams inside ExpensesView requires a Suspense boundary for Next.js prerendering.
  return (
    <Suspense fallback={null}>
      <ExpensesView />
    </Suspense>
  );
}
