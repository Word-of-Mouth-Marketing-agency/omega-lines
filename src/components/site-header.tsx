import type { Locale } from "@/i18n/routing";
import { getContactInformation, getHeaderNavigation, getSocialLinks } from "@/lib/cms";
import { productCategories, products } from "@/data/products";
import { localizedNav } from "@/lib/labels";
import { SiteHeaderClient } from "./site-header-client";

type HeaderGlobal = {
  items?: Array<{
    label?: string | null;
    href?: string | null;
  }> | null;
};

type ContactGlobal = {
  telephoneNumbers?: Array<{ number?: string | null }> | null;
  cellNumbers?: Array<{ number?: string | null }> | null;
  emailAddresses?: Array<{ email?: string | null }> | null;
  address?: string | null;
};

type SocialLinksGlobal = {
  links?: Array<{
    label?: string | null;
    url?: string | null;
  }> | null;
};

export async function SiteHeader({ locale }: { locale: Locale }) {
  const [navigation, contact, social] = await Promise.all([
    getHeaderNavigation(locale) as Promise<HeaderGlobal | null>,
    getContactInformation(locale) as Promise<ContactGlobal | null>,
    getSocialLinks(locale) as Promise<SocialLinksGlobal | null>,
  ]);

  const navItems =
    navigation?.items?.length
      ? navigation.items
          .filter((item) => item.label && item.href)
          .map((item) => ({ href: item.href as string, label: item.label as string }))
      : localizedNav(locale).map((item) => ({
          href: item.href,
          label: item.label,
        }));

  const socialLinks =
    social?.links?.filter((item) => item.label && item.url).map((item) => ({
      label: item.label as string,
      url: item.url as string,
    })) ?? [];

  const productsByCategory = productCategories.map((category) => ({
    categorySlug: category.toLowerCase().replaceAll(" ", "-"),
    name: category,
    products: products
      .filter((p) => p.category === category)
      .map((p) => ({ slug: p.slug, name: p.name })),
  }));

  return (
    <SiteHeaderClient
      locale={locale}
      navItems={navItems}
      productsByCategory={productsByCategory}
      contact={{
        email: contact?.emailAddresses?.[0]?.email ?? "info@omegalineegypt.com",
        phone: contact?.telephoneNumbers?.[0]?.number ?? contact?.cellNumbers?.[0]?.number ?? "+20 111 550 8545",
        location: contact?.address ?? "16 Rabaa Investment Buildings, Nozha St., Nasr City, Cairo – Egypt",
      }}
      socialLinks={socialLinks}
    />
  );
}
