'use client'

import { createNotebookAction } from "@/app/actions/notebook-actions";
import { useActionState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useFormStatus } from "react-dom";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button disabled={pending} className="h-auto py-3 px-8 text-lg w-full md:w-auto rounded-xl shadow-lg shadow-primary/20">
      {pending ? "Creating..." : "Create Notebook"}
    </Button>
  );
}

export default function NewNotebookPage() {
  const [state, action] = useActionState(createNotebookAction, undefined);

  return (
    <div className="min-h-screen bg-background p-8 flex flex-col items-center justify-center">
      <div className="w-full max-w-2xl">
        <Button asChild variant="ghost" className="mb-8 text-muted-foreground hover:text-primary">
          <Link href="/dashboard">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Workspace
          </Link>
        </Button>
        
        <Card className="border border-border shadow-2xl rounded-3xl overflow-hidden">
          <CardHeader className="bg-muted/30 pb-8">
            <CardTitle className="text-3xl font-bold tracking-tight">Create New Notebook</CardTitle>
          </CardHeader>
          <CardContent className="pt-8">
            <form action={action} className="space-y-8">
              <div className="space-y-3">
                <Label className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">Notebook Title</Label>
                <Input name="title" required className="h-14 bg-muted/50 border-border focus-visible:ring-primary text-xl rounded-xl" placeholder="Strategic Planning 2026..." />
              </div>
              
              <div className="flex items-center gap-3 p-4 bg-muted/30 rounded-2xl border border-border">
                <input type="checkbox" name="isPublic" id="isPublic" className="w-5 h-5 accent-primary cursor-pointer rounded" />
                <div className="grid gap-1.5 leading-none">
                  <Label htmlFor="isPublic" className="font-semibold cursor-pointer">Public Access</Label>
                  <p className="text-sm text-muted-foreground">Allow all Blackbird members to view this notebook.</p>
                </div>
              </div>

              {state?.error && (
                <div className="p-4 bg-destructive/10 border border-destructive/20 text-destructive rounded-xl font-medium">
                  {state.error}
                </div>
              )}

              <div className="flex justify-end pt-4">
                <SubmitButton />
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
