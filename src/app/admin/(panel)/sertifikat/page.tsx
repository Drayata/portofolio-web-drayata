import type { Metadata } from "next";
import { CertificateManager } from "@/components/admin/certificate-manager";
import { PageHead } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { getAdminCertifications, getAdminSettings } from "@/lib/content";

export const metadata: Metadata = { title: "Sertifikat" };

export default async function CertificatesPage({ searchParams }: { searchParams: Promise<{ id?: string | string[] }> }) {
  await requireAdmin();
  const [{ id }, certificates, settings] = await Promise.all([searchParams, getAdminCertifications(), getAdminSettings()]);
  return (
    <>
      <PageHead title="Sertifikat," accent="yang benar-benar kamu punya." />
      <CertificateManager certificates={certificates} hide={settings.hideIncompleteCertifications} selectedId={typeof id === "string" ? id : undefined} />
    </>
  );
}
