import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/page-header";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Window, WindowBar, WindowBody } from "@/components/window";
import { listMembers } from "@/lib/members";
import { requireAdmin } from "@/lib/session";
import { setStatus } from "./actions";
import { AddMemberForm } from "./add-member-form";

export default async function AdminPage() {
  const me = await requireAdmin();
  const members = await listMembers();

  return (
    <Window>
      <WindowBar title="Admin" meta={`${members.length} ${members.length === 1 ? "member" : "members"}`} />
      <WindowBody>
        <PageHeader title="Members" />
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {members.map((m) => (
                <TableRow key={m.id}>
                  <TableCell className="font-medium">{m.name}</TableCell>
                  <TableCell>{m.email}</TableCell>
                  <TableCell>
                    <Badge variant={m.role === "admin" ? "info" : "secondary"}>{m.role}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={m.status === "removed" ? "destructive" : m.status === "active" ? "success" : "outline"}>{m.status}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {m.id !== me.id && (
                      <form action={setStatus.bind(null, m.id, m.status === "removed" ? "active" : "removed")}>
                        <Button type="submit" variant="outline" size="sm">
                          {m.status === "removed" ? "Restore" : "Remove"}
                        </Button>
                      </form>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        <section aria-labelledby="add-member" className="rounded-lg border border-input p-4 shadow-well">
          <h2 id="add-member" className="mb-3 font-semibold">
            Add a member
          </h2>
          <AddMemberForm />
        </section>
      </WindowBody>
    </Window>
  );
}
