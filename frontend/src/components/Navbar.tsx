// src/components/Navbar.tsx
'use client'

import { useState, useEffect  } from 'react'
import Image from 'next/image'
import Link from 'next/link'

import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabaseClient'


import { Button } from '@/components/ui/button'

import {
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuItem,
} from '@/components/ui/dropdown-menu'

import { Menu, X, ChevronDown } from 'lucide-react'
import { AuthModal } from '@/components/auth/AuthModal'

type Section = {
    name: string
    href?: string
    children?: { name: string; href: string }[]
  }
  
  const sections: Section[] = [
    { name: 'Book Now', href: '/#BookNow' },
    { name: 'About', href: '/#About' },
    { name: 'Locations', href: '/#Locations' },
    { name: 'Pricing', href: '/#Pricing' },
    {
      name: 'Co-Infos',
      children: [
        { name: 'Co-Working Solutions', href: '/cowork' },
        { name: 'Co-Tutoring Solutions', href: '/colearn' },
        { name: 'Co-Students Solutions', href: '/costudy' },
      ],
    },
    {
      name: 'More',
      children: [
        { name: 'Why Us', href: '/#WhyUs' },
        { name: 'Booking Guide', href: '/#BookingGuide' },
        { name: 'Feedback', href: '/#Feedback' },
        { name: 'FAQ', href: '/#FAQ' },
      ],
    },
    { name: 'Contact Us', href: '/#ContactUs' },
  ]

export default function Navbar() {
    const router = useRouter()
    const [mobileOpen, setMobileOpen] = useState(false)
    const [showAuthModal, setShowAuthModal] = useState(false)
    const [authModalTab, setAuthModalTab] = useState<'login' | 'signup'>('login')

    const [user, setUser] = useState<any>(null)      // will hold the Supabase user
    const [avatarUrl, setAvatarUrl] = useState<string>('/profilepic/default-avatar.png')

    // 1) Load user on mount
  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        setUser(user)
        // if you store an avatar URL in user_metadata:
        const url = (user.user_metadata as any)?.avatar_url
        if (url) setAvatarUrl(url)
      }
    })

    // 2) Listen for login/logout events
    const { data: sub } = supabase.auth.onAuthStateChange((_, session) => {
      const u = session?.user ?? null
      setUser(u)
      const url = (u?.user_metadata as any)?.avatar_url
      setAvatarUrl(url || '/profilepic/default-avatar.png')
    })
    return () => { sub.subscription.unsubscribe() }
  }, [])

    // Handlers to open auth modal
  const handleLoginClick = () => {
    setAuthModalTab('login')
    setShowAuthModal(true)
  }

  const handleSignupClick = () => {
    setAuthModalTab('signup')
    setShowAuthModal(true)
  }
   // Logout
  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/')
  }

  return (
    <>
    {/* NavBar */}
    <nav className="fixed top-0 left-0 right-0 bg-[#efefe7]/80 backdrop-blur z-50">
    <div className="container mx-auto max-w-7xl px-6 flex items-center justify-between py-4">
        {/* logo + description */}
        <div className="flex-shrink-0 flex flex-col items-start">
        <Link href="/" className="flex-shrink-0 flex flex-col items-start hover:opacity-80 transition-opacity">
        <Image
            src='/mock_img/logo5.png' 
            alt="MyProductiveSpace logo"
            width={150}
            height={20}
            priority
        />
        <span className="mt-1 text-sm text-gray-600">
            co-work • co-learn • co-study
        </span>
        </Link>
    </div>
        {/* Desktop links */}
        <div className="hidden md:flex items-center space-x-6">
          {sections.map((sec) =>
            sec.children ? (
              <DropdownMenu key={sec.name}>
                <DropdownMenuTrigger className="flex items-center hover:underline">
                  {sec.name}
                  <ChevronDown className="ml-1 h-4 w-4" />
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  {sec.children.map((child) => (
                    <DropdownMenuItem key={child.name} asChild>
                      <a href={child.href}>{child.name}</a>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <a
                key={sec.name}
                href={sec.href}
                className="hover:underline capitalize"
              >
                {sec.name}
              </a>
            )
          )}
        </div>


        {/* Auth / Profile */}
        {/* Desktop buttons */}
        <div className="hidden md:flex items-center space-x-4">
          {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Image
                    src={avatarUrl}
                    alt="Profile"
                    width={32}
                    height={32}
                    className="rounded-full cursor-pointer"
                  />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem asChild>
                    <Link href="/dashboard">Dashboard</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleLogout}>
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <>
          <Button variant="ghost" onClick={handleLoginClick}>Login</Button>
          <Button 
            className="text-white hover:bg-orange-500 hover:text-white transition-colors duration-200"
            onClick={handleSignupClick}
          >
            Sign Up
          </Button>
          </>)}
        </div>

        {/* Mobile hamburger menu button */}
        <button
          className="md:hidden p-2"
          onClick={() => setMobileOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile menu panel */}
      {mobileOpen && (
        <div className="md:hidden bg-[#efefe7]/90 backdrop-blur">
          <div className="px-6 pb-4 space-y-2">
            {sections.map((sec) =>
              sec.children ? (
                <div key={sec.name}>
                  <div className="flex items-center justify-between py-2">
                    <span className="font-semibold">{sec.name}</span>
                    <ChevronDown className="h-4 w-4" />
                  </div>
                  <div className="pl-4">
                    {sec.children.map((child) => (
                      <a
                        key={child.name}
                        href={child.href}
                        className="block py-1 hover:underline"
                      >
                        {child.name}
                      </a>
                    ))}
                  </div>
                </div>
              ) : (
                <a
                  key={sec.name}
                  href={sec.href}
                  className="block py-2 hover:underline"
                >
                  {sec.name}
                </a>
              )
            )}
            <div className="pt-2 border-t border-gray-200 flex space-x-4">
               {user ? (
                  <>
                    <Button variant="ghost" className="flex-1" onClick={() => router.push('/dashboard')}>
                      Dashboard
                    </Button>
                    <Button variant="ghost" className="flex-1" onClick={handleLogout}>
                      Logout
                    </Button>
                  </>
                ) : (
                  <>
              <Button variant="ghost" className="flex-1" onClick={handleLoginClick}>
                Login
              </Button>
              <Button 
                className="flex-1 text-white hover:bg-orange-500 hover:text-white transition-colors duration-200"
                onClick={handleSignupClick}
              >
                Sign Up
              </Button>
              </>
                )}
            </div>
          </div>
        </div>
      )}
    </nav>

    {/* Auth Modal */}
    <AuthModal
      isOpen={showAuthModal}
      onClose={() => setShowAuthModal(false)}
      defaultTab={authModalTab}
    />
    </>
  )
}