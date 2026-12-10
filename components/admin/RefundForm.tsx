import { ActionForm } from '@/components/account/ActionForm';
import { fieldCls, labelCls } from '@/components/account/fields';
import { adminRefund } from '@/app/admin/actions';

export function RefundForm({ id, currency }: { id: string; currency: string }) {
  return (
    <details className="mt-2"><summary className="cursor-pointer text-[0.875rem] font-medium text-forest-900">Refund…</summary>
      <div className="mt-3 max-w-sm"><ActionForm action={adminRefund} submit="Issue refund">
        <input type="hidden" name="id" value={id} />
        <div><label htmlFor={`rt-${id}`} className={labelCls}>Partner keeps ({currency}, 0 for full refund)</label><input id={`rt-${id}`} name="retained" inputMode="decimal" defaultValue="0" className={fieldCls} /></div>
        <div><label htmlFor={`rr-${id}`} className={labelCls}>Reason</label><input id={`rr-${id}`} name="reason" required className={fieldCls} /></div>
      </ActionForm></div>
    </details>
  );
}
