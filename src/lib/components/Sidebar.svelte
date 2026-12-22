<script lang="ts">
  // Shell sidebar: design/system/COMPONENTS.md "Sidebar". Groups and order follow design/screens/*.html.
  import { goto } from "$app/navigation";
  import { base } from "$app/paths";
  import { page } from "$app/stores";
  import { createQuery } from "@tanstack/svelte-query";
  import { PUBLIC_BACKEND_URL } from "$env/static/public";
  import {
    LogOut, Users, ShieldCheck, ChartColumn, LayoutDashboard, Settings, Image,
    MessageSquareText, ShoppingBag, Tags, Star, CreditCard, ReceiptText, Armchair, Utensils,
  } from "@lucide/svelte";
  import { derived } from "svelte/store";
  import { sessionStore } from "$lib/stores/sessionStore";
  import { apiFetch } from "$lib/utils/api";
  import { initials } from "$lib/utils/formatters";
  import type { OrderListResponse } from "$lib/types/order";

  export let onNavigate: () => void = () => {};

  type Link = { href: string; label: string; icon: typeof LayoutDashboard; count?: boolean };
  type Group = { title?: string; links: Link[] };

  const restaurantNav: Group[] = [
    { links: [
      { href: "/", label: "Хяналтын самбар", icon: LayoutDashboard },
      { href: "/report", label: "Тайлан", icon: ChartColumn },
      { href: "/orders", label: "Захиалгууд", icon: ShoppingBag, count: true },
      { href: "/seating", label: "Ширээ", icon: Armchair },
    ] },
    { title: "Цэс", links: [
      { href: "/menu", label: "Хоолнууд", icon: Utensils },
      { href: "/menu/categories", label: "Ангилал", icon: Tags },
      { href: "/menu/highlights", label: "Онцлох хоол", icon: Star },
    ] },
    { title: "Маркетинг", links: [
      { href: "/banners", label: "Баннер", icon: Image },
      { href: "/reviews", label: "Үнэлгээ", icon: MessageSquareText },
    ] },
    { title: "Байгууллага", links: [
      { href: "/staff", label: "Ажилтнууд", icon: Users },
      { href: "/settings", label: "Тохиргоо", icon: Settings },
      { href: "/subscription", label: "Багц ба төлбөр", icon: CreditCard },
      { href: "/ebarimt", label: "E-barimt", icon: ReceiptText },
    ] },
  ];

  const adminNav: Group[] = [
    { links: [
      { href: "/", label: "Хяналтын самбар", icon: LayoutDashboard },
      { href: "/report", label: "Тайлан", icon: ChartColumn },
    ] },
    { title: "Платформ", links: [
      { href: "/restaurants", label: "Ресторанууд", icon: ShieldCheck },
      { href: "/users", label: "Хэрэглэгчид", icon: Users },
      { href: "/default-categories", label: "Үндсэн ангилал", icon: Tags },
    ] },
    { title: "Маркетинг", links: [
      { href: "/restaurant-highlights", label: "Онцлох ресторан", icon: Star },
      { href: "/banner-highlights", label: "Баннер", icon: Image },
      { href: "/reviews", label: "Үнэлгээ", icon: MessageSquareText },
    ] },
    { title: "Санхүү", links: [
      { href: "/ebarimt-monitor", label: "E-barimt хяналт", icon: ReceiptText },
    ] },
  ];

  $: user = $sessionStore.user;
  $: isAdmin = user?.role_name === "admin";
  $: nav = isAdmin ? adminNav : user?.role_name === "restaurant" ? restaurantNav : [];
  $: allHrefs = nav.flatMap((g) => g.links.map((l) => l.href));

  // Longest matching href wins, so /menu/categories doesn't also light up /menu.
  function isCurrent(href: string, path: string) {
    const rel = path.slice(base.length) || "/";
    const matches = allHrefs.filter((h) => (h === "/" ? rel === "/" : rel === h || rel.startsWith(h + "/")));
    return matches.sort((a, b) => b.length - a.length)[0] === href;
  }

  const newOrders = createQuery(
    derived(sessionStore, (s) => ({
      queryKey: ["orders", "new-count"],
      queryFn: () =>
        apiFetch<OrderListResponse>(`${PUBLIC_BACKEND_URL}/api/order/?order_status=PREPARING&page_size=1`),
      enabled: s.user?.role_name === "restaurant",
      refetchInterval: 60_000,
    })),
  );
  $: newCount = $newOrders.data?.count ?? 0;

  const handleLogout = async () => {
    await fetch("/logout", { method: "POST" });
    sessionStore.set({ user: null });
    goto(`${base}/login`);
  };

  $: displayName = user?.restaurant?.name || (isAdmin ? "Tomah" : "Ресторан");
  $: personName = [user?.first_name, user?.last_name].filter(Boolean).join(" ") || user?.name || user?.email || "";
</script>

<nav class="q-sidebar" aria-label="Үндсэн цэс">
  <div class="q-brand">
    {#if user?.restaurant?.logo}
      <img src={user.restaurant.logo} alt="" class="q-brand__mark object-cover" />
    {:else}
      <span class="q-brand__mark" aria-hidden="true">{initials(displayName)}</span>
    {/if}
    <div class="min-w-0">
      <b class="truncate">{displayName}</b>
      <small>{isAdmin ? "Tomah · Платформ" : "Tomah · Ресторан"}</small>
    </div>
  </div>

  {#each nav as group}
    {#if group.title}<div class="q-nav__section">{group.title}</div>{/if}
    {#each group.links as link}
      <a
        class="q-nav__item"
        href="{base}{link.href}"
        aria-current={isCurrent(link.href, $page.url.pathname) ? "page" : undefined}
        on:click={onNavigate}
      >
        <svelte:component this={link.icon} size={20} strokeWidth={1.75} aria-hidden="true" />
        {link.label}
        {#if link.count && newCount > 0}
          <span class="q-count" aria-label="{newCount} шинэ">{newCount}</span>
        {/if}
      </a>
    {/each}
  {/each}

  <div class="q-nav__foot flex items-center gap-3 px-2 pt-3">
    <span class="q-avatar" aria-hidden="true">{initials(personName)}</span>
    <div class="flex-1 min-w-0">
      <b class="block truncate text-sm leading-5">{personName}</b>
      <small class="block text-[13px] leading-[18px] text-ink-subtle">{isAdmin ? "Платформ админ" : "Эзэмшигч"}</small>
    </div>
    <button class="q-btn q-btn--ghost q-btn--icon q-btn--sm" type="button" aria-label="Гарах" title="Гарах" on:click={handleLogout}>
      <LogOut size={20} strokeWidth={1.75} />
    </button>
  </div>
</nav>
