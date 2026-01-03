import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import Link from "next/link"
import { Plus, Book } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { approveUserAction, createCategoryAction, deleteCategoryAction, renameCategoryAction, setNotebookCategoryAction } from "@/app/actions"
import { shareNotebookAction } from "@/app/actions/notebook-actions"

export const dynamic = "force-dynamic";

const SUPER_ADMIN_EMAIL = "avestanabizadeh@gmail.com";

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  const session = await auth();
  if (!session?.user?.id) return null;

  const isAdmin = session.user.role === 'ADMIN';
  const isSuperAdmin = String(session.user.email || "").toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase();
  const selectedCategory = category || "all";
  const categoryFilter =
    selectedCategory === "all"
      ? {}
      : selectedCategory === "unassigned"
        ? { categoryId: null as null }
        : { categoryId: selectedCategory };

  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  const registeredUsers = isSuperAdmin
    ? await prisma.user.findMany({
        where: { email: { not: null } },
        orderBy: [{ name: "asc" }, { email: "asc" }],
        select: { id: true, name: true, email: true },
      })
    : [];

  const myNotebooks = await prisma.notebook.findMany({
    where: { ownerId: session.user.id, ...categoryFilter },
    orderBy: { updatedAt: 'desc' },
    select: { id: true, title: true, updatedAt: true, categoryId: true },
  });

  const sharedNotebooks = await prisma.notebook.findMany({
    where: {
      OR: [
        { isPublic: true },
        { permissions: { some: { userId: session.user.id } } }
      ],
      ...categoryFilter,
    },
    include: { owner: true },
  });

  const pendingUsers = isAdmin
    ? await prisma.user.findMany({
        where: { approved: false },
        orderBy: { createdAt: "asc" },
        select: { id: true, name: true, email: true, createdAt: true },
      })
    : [];

  return (
    <div className="min-h-screen bg-background">
      <div className="flex flex-col md:flex-row">
        <aside className="w-full md:w-80 shrink-0 border-b md:border-b-0 md:border-r border-border bg-card/50 p-6">
          <div className="text-sm font-bold tracking-tight text-foreground mb-4">Categories</div>

          <div className="space-y-2">
            <Link
              href="/dashboard"
              className={`block rounded-xl px-4 py-3 border ${selectedCategory === "all" ? "border-primary/30 bg-primary/5 text-primary" : "border-border hover:bg-accent"}`}
            >
              All Notebooks
            </Link>
            <Link
              href="/dashboard?category=unassigned"
              className={`block rounded-xl px-4 py-3 border ${selectedCategory === "unassigned" ? "border-primary/30 bg-primary/5 text-primary" : "border-border hover:bg-accent"}`}
            >
              Unassigned
            </Link>
            {categories.map((c) => (
              <div key={c.id} className="space-y-2">
                <Link
                  href={`/dashboard?category=${c.id}`}
                  className={`block rounded-xl px-4 py-3 border ${selectedCategory === c.id ? "border-primary/30 bg-primary/5 text-primary" : "border-border hover:bg-accent"}`}
                >
                  {c.name}
                </Link>
                {isSuperAdmin && selectedCategory === c.id && (
                  <div className="rounded-xl border border-border bg-background/60 p-3 space-y-2">
                    <form
                      action={async (formData) => {
                        "use server";
                        await renameCategoryAction(c.id, formData);
                      }}
                      className="flex gap-2"
                    >
                      <Input name="name" defaultValue={c.name} className="h-9 rounded-xl" />
                      <Button type="submit" size="sm" className="h-9 rounded-xl">
                        Save
                      </Button>
                    </form>
                    <form
                      action={async () => {
                        "use server";
                        await deleteCategoryAction(c.id);
                      }}
                    >
                      <Button type="submit" size="sm" variant="destructive" className="h-9 w-full rounded-xl">
                        Delete
                      </Button>
                    </form>
                  </div>
                )}
              </div>
            ))}
          </div>

          {isSuperAdmin && (
            <div className="mt-8">
              <div className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3">
                Create Category
              </div>
              <form action={createCategoryAction} className="flex gap-2">
                <Input name="name" placeholder="New category" className="h-11 rounded-xl" />
                <Button type="submit" className="h-11 rounded-xl">
                  Add
                </Button>
              </form>
            </div>
          )}
        </aside>

        <main className="flex-1 p-8">
          <header className="flex justify-between items-center mb-12 border-b border-border pb-6">
            <div>
              <h1 className="text-4xl font-bold text-primary tracking-tight">
                {session.user.name}&apos;s Workspace
              </h1>
              <p className="text-muted-foreground mt-2 text-sm font-medium">
                Role: {session.user.role} | Status: {isAdmin ? "Administrator" : "User"}
              </p>
            </div>

            <Button asChild className="h-auto py-3 px-6 text-base rounded-xl shadow-lg shadow-primary/20">
              <Link href="/notebooks/new">
                <Plus className="w-5 h-5 mr-2" /> Create Notebook
              </Link>
            </Button>
          </header>

      {isAdmin && (
        <section className="mb-16">
          <h2 className="text-2xl font-bold text-foreground mb-6">Pending User Approvals</h2>

          {pendingUsers.length === 0 ? (
            <div className="text-muted-foreground font-medium">No pending users.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {pendingUsers.map((user) => (
                <div key={user.id} className="bg-card border border-border rounded-2xl p-6 flex items-center justify-between gap-6">
                  <div className="min-w-0">
                    <div className="text-foreground font-bold truncate">{user.name || "Unnamed User"}</div>
                    <div className="text-muted-foreground text-sm truncate">{user.email || "No email"}</div>
                    <div className="text-muted-foreground/80 text-xs mt-1">
                      Signed up {new Date(user.createdAt).toLocaleString()}
                    </div>
                  </div>

                    <form
                      action={async () => {
                        "use server";
                        await approveUserAction(user.id);
                      }}
                    >
                    <Button type="submit" className="rounded-xl shadow-lg shadow-primary/20">
                      Approve
                    </Button>
                  </form>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      <section className="mb-16">
        <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-2">
          <Book className="w-6 h-6 text-primary" /> My Notebooks
        </h2>
        
        {myNotebooks.length === 0 ? (
          <div className="text-muted-foreground font-medium">No notebooks yet.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            {myNotebooks.map(book => (
              <div key={book.id} className="group relative">
                <div className="aspect-[3/4] bg-primary rounded-r-md shadow-[5px_5px_10px_rgba(0,0,0,0.1)] border-l-8 border-pink-900 p-6 flex flex-col justify-between transition-all group-hover:-translate-y-2 group-hover:rotate-1 relative z-10">
                  <div className="border-b-2 border-pink-800/30 pb-2 mb-4">
                    <Link href={`/notebooks/${book.id}`} className="block">
                      <h3 className="font-display text-xl text-white break-words leading-tight">{book.title}</h3>
                    </Link>
                  </div>
                  {isSuperAdmin && (
                    <form
                      action={async (formData) => {
                        "use server";
                        await setNotebookCategoryAction(book.id, formData);
                      }}
                      className="mt-auto"
                    >
                      <select
                        name="categoryId"
                        defaultValue={book.categoryId || "unassigned"}
                        className="w-full h-9 rounded-xl bg-white/90 border border-pink-200 px-3 text-xs font-semibold text-pink-900"
                      >
                        <option value="unassigned">Unassigned</option>
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                      <div className="mt-2">
                        <Button type="submit" size="sm" className="w-full rounded-xl">
                          Save Category
                        </Button>
                      </div>
                    </form>
                  )}
                  {isSuperAdmin && (
                    <form
                      action={async (formData) => {
                        "use server";
                        const email = String(formData.get("email") || "");
                        const canEdit = formData.get("canEdit") === "on";
                        await shareNotebookAction(book.id, email, canEdit);
                      }}
                      className="mt-3 space-y-2"
                    >
                      <select
                        name="email"
                        className="w-full h-9 rounded-xl bg-white/90 border border-pink-200 px-3 text-xs font-semibold text-pink-900"
                        required
                        defaultValue=""
                      >
                        <option value="" disabled>
                          Select a user
                        </option>
                        {registeredUsers.map((u) =>
                          u.email ? (
                            <option key={u.id} value={u.email}>
                              {u.name ? `${u.name} — ${u.email}` : u.email}
                            </option>
                          ) : null
                        )}
                      </select>
                      <label className="flex items-center gap-2 text-xs font-semibold text-pink-100 select-none">
                        <input
                          type="checkbox"
                          name="canEdit"
                          defaultChecked
                          className="h-4 w-4 accent-pink-600"
                        />
                        Can edit
                      </label>
                      <Button type="submit" size="sm" className="w-full rounded-xl">
                        Grant Access
                      </Button>
                    </form>
                  )}
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <div className="text-pink-100 text-xs font-display uppercase tracking-wider">
                      Edited {new Date(book.updatedAt).toLocaleDateString()}
                    </div>
                    <Link href={`/notebooks/${book.id}`} className="text-white text-xs font-bold underline underline-offset-4">
                      Open
                    </Link>
                  </div>
                </div>
                {/* Book Pages Effect */}
                <div className="absolute top-1 bottom-1 right-[-4px] w-6 bg-white border border-gray-200 rounded-r-sm shadow-md z-0 group-hover:right-[-6px] transition-all"></div>
                <div className="absolute top-2 bottom-2 right-[-8px] w-5 bg-gray-50 border border-gray-200 rounded-r-sm shadow-sm z-[-1] group-hover:right-[-10px] transition-all"></div>
              </div>
            ))}
          </div>
        )}
      </section>
      
      {/* Shared Section */}
      <section>
        <h2 className="text-2xl font-bold text-secondary-foreground mb-6 flex items-center gap-2">
           <span className="text-primary">✦</span> Community Library
        </h2>
        {sharedNotebooks.length === 0 ? (
           <div className="text-muted-foreground font-medium">The library is empty.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
             {sharedNotebooks.map(book => (
               <Link key={book.id} href={`/notebooks/${book.id}`} className="group relative block">
                 <div className="aspect-[3/4] bg-secondary rounded-r-md shadow-md border-l-8 border-pink-800 p-6 flex flex-col justify-between transition-all group-hover:-translate-y-2 relative z-10">
                   <div>
                      <h3 className="font-display text-xl text-secondary-foreground break-words">{book.title}</h3>
                   </div>
                   <div className="text-muted-foreground text-xs font-display">
                     By {book.owner.name}
                   </div>
                 </div>
                 <div className="absolute top-1 bottom-1 right-[-4px] w-6 bg-white border border-gray-200 rounded-r-sm shadow-md z-0"></div>
               </Link>
             ))}
          </div>
        )}
      </section>
        </main>
      </div>
    </div>
  )
}
