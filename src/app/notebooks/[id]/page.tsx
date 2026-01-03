import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { notFound } from "next/navigation"
import NotebookEditor from "@/components/notebook-editor"
import { BackgroundNodes } from "@/components/background-nodes"

export const dynamic = "force-dynamic";

export default async function NotebookPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user?.id) return null;

  const notebook = await prisma.notebook.findUnique({
    where: { id },
    include: { permissions: true }
  });

  if (!notebook) notFound();

  const isOwner = notebook.ownerId === session.user.id;
  const hasPermission = notebook.permissions.some(p => p.userId === session.user.id);
  const isPublic = notebook.isPublic;

  if (!isOwner && !hasPermission && !isPublic) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-6">
        <div className="bg-card p-12 rounded-3xl border border-destructive/20 shadow-2xl max-w-md text-center">
           <h2 className="text-2xl font-bold text-destructive mb-4">Access Denied</h2>
           <p className="text-muted-foreground">You do not have permission to view this notebook. Please contact the administrator for access.</p>
        </div>
      </div>
    );
  }

  const canEdit = isOwner || notebook.permissions.some(p => p.userId === session.user.id && p.canEdit);

  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-4 overflow-hidden relative">
      <BackgroundNodes />
      <div className="absolute inset-0 z-0">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(219,39,119,0.06),transparent_60%)]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary/10 blur-[120px] rounded-full" />
      </div>
      <div className="relative z-10">
        <NotebookEditor notebook={notebook} canEdit={canEdit} />
      </div>
    </div>
  );
}
