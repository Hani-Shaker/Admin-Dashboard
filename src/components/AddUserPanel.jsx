import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, Link2, Mail, Phone, ShieldCheck, User, UserPlus, Lock, X } from 'lucide-react';
import { toast } from 'react-toastify';
import { getErrorMessage } from '../api/axios';
import { addUser } from '../api/users';

const label = 'mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted';
const inputWrap = 'relative';
const input =
  'w-full rounded-xl border border-line bg-surface-2 py-3 pl-11 pr-4 text-fg placeholder:text-muted outline-none transition focus:border-accent focus:bg-surface';
const icon = 'pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted';

const ROLES = [
  ['customer', 'Customer', User],
  ['admin', 'Admin', ShieldCheck],
];

export default function AddUserPanel({ defaultRole = 'customer', onClose, onSaved }) {
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { register, handleSubmit, reset, watch, setValue, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { username: '', email: '', password: '', phone: '', avatar: '', role: defaultRole },
  });
  const role = watch('role');

  const clear = () => {
    setError('');
    reset({ username: '', email: '', password: '', phone: '', avatar: '', role });
  };

  const onSubmit = async (values) => {
    setError('');
    const payload = {
      username: values.username.trim(),
      email: values.email.trim(),
      password: values.password,
      role: values.role,
    };
    if (values.phone.trim()) payload.phone = values.phone.trim();
    if (values.avatar.trim()) payload.avatar = values.avatar.trim();

    try {
      await addUser(payload);
      toast.success('User added');
      onSaved();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const err = (name) => errors[name] && <p className="mt-1 text-xs text-red-500">{errors[name].message}</p>;

  return (
    <section className="overflow-hidden rounded-3xl border border-line border-l-4 border-l-[rgb(var(--accent))] bg-surface shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 bg-gradient-to-r from-[rgb(var(--accent)/0.14)] to-transparent px-6 py-4">
        <div className="flex items-center gap-4">
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-accent text-accent-fg shadow-md shadow-[rgb(var(--accent)/0.3)]">
            <UserPlus size={22} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-fg">Create New User</h3>
            <p className="text-sm text-muted">Fill in the details below to add a new user</p>
          </div>
        </div>
        <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-muted transition hover:bg-surface-2 hover:text-fg">
          <X size={22} />
        </button>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="border-t border-line px-6 pb-5 pt-6">
        {error && (
          <div role="alert" className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-500">
            {error}
          </div>
        )}

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <div>
            <label htmlFor="au-username" className={label}>Username <span className="text-red-500">*</span></label>
            <div className={inputWrap}>
              <User size={18} className={icon} />
              <input id="au-username" className={input} placeholder="e.g. john_doe"
                {...register('username', { required: 'Username is required.' })} />
            </div>
            {err('username')}
          </div>

          <div>
            <label htmlFor="au-email" className={label}>Email <span className="text-red-500">*</span></label>
            <div className={inputWrap}>
              <Mail size={18} className={icon} />
              <input id="au-email" type="email" className={input} placeholder="e.g. john@email.com"
                {...register('email', {
                  required: 'Email is required.',
                  pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email.' },
                })} />
            </div>
            {err('email')}
          </div>

          <div>
            <label htmlFor="au-password" className={label}>Password <span className="text-red-500">*</span></label>
            <div className={inputWrap}>
              <Lock size={18} className={icon} />
              <input id="au-password" type={showPassword ? 'text' : 'password'} className={`${input} pr-11`} placeholder="Min. 6 characters"
                {...register('password', {
                  required: 'Password is required.',
                  minLength: { value: 6, message: 'At least 6 characters.' },
                })} />
              <button type="button" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-fg">
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {err('password')}
          </div>

          <div>
            <label htmlFor="au-phone" className={label}>Phone</label>
            <div className={inputWrap}>
              <Phone size={18} className={icon} />
              <input id="au-phone" type="tel" className={input} placeholder="e.g. +20 100 000 0000" {...register('phone')} />
            </div>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="au-avatar" className={label}>Avatar URL</label>
            <div className={inputWrap}>
              <Link2 size={18} className={icon} />
              <input id="au-avatar" type="url" className={input} placeholder="https://... (optional)" {...register('avatar')} />
            </div>
          </div>

          <div className="sm:col-span-2">
            <span className={label}>Role</span>
            <input type="hidden" {...register('role')} />
            <div className="grid grid-cols-2 gap-1 rounded-xl border border-line bg-surface-2 p-1" role="radiogroup" aria-label="Role">
              {ROLES.map(([value, text, Icon]) => (
                <button key={value} type="button" role="radio" aria-checked={role === value}
                  onClick={() => setValue('role', value)}
                  className={`flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-semibold transition ${
                    role === value ? 'bg-accent text-accent-fg shadow' : 'text-fg-soft hover:text-fg'
                  }`}>
                  <Icon size={16} /> {text}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <p className="text-sm text-muted"><span className="text-red-500">*</span> Required fields</p>
          <div className="flex gap-3">
            <button type="button" onClick={clear} disabled={isSubmitting}
              className="rounded-xl border border-line bg-surface px-6 py-3 font-semibold text-fg-soft transition hover:bg-surface-2 disabled:opacity-50">
              Clear
            </button>
            <button type="submit" disabled={isSubmitting}
              className="flex items-center gap-2 rounded-xl bg-accent px-6 py-3 font-semibold text-accent-fg shadow-md shadow-[rgb(var(--accent)/0.25)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60">
              <UserPlus size={18} /> {isSubmitting ? 'Creating...' : 'Create User'}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
