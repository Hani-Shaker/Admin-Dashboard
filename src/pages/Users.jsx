import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import {
  ChevronDown,
  Pencil,
  Search,
  Shield,
  ShieldCheck,
  ShieldOff,
  Trash2,
  User as UserIcon,
  UserCheck,
  UserPlus,
  Users as UsersIcon,
  Check,
  X,
} from "lucide-react";
import { getErrorMessage } from "../api/axios";
import { deleteUser, getUsers, updateUser } from "../api/users";
import { useAuth } from "../context/AuthContext";
import AdminOnlyBanner from "../components/AdminOnlyBanner";
import { TableSkeleton } from "../components/Skeleton";
import Pagination from "../components/Pagination";
import ConfirmModal from "../components/ConfirmModal";
import EditUserModal from "../components/EditUserModal";
import AddUserPanel from "../components/AddUserPanel";
import ErrorState from "../components/ErrorState"; // Imported ErrorState

const PAGE_SIZE = 8;
const idOf = (u) => u._id || u.id;
const nameOf = (u) => u.username || u.name || "Unknown";
const isAdmin = (u) => u.role === "admin";
const isVerified = (u) =>
  Boolean(u.isVerified ?? u.verified ?? u.emailVerified);
const avatarOf = (u) =>
  u.avatar?.url || (typeof u.avatar === "string" ? u.avatar : "");

const card = "rounded-3xl border border-line bg-surface";
const actionBtn =
  "grid h-10 w-12 place-items-center rounded-xl text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40";

export default function Users() {
  const { user: me, isAdmin: meIsAdmin } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [addOpen, setAddOpen] = useState(false);
  const [editing, setEditing] = useState(null); // user being edited
  const [confirm, setConfirm] = useState(null); // { type: 'delete' | 'role', user }
  const [busy, setBusy] = useState(false);

  const load = useCallback(
    async (spinner = true) => {
      if (spinner) setLoading(true);
      setError("");
      if (!meIsAdmin) {
        setUsers([]);
        setLoading(false);
        return;
      }
      try {
        setUsers(await getUsers());
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    },
    [meIsAdmin],
  );
  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => {
    setPage(1);
  }, [search]);

  const stats = useMemo(
    () => ({
      total: users.length,
      admins: users.filter(isAdmin).length,
      customers: users.filter((u) => !isAdmin(u)).length,
      verified: users.filter(isVerified).length,
    }),
    [users],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) =>
      `${nameOf(u)} ${u.email} ${u.role}`.toLowerCase().includes(q),
    );
  }, [users, search]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const rows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const isMe = (u) => idOf(u) === (me?._id || me?.id);

  const runConfirm = async () => {
    const { type, user } = confirm;
    setBusy(true);
    try {
      if (type === "delete") await deleteUser(idOf(user));
      else
        await updateUser(idOf(user), {
          role: isAdmin(user) ? "customer" : "admin",
        });
      toast.success(type === "delete" ? "User deleted" : "Role updated");
      setConfirm(null);
      await load(false);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const stat = [
    { label: "Total Users", value: stats.total, icon: UsersIcon },
    { label: "Admins", value: stats.admins, icon: Shield },
    { label: "Customers", value: stats.customers, icon: UsersIcon },
    { label: "Verified", value: stats.verified, icon: UserCheck },
  ];

  return (
    <div className="space-y-6">
      {!meIsAdmin && <AdminOnlyBanner />}
      {/* Header */}
      <section
        className={`${card} flex flex-wrap items-center justify-between gap-4 p-6 sm:px-8`}
      >
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.3em] text-accent">
            User Management
          </p>
          <h2 className="mt-2 text-3xl font-bold text-fg">Manage Users</h2>
        </div>
        <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
          <div className="relative min-w-0 flex-1 sm:w-80 sm:flex-none">
            <Search
              size={20}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search users..."
              className="w-full rounded-xl border border-line bg-surface-2 py-3.5 pl-12 pr-4 text-fg placeholder:text-muted outline-none focus:border-accent"
            />
          </div>
          <button
            onClick={() => setAddOpen((o) => !o)}
            aria-expanded={addOpen}
            className="flex items-center gap-2 rounded-xl bg-accent px-5 py-3.5 font-semibold text-accent-fg hover:opacity-90"
          >
            <UserPlus size={20} /> Add User{" "}
            <ChevronDown
              size={16}
              className={`transition-transform ${addOpen ? "rotate-180" : ""}`}
            />
          </button>
        </div>
      </section>

      {addOpen && (
        <AddUserPanel
          onClose={() => setAddOpen(false)}
          onSaved={() => {
            setAddOpen(false);
            load(false);
          }}
        />
      )}

      {/* Stats */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stat.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className={`${card} flex items-center justify-between p-6`}
          >
            <div>
              <p className="text-muted">{label}</p>
              <p className="mt-3 text-4xl font-bold tabular-nums text-fg">
                {value}
              </p>
            </div>
            <div className="grid h-[72px] w-[72px] place-items-center rounded-2xl bg-accent text-accent-fg">
              <Icon size={30} />
            </div>
          </div>
        ))}
      </section>

      {/* Table */}
      <section className={`${card} overflow-hidden`}>
        {loading ? (
          <TableSkeleton rows={6} cols={4} />
        ) : error ? (
          // Replaced with ErrorState
          <div className="p-6">
            <ErrorState message={error} onRetry={() => load()} />
          </div>
        ) : rows.length === 0 ? (
          <p className="p-12 text-center text-muted">
            {search ? "No users match your search." : "No users yet."}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left">
              <thead className="bg-surface-2 text-fg-soft">
                <tr>
                  <th className="px-6 py-5 font-semibold">User</th>
                  <th className="px-6 py-5 font-semibold">Role</th>
                  <th className="px-6 py-5 font-semibold">Verified</th>
                  <th className="px-6 py-5 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((u) => (
                  <tr key={idOf(u)}>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        {avatarOf(u) ? (
                          <img
                            src={avatarOf(u)}
                            alt=""
                            className="h-14 w-14 rounded-full object-cover"
                          />
                        ) : (
                          <div className="grid h-14 w-14 place-items-center rounded-full bg-surface-2 text-muted">
                            <UserIcon size={26} />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="font-semibold text-fg">{nameOf(u)}</p>
                          <p className="truncate text-muted">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="rounded-full bg-accent/10 px-3 py-1.5 text-sm font-semibold text-accent">
                        {u.role || "customer"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {isVerified(u) ? (
                        <span className="flex items-center gap-2 text-emerald-500">
                          <Check size={18} /> Yes
                        </span>
                      ) : (
                        <span className="flex items-center gap-2 text-fg-soft">
                          <X size={18} className="text-rose-500" /> No
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-3">
                        <button
                          aria-label="Edit user"
                          title="Edit"
                          className={`${actionBtn} bg-blue-500`}
                          onClick={() => setEditing(u)}
                        >
                          <Pencil size={18} />
                        </button>
                        <button
                          aria-label="Change role"
                          title={isAdmin(u) ? "Remove admin" : "Make admin"}
                          className={`${actionBtn} bg-emerald-500`}
                          disabled={isMe(u)}
                          onClick={() => setConfirm({ type: "role", user: u })}
                        >
                          {isAdmin(u) ? (
                            <ShieldOff size={18} />
                          ) : (
                            <ShieldCheck size={18} />
                          )}
                        </button>
                        <button
                          aria-label="Delete user"
                          title="Delete"
                          className={`${actionBtn} bg-red-500`}
                          disabled={isMe(u)}
                          onClick={() =>
                            setConfirm({ type: "delete", user: u })
                          }
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!loading && !error && (
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        )}
      </section>

      {editing && (
        <EditUserModal
          user={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load(false);
          }}
        />
      )}

      <ConfirmModal
        isOpen={!!confirm}
        loading={busy}
        title={
          confirm?.type === "delete"
            ? "Delete User"
            : isAdmin(confirm?.user || {})
              ? "Remove Admin"
              : "Make Admin"
        }
        message={
          confirm?.type === "delete"
            ? `Delete ${nameOf(confirm?.user || {})}? This action cannot be undone.`
            : `Change the role of ${nameOf(confirm?.user || {})} to ${isAdmin(confirm?.user || {}) ? "customer" : "admin"}?`
        }
        confirmText={confirm?.type === "delete" ? "Delete" : "Confirm"}
        onConfirm={runConfirm}
        onCancel={() => !busy && setConfirm(null)}
      />
    </div>
  );
}
