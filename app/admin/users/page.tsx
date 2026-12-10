import type { Metadata } from 'next';
import { requireStaff } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { PortalShell, Panel, Table, fmtDate } from '@/components/portal/ui';
import { ActionForm } from '@/components/account/ActionForm';
import { fieldCls, labelCls } from '@/components/account/fields';
import { setRole } from '../actions';
import { adminNav } from '../nav';

export const metadata: Metadata = { title: 'Users · Admin', robots: { index: false } };

export default async function Users() {
  await requireStaff();
  const db = supabaseAdmin();
  const { data: staff } = await db.from('profiles').select('id, role, display_name, created_at').in('role', ['admin', 'editor', 'partner']).order('role');
  const { data: list } = await db.auth.admin.listUsers({ page: 1, perPage: 1000 });
  const email = new Map(list?.users.map((u) => [u.id, u.email]) ?? []);
  return (
    <PortalShell eyebrow="Admin" title="Users" nav={adminNav} active="/admin/users" intro={`${list?.users.length ?? 0} accounts. Editors can moderate; only admins can change rates, settings and roles.`}>
      <div className="grid gap-4 [&>*]:min-w-0 lg:grid-cols-[1fr_24rem]">
        <Panel title="Staff and partners" id="st"><Table caption="Staff and partner accounts" head={['Email', 'Name', 'Role', 'Joined']} rows={(staff ?? []).map((p) => [email.get(p.id) ?? '—', p.display_name ?? '—', p.role, fmtDate(p.created_at)])} /></Panel>
        <Panel title="Change a role" id="cr">
          <ActionForm action={setRole} submit="Update role">
            <div><label htmlFor="ue" className={labelCls}>Account email</label><input id="ue" name="email" type="email" required className={fieldCls} /></div>
            <div><label htmlFor="ur" className={labelCls}>Role</label><select id="ur" name="role" className={fieldCls}>{['traveller', 'partner', 'editor', 'admin'].map((r) => <option key={r}>{r}</option>)}</select></div>
          </ActionForm>
        </Panel>
      </div>
    </PortalShell>
  );
}
