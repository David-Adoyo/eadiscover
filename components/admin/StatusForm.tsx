import { ActionForm } from '@/components/account/ActionForm';
import { fieldCls, labelCls } from '@/components/account/fields';
import { setPartnerStatus } from '@/app/admin/actions';

export function PartnerStatusForm({ id, current, founding }: { id: string; current: string; founding: boolean }) {
  return (
    <ActionForm action={setPartnerStatus} submit="Update status">
      <input type="hidden" name="id" value={id} />
      <div><label htmlFor="ps" className={labelCls}>Status</label><select id="ps" name="status" defaultValue={current === 'applied' ? 'in_review' : current} className={fieldCls}>
        {[['in_review', 'Under review'], ['changes_requested', 'Ask for more information'], ['verifying', 'Verification in progress'], ['verified', 'Approved (verified)'], ['suspended', 'Suspend'], ['expired', 'Expired'], ['rejected', 'Reject']].map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></div>
      <div><label htmlFor="pnote" className={labelCls}>Note to the partner</label><textarea id="pnote" name="note" rows={3} className={`${fieldCls} py-3`} /></div>
      {!founding && <label className="flex min-h-11 items-center gap-3 text-[0.9375rem]"><input type="checkbox" name="founding" className="h-5 w-5 accent-forest-900" />Join the founding-partner programme when verifying</label>}
    </ActionForm>
  );
}
