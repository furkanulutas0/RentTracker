"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"

import { LoginForm } from "@/components/auth/login-form"

export default function LoginPage() {
  const router = useRouter()
  return (
    <div className="container relative grid h-screen flex-col items-center justify-center lg:max-w-none lg:grid-cols-2 lg:px-0">
      {/* Left side - Login Form */}
      <div className="relative hidden h-full flex-col bg-muted p-10 text-white lg:flex dark:border-r">
        <div className="absolute inset-0 bg-gradient-to-b from-blue-600 to-blue-800" />
        <div className="relative z-20 flex items-center text-lg font-medium">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="mr-2 h-6 w-6"
          >
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9,22 9,12 15,12 15,22" />
          </svg>
          KiraTakip
        </div>
        <div className="relative z-20 mt-auto">
          <blockquote className="space-y-2">
            <p className="text-lg">
              "KiraTakip ile emlak portföyünüzü kolayca yönetin, kira ödemelerini takip edin ve kiracılarınızla iletişim kurun."
            </p>
            <footer className="text-sm opacity-80">Emlak Yönetim Sistemi</footer>
          </blockquote>
        </div>
      </div>

      {/* Right side - Login Content */}
      <div className="lg:p-8">
        <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px]">
          <div className="flex flex-col space-y-2 text-center">
            <h1 className="text-2xl font-semibold tracking-tight">
              Hesabınıza giriş yapın
            </h1>
            <p className="text-sm text-muted-foreground">
              Email adresiniz ve şifrenizle giriş yapın
            </p>
          </div>

          <LoginForm 
            onSuccess={() => {
              // Redirect will be handled by middleware or auth guard
              router.push("/dashboard")
            }}
          />

          <div className="text-center text-sm text-muted-foreground">
            <p>
              Hesabınız yok mu?{" "}
              <Link 
                href="/contact" 
                className="underline underline-offset-4 hover:text-primary"
              >
                Yöneticinize başvurun
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
