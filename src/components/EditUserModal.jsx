import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { X } from 'lucide-react';
import { toast } from 'react-toastify';
import { getErrorMessage } from '../api/axios';
import { updateUser } from '../api/users';

const label = 'mb-2 block text-sm font-semibold uppercase tracking-wide text-muted';
const input =
  'w-full rounded-2xl border border-line bg-surface-2 px-5 py-4 text-lg text-fg placeholder:text-muted outline-none transition focus:border-accent';

const avatarOf = (u) => u?.avatar?.url || (typeof u?.avatar === 'string' ? u.avatar : '');

// Edit User: Username, Phone and Avatar URL only.
export default function EditUserModal({ user, onClose, onSaved }) {
  const [error, setError] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    defaultValues: {
      username: user?.username || user?.name || '',
      phone: user?.phone || '',
      avatar: avatarOf(user),
    },
  });

  // Close with Escape
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && !isSubmitting && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, isSubmitting]);

  const onSubmit = async (values) => {
    setError('');
    const payload = { username: values.username.trim(), phone: values.phone.trim() };
    if (values.avatar.trim()) payload.avatar = values.avatar.trim();

    try {
      await updateUser(user._id || user.id, payload);
      toast.success('User updated');
      onSaved();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] grid place-items-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm"
      onMouseDown={(e) => e.target === e.currentTarget && !isSubmitting && onClose()}
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-user-title"
        className="w-full max-w-[768px] rounded-[2rem] border border-line bg-surface p-8 shadow-2xl"
      >
        <div className="mb-8 flex items-center justify-between">
          <h2 id="edit-user-title" className="text-2xl font-bold text-fg">Edit User</h2>
          <button type="button" onClick={onClose} disabled={isSubmitting} aria-label="Close"
            className="text-muted transition hover:text-fg disabled:opacity-50">
            <X size={30} />
          </button>
        </div>

        {error && (
          <div role="alert" className="mb-5 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-500">
            {error}
          </div>
        )}

        <div className="space-y-6">
          <div>
            <label htmlFor="eu-username" className={label}>Username</label>
            <input id="eu-username" className={input} placeholder="Username"
              {...register('username', { required: 'Username is required.' })} />
            {errors.username && <p className="mt-1.5 text-sm text-red-500">{errors.username.message}</p>}
          </div>

          <div>
            <label htmlFor="eu-phone" className={label}>Phone</label>
            <input id="eu-phone" type="tel" className={input} placeholder="Phone" {...register('phone')} />
          </div>

          <div>
            <label htmlFor="eu-avatar" className={label}>Avatar URL</label>
            <input id="eu-avatar" type="url" className={input} placeholder="https://..." {...register('avatar')} />
          </div>

          <button type="submit" disabled={isSubmitting}
            className="w-full rounded-2xl bg-accent py-4 text-lg font-semibold text-accent-fg transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60">
            {isSubmitting ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
