'use server'

import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"

const SUPER_ADMIN_EMAIL = "avestanabizadeh@gmail.com";

const CreateNotebookSchema = z.object({
  title: z.string().min(1),
  isPublic: z.string().optional(),
});

export async function createNotebookAction(prevState: { error?: string } | undefined, formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) return { error: "Unauthorized" };

  const validated = CreateNotebookSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!validated.success) return { error: "Invalid data" };

  const { title, isPublic } = validated.data;

  try {
    await prisma.notebook.create({
      data: {
        title,
        isPublic: isPublic === 'on',
        ownerId: session.user.id,
        content: { pages: [{ type: 'text', content: '' }] }
      }
    });
  } catch {
    return { error: "Failed to create notebook" };
  }

  revalidatePath('/dashboard');
  redirect('/dashboard');
}

export async function updateNotebookContentAction(notebookId: string, content: unknown) {
  const session = await auth();
  if (!session?.user?.id) return { error: "Unauthorized" };

  const notebook = await prisma.notebook.findUnique({
    where: { id: notebookId },
    include: { permissions: true }
  });

  if (!notebook) return { error: "Notebook not found" };

  const isOwner = notebook.ownerId === session.user.id;
  const canEdit = notebook.permissions.some(p => p.userId === session.user.id && p.canEdit);

  if (!isOwner && !canEdit) return { error: "Permission denied" };

  await prisma.notebook.update({
    where: { id: notebookId },
    data: { content: content as any } // eslint-disable-line @typescript-eslint/no-explicit-any
  });
  
  revalidatePath(`/notebooks/${notebookId}`);
  return { success: true };
}

export async function shareNotebookAction(notebookId: string, email: string, canEdit: boolean = true) {
  const session = await auth();
  if (!session?.user?.id) return { error: "Unauthorized" };

  const notebook = await prisma.notebook.findUnique({ where: { id: notebookId } });
  if (!notebook) return { error: "Notebook not found" };

  const isSuperAdmin = String(session.user.email || "").toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase();
  const isOwner = notebook.ownerId === session.user.id;
  if (!isOwner && !isSuperAdmin) return { error: "Permission denied" };

  const validated = z.string().email().safeParse(email);
  if (!validated.success) return { error: "Invalid email" };

  const userToShare = await prisma.user.findUnique({ where: { email: validated.data } });
  if (!userToShare) return { error: "User not found" };

  await prisma.permission.upsert({
    where: { notebookId_userId: { notebookId, userId: userToShare.id } },
    update: { canEdit },
    create: { notebookId, userId: userToShare.id, canEdit }
  });

  revalidatePath("/dashboard");
  revalidatePath(`/notebooks/${notebookId}`);
  return { success: true };
}
