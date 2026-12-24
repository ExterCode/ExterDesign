import raw from "../../.generated/site-data.json";

export const site: any = raw;

export function findPage(route: string): any {
  return site.pages.find((page: any) => page.route === route);
}

export function assetHref(relative: string): string {
  return `/${site.assetPrefix}/${relative}`;
}
