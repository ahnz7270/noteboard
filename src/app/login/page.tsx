'use client'

import { useActionState, useState } from "react"
import { loginAction, registerAction } from "@/app/actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false)

  const [loginState, loginFormAction] = useActionState(loginAction, undefined)
  const [registerState, registerFormAction] = useActionState(registerAction, undefined)

  const state = isRegister ? registerState : loginState
  const formAction = isRegister ? registerFormAction : loginFormAction

  return (
    <div className="min-h-screen bg-background p-6 flex items-center justify-center">
      <Card className="w-full max-w-md rounded-3xl border border-border shadow-2xl overflow-hidden">
        <CardHeader className="bg-muted/30">
          <CardTitle className="text-3xl font-bold tracking-tight">
            {isRegister ? "Register" : "Sign In"}
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-8">
          <form action={formAction} className="space-y-6">
            {isRegister && (
              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm font-semibold">
                  Full Name
                </Label>
                <Input id="name" name="name" required placeholder="Full Name" className="h-12 rounded-xl" />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-semibold">
                Email
              </Label>
              <Input
                id="email"
                name="email"
                type="email"
                required
                placeholder="name@blackbird.com"
                className="h-12 rounded-xl"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-semibold">
                Password
              </Label>
              <Input
                id="password"
                name="password"
                type="password"
                required
                placeholder="password"
                className="h-12 rounded-xl"
              />
            </div>

            {state?.error && (
              <div className="p-4 bg-destructive/10 border border-destructive/20 text-destructive rounded-xl font-medium">
                {state.error}
              </div>
            )}

            <Button type="submit" className="h-12 w-full rounded-xl text-base font-bold">
              {isRegister ? "Register" : "Sign In"}
            </Button>
          </form>

          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={() => setIsRegister((v) => !v)}
              className="text-sm font-semibold text-primary hover:underline"
            >
              {isRegister ? "Already have an account? Sign In" : "Need a workspace account? Register"}
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

