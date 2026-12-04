import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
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

      <Card>
        <CardContent>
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
                    <Badge variant={m.role === "admin" ? "default" : "secondary"}>{m.role}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={m.status === "removed" ? "destructive" : "outline"}>{m.status}</Badge>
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
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>
            <h2>Add a member</h2>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <AddMemberForm />
        </CardContent>
      </Card>
    </>
  );
}
