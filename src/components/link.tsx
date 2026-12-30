import NextLink from "next/link";
import type { ComponentProps } from "react";

/**
 * A link that loads its page only when somebody presses it. By itself, Next.js loads every page whose link comes on screen, and the
 * free plan counts each of those requests.
 */
export default function Link(props: ComponentProps<typeof NextLink>) {
  return <NextLink prefetch={false} {...props} />;
}
