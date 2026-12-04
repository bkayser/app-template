import { listMembers } from "@/lib/members";
import { requireAdmin } from "@/lib/session";
import { setStatus } from "./actions";
import { AddMemberForm } from "./add-member-form";

export default async function AdminPage() {
  const me = await requireAdmin();
  const members = await listMembers();

  return (
    <>
      <h1 className="text-2xl font-semibold">Members</h1>

      <section className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line text-slate-500">
            <tr>
              <th className="py-2 pr-4 font-medium">Name</th>
              <th className="py-2 pr-4 font-medium">Email</th>
              <th className="py-2 pr-4 font-medium">Role</th>
              <th className="py-2 pr-4 font-medium">Status</th>
              <th className="py-2 font-medium">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {members.map((m) => (
              <tr key={m.id} className="border-b border-line last:border-0">
                <td className="py-2 pr-4">{m.name}</td>
                <td className="py-2 pr-4">{m.email}</td>
                <td className="py-2 pr-4">{m.role}</td>
                <td className="py-2 pr-4">{m.status}</td>
                <td className="py-2 text-right">
                  {m.id !== me.id && (
                    <form action={setStatus.bind(null, m.id, m.status === "removed" ? "active" : "removed")}>
                      <button type="submit" className="btn-secondary btn-sm">
                        {m.status === "removed" ? "Restore" : "Remove"}
                      </button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="card space-y-4">
        <h2 className="font-semibold">Add a member</h2>
        <AddMemberForm />
      </section>
    </>
  );
}
