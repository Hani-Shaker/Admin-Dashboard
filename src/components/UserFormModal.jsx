import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { X } from 'lucide-react';
import { toast } from 'react-toastify';
import { getErrorMessage } from '../api/axios';
import { addUser, updateUser } from '../api/users';

const input =
  'w-full rounded-xl border border-line bg-surface-2 px-4 py-2.5 text-fg placeholder:text-muted outline-none focus:border-accent';

// mode: 'add' | 'edit'
export default function UserFormModal({ mode, defaultRole = 'customer', user, onClose, onSaved }) {
  const isEdit = mode === 'edit';
  const [error, setError] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    defaultValues: {
      username: user?.username || user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      role: user?.role || defaultRole,
      password: '',
    },
  });

  const onSubmit = async (values) => {
    setError('');
    try {
      if (isEdit) {
        const { password, ...rest } = values; // eslint-disable-line no-unused-vars
        await updateUser(user._id || user.id, rest);
      } else {
        await addUser(values);
      }
      toast.success(isEdit ? 'User updated' : 'User added');
      onSaved();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const Field = ({ label, name, type = 'text', rules, children }) => (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-fg-soft">{label}</label>
      {children || <input type={type} className={input} {...register(name, rules)} />}
      {errors[name] && <p className="mt-1 text-sm text-red-500">{errors[name].message}</p>}
    </div>
  );

  return (
    <div className="fixed inset-0 z-[100] grid place-items-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onMouseDown={(e) => e.target === e.currentTarget && !isSubmitting && onClose()}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate
        className="w-full max-w-md space-y-4 rounded-3xl border border-line bg-surface p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-fg">{isEdit ? 'Edit User' : 'Add User'}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="text-muted hover:text-fg"><X size={20} /></button>
        </div>

        {error && <div role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-500">{error}</div>}

        <Field label="Username" name="username" rules={{ required: 'Username is required.' }} />
        <Field label="Email" name="email" type="email"
          rules={{ required: 'Email is required.', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email.' } }} />
        <Field label="Phone" name="phone" />
        {!isEdit && (
          <Field label="Password" name="password" type="password"
            rules={{ required: 'Password is required.', minLength: { value: 6, message: 'At least 6 characters.' } }} />
        )}
        <Field label="Role" name="role">
          <select className={input} {...register('role')}>
            <option value="customer">Customer</option>
            <option value="admin">Admin</option>
          </select>
        </Field>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} disabled={isSubmitting}
            className="rounded-xl border border-line px-5 py-2.5 font-medium text-fg-soft hover:bg-surface-2 disabled:opacity-50">Cancel</button>
          <button type="submit" disabled={isSubmitting}
            className="rounded-xl bg-accent px-5 py-2.5 font-semibold text-accent-fg hover:opacity-90 disabled:opacity-60">
            {isSubmitting ? 'Saving...' : 'Save'}
          </button>
        </div>
      </form>
    </div>
  );
}
