'use client';

import { Sparkles } from 'lucide-react';

export default function CalculationLoading() {
 return <div className="calculation-loading" role="status" aria-live="polite">
  <div className="calculation-orbit" aria-hidden="true">
   <span/><span/><span/><Sparkles size={24}/>
  </div>
  <div><strong>Your matrix is taking shape</strong><p>Calculating your numbers and preparing your reading…</p></div>
  <div className="calculation-track" aria-hidden="true"><span/></div>
 </div>;
}
