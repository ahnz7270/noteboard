'use server'

import { signIn, auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"
import { AuthError } from "next-auth"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"

const SUPER_ADMIN_EMAIL = "avestanabizadeh@gmail.com";
const basePathFromEnv = (process.env.NEXT_PUBLIC_BASE_PATH || "").trim();
const basePath = basePathFromEnv === "/" ? "" : basePathFromEnv.replace(/\/+$/, "");

const RegisterSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
});

export async function registerAction(prevState: { error?: string; success?: boolean } | undefined, formData: FormData) {
  const validatedFields = RegisterSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!validatedFields.success) {
    return { error: "Invalid fields" };
  }

  const { email, password, name } = validatedFields.data;
  const normalizedEmail = email.toLowerCase();
  const superAdminEmail = SUPER_ADMIN_EMAIL.toLowerCase();

  try {
    const existingUser = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existingUser) return { error: "Email already exists" };

    const hashedPassword = await bcrypt.hash(password, 10);

    const count = await prisma.user.count();
    if (count === 0 && normalizedEmail !== superAdminEmail) {
      return { error: "First account must be the super admin email." };
    }

    const isSuperAdmin = normalizedEmail === superAdminEmail;
    const isAdmin = isSuperAdmin || count === 0;

    await prisma.user.create({
      data: {
        name,
        email: normalizedEmail,
        password: hashedPassword,
        role: isAdmin ? "ADMIN" : "USER",
        approved: isAdmin,
      },
    });

    return { success: true };
  } catch (err) {
    console.error(err);
    return { error: "Database error" };
  }
}

export async function loginAction(prevState: { error?: string; success?: boolean } | undefined, formData: FormData) {
  try {
    const email = String(formData.get("email") || "").toLowerCase();
    const password = String(formData.get("password") || "");
    await signIn("credentials", { email, password, redirectTo: `${basePath || ""}/dashboard` });
    return { success: true };
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case "CredentialsSignin":
          return { error: "Invalid credentials." };
        case "CallbackRouteError":
           return { error: "Account not approved or invalid." };
        default:
          return { error: "Something went wrong." };
      }
    }
    throw error;
  }
}

export async function approveUserAction(userId: string) {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "ADMIN") return { error: "Unauthorized" };

  try {
    await prisma.user.update({
      where: { id: userId },
      data: { approved: true },
    });
    return { success: true };
  } catch {
    return { error: "Failed to approve user" };
  }
}

export async function createCategoryAction(formData: FormData) {
  const session = await auth();
  const email = String(session?.user?.email || "").toLowerCase();
  if (!session?.user?.id || email !== SUPER_ADMIN_EMAIL.toLowerCase()) return;

  const name = String(formData.get("name") || "").trim();
  if (!name) return;

  const category = await prisma.category.create({
    data: { name },
    select: { id: true },
  });

  revalidatePath("/dashboard");
  redirect(`/dashboard?category=${category.id}`);
}

export async function renameCategoryAction(categoryId: string, formData: FormData) {
  const session = await auth();
  const email = String(session?.user?.email || "").toLowerCase();
  if (!session?.user?.id || email !== SUPER_ADMIN_EMAIL.toLowerCase()) return;

  const name = String(formData.get("name") || "").trim();
  if (!name) return;

  await prisma.category.update({
    where: { id: categoryId },
    data: { name },
  });

  revalidatePath("/dashboard");
  redirect(`/dashboard?category=${categoryId}`);
}

export async function deleteCategoryAction(categoryId: string) {
  const session = await auth();
  const email = String(session?.user?.email || "").toLowerCase();
  if (!session?.user?.id || email !== SUPER_ADMIN_EMAIL.toLowerCase()) return;

  await prisma.category.delete({
    where: { id: categoryId },
  });

  revalidatePath("/dashboard");
  redirect("/dashboard");
}

export async function setNotebookCategoryAction(notebookId: string, formData: FormData) {
  const session = await auth();
  const email = String(session?.user?.email || "").toLowerCase();
  if (!session?.user?.id || email !== SUPER_ADMIN_EMAIL.toLowerCase()) return;

  const raw = String(formData.get("categoryId") || "");
  const categoryId = raw === "unassigned" || raw === "" ? null : raw;

  await prisma.notebook.update({
    where: { id: notebookId },
    data: { categoryId },
  });

  revalidatePath("/dashboard");
}
