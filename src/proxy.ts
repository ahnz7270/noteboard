import { auth } from "@/auth"
 
export default auth((req) => {
  const isLoggedIn = !!req.auth
  const { nextUrl } = req
  const basePath = nextUrl.basePath || ""
  const pathname = nextUrl.pathname

  if (
    pathname.startsWith(`${basePath}/api`) ||
    pathname.startsWith(`${basePath}/_next`) ||
    pathname === `${basePath}/favicon.ico` ||
    pathname === `${basePath}/manifest.webmanifest`
  ) {
    return
  }
  
  // Protect dashboard and notebooks routes
  const isProtected = pathname.startsWith(`${basePath}/dashboard`) || pathname.startsWith(`${basePath}/notebooks`)
  
  if (isProtected && !isLoggedIn) {
    return Response.redirect(new URL(`${basePath}/login`, nextUrl))
  }
  
  return
})
 
export const config = {
  matcher: ["/:path*"],
}
