'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { requireViewer } from '@/lib/auth';
import { cancelUnpaid, startPayment } from '@/lib/commerce/bookings';

export async function payBooking(fd: FormData) {
  const ref = String(fd.get('ref') ?? '');
  const v = await requireViewer(`/account/bookings/${ref}`);
  const url = await startPayment(v.id, ref);
  redirect(url ?? `/account/bookings/${ref}?payerr=1`);
}

export async function cancelBooking(fd: FormData) {
  const ref = String(fd.get('ref') ?? '');
  const v = await requireViewer(`/account/bookings/${ref}`);
  await cancelUnpaid(v.id, ref);
  revalidatePath(`/account/bookings/${ref}`);
}
