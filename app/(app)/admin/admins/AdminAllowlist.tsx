"use client";

import { useActionState } from "react";
import { addAdmin, removeAdmin, type AdminState } from "./actions";

type Entry = {
  id: string;
  email: string;
  addedByUserId: string | null;
  addedAt: string;
};

export default function AdminAllowlist({
  entries,
  currentEmail,
}: {
  entries: Entry[];
  currentEmail: string;
}) {
  const [state, addAction, pending] = useActionState<AdminState, FormData>(
    addAdmin,
    {},
  );

  return (
    <div className="grid grid-cols-1 gap-12">
      {/* Add an Admin */}
      <section>
        <h2 className="display text-2xl mb-6">Add an Admin</h2>
        <form action={addAction} className="max-w-md">
          <div className="form-field">
            <label htmlFor="admin-email">
              Admin email <span className="req">*</span>
            </label>
            <input
              id="admin-email"
              name="email"
              type="email"
              required
              placeholder="admin@veranacouncil.org"
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={pending}>
            {pending ? "Adding…" : "Add admin"}
          </button>
          {state.error && <p className="text-sm text-red-600">{state.error}</p>}
          {state.ok && <p className="text-sm text-green-700">Added.</p>}
        </form>
      </section>

      {/* Admins list */}
      <section>
        <h2 className="display text-2xl mb-6">Admins</h2>
        <div>
          <table className="sheet">
            <thead>
              <tr>
                <th scope="col">Email</th>
                <th scope="col">Added by user id</th>
                <th scope="col">Added at</th>
                <th scope="col">Action</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((e) => {
                const isSelf = e.email === currentEmail;
                return (
                  <tr key={e.id}>
                    <td className="sheet-main">
                      {e.email}
                      {isSelf && <span className="badge ml-2">you</span>}
                    </td>
                    <td className="text-muted font-mono text-xs" data-label="Added by">
                      {e.addedByUserId ?? "Unknown"}
                    </td>
                    <td className="text-muted" data-label="Added at">{e.addedAt}</td>
                    <td>
                      {isSelf ? (
                        <span className="text-muted">Your account</span>
                      ) : (
                        <form action={removeAdmin}>
                          <input type="hidden" name="id" value={e.id} />
                          <button type="submit" className="sheet-action">
                            Remove
                          </button>
                        </form>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
