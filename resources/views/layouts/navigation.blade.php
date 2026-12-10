<nav x-data="{ open: false }" class="bg-white border-b border-slate-200">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between h-16">
            <div class="flex">
                <div class="shrink-0 flex items-center">
                    <a href="{{ route('dashboard') }}" class="flex items-center gap-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2 rounded-lg">
                        <span class="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-700 text-white" aria-hidden="true">
                            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M12 5v14M5 12h14" stroke-linecap="round" />
                            </svg>
                        </span>
                        <span class="font-bold text-base tracking-tight text-slate-900">{{ config('app.name', 'Klinik Fisioterapi') }}</span>
                    </a>
                </div>

                <div class="hidden space-x-6 sm:-my-px sm:ms-8 sm:flex">
                    <x-nav-link :href="route('dashboard')" :active="request()->routeIs('dashboard')">
                        Beranda
                    </x-nav-link>
                    <x-nav-link :href="route('jadwal.index')" :active="request()->routeIs('jadwal.*')">
                        Jadwal
                    </x-nav-link>
                    <x-nav-link :href="route('validasi.index')" :active="request()->routeIs('validasi.*')">
                        Validasi Tiket
                    </x-nav-link>
                    <x-nav-link :href="route('pasien.index')" :active="request()->routeIs('pasien.*')">
                        Pasien
                    </x-nav-link>
                    <x-nav-link :href="route('terapis.index')" :active="request()->routeIs('terapis.*')">
                        Terapis
                    </x-nav-link>
                    <x-nav-link :href="route('layanan.index')" :active="request()->routeIs('layanan.*')">
                        Layanan
                    </x-nav-link>
                </div>
            </div>

            <div class="hidden sm:flex sm:items-center sm:ms-6">
                <x-dropdown align="right" width="48">
                    <x-slot name="trigger">
                        <button type="button" class="inline-flex items-center min-h-[40px] px-3 py-2 border border-slate-200 text-sm font-medium rounded-lg text-slate-700 bg-white hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:ring-offset-2 transition ease-in-out duration-150">
                            <span class="mr-2">{{ Auth::user()->name }}</span>
                            <span class="inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-900 border border-emerald-200 uppercase">
                                {{ Auth::user()->role }}
                            </span>
                            <svg class="ms-1.5 fill-current h-4 w-4 text-slate-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" aria-hidden="true">
                                <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd" />
                            </svg>
                        </button>
                    </x-slot>

                    <x-slot name="content">
                        <x-dropdown-link :href="route('profile.edit')">
                            Profil Akun
                        </x-dropdown-link>

                        <form method="POST" action="{{ route('logout') }}">
                            @csrf
                            <x-dropdown-link :href="route('logout')"
                                    onclick="event.preventDefault(); this.closest('form').submit();">
                                Keluar
                            </x-dropdown-link>
                        </form>
                    </x-slot>
                </x-dropdown>
            </div>

            <div class="-me-2 flex items-center sm:hidden">
                <button type="button" @click="open = ! open" aria-label="Buka menu navigasi" class="inline-flex items-center justify-center min-w-[44px] min-h-[44px] p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-700 transition duration-150 ease-in-out">
                    <svg class="h-6 w-6" stroke="currentColor" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                        <path :class="{'hidden': open, 'inline-flex': ! open }" class="inline-flex" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
                        <path :class="{'hidden': ! open, 'inline-flex': open }" class="hidden" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>
        </div>
    </div>

    <div :class="{'block': open, 'hidden': ! open}" class="hidden sm:hidden border-t border-slate-200 bg-white">
        <div class="pt-2 pb-3 space-y-1">
            <x-responsive-nav-link :href="route('dashboard')" :active="request()->routeIs('dashboard')">
                Beranda
            </x-responsive-nav-link>
            <x-responsive-nav-link :href="route('jadwal.index')" :active="request()->routeIs('jadwal.*')">
                Jadwal
            </x-responsive-nav-link>
            <x-responsive-nav-link :href="route('validasi.index')" :active="request()->routeIs('validasi.*')">
                Validasi Tiket
            </x-responsive-nav-link>
            <x-responsive-nav-link :href="route('pasien.index')" :active="request()->routeIs('pasien.*')">
                Pasien
            </x-responsive-nav-link>
            <x-responsive-nav-link :href="route('terapis.index')" :active="request()->routeIs('terapis.*')">
                Terapis
            </x-responsive-nav-link>
            <x-responsive-nav-link :href="route('layanan.index')" :active="request()->routeIs('layanan.*')">
                Layanan
            </x-responsive-nav-link>
        </div>

        <div class="pt-4 pb-3 border-t border-slate-200">
            <div class="px-4 flex items-center justify-between">
                <div>
                    <div class="font-semibold text-base text-slate-900">{{ Auth::user()->name }}</div>
                    <div class="font-normal text-sm text-slate-600">{{ Auth::user()->email }}</div>
                </div>
                <span class="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-900 border border-emerald-200 uppercase">
                    {{ Auth::user()->role }}
                </span>
            </div>

            <div class="mt-3 space-y-1">
                <x-responsive-nav-link :href="route('profile.edit')">
                    Profil Akun
                </x-responsive-nav-link>

                <form method="POST" action="{{ route('logout') }}">
                    @csrf
                    <x-responsive-nav-link :href="route('logout')"
                            onclick="event.preventDefault(); this.closest('form').submit();">
                        Keluar
                    </x-responsive-nav-link>
                </form>
            </div>
        </div>
    </div>
</nav>
