import Link from "next/link";
import { PublicTop } from "@/app/components/PublicTop";

export default function NotFound() {
  return (
    <PublicTop
      title="Page not found"
      lead="There is nothing at this address. The page may have moved, or the link may be broken."
    >
      <Link href="/" className="btn btn-primary">
        Go to the home page
      </Link>
      <Link href="/council-bodies" className="link">
        Governance
      </Link>
    </PublicTop>
  );
}
