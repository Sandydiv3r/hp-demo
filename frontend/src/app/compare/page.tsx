import { Suspense } from 'react';
import ComparePage from '@/components/ComparePage';

export default function Compare() {
  return (
    <Suspense fallback={<div className="flex justify-center py-20"><div className="w-8 h-8 border-2 border-[#0096D6] border-t-transparent rounded-full animate-spin" /></div>}>
      <ComparePage />
    </Suspense>
  );
}
