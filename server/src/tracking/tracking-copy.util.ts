import { CompanyType, TrackStatus } from '@prisma/client';

const COMPANY_TYPE_LABEL: Record<CompanyType, string> = {
  [CompanyType.FACTORY]: 'Pabrik',
  [CompanyType.DISTRIBUTOR]: 'Distributor',
  [CompanyType.AGENT]: 'Agen',
  [CompanyType.RETAIL]: 'Retail',
  [CompanyType.CONSUMER]: 'Konsumen',
};

const DEFAULT_TITLE: Partial<Record<TrackStatus, string>> = {
  [TrackStatus.FACTORY_DONE]: 'Pengecekkan selesai',
  [TrackStatus.DISTRIBUTOR_ACCEPTED]: 'Barang diterima',
  [TrackStatus.AGENT_ACCEPTED]: 'Barang diterima',
  [TrackStatus.RETAIL_ACCEPTED]: 'Barang diterima',
};

export function resolveTrackingTitleDescription(
  status: TrackStatus,
  company: { name: string; type: CompanyType },
  provided?: { title?: string; description?: string },
): { title: string; description: string } {
  const role = COMPANY_TYPE_LABEL[company.type] ?? company.type;
  const title =
    provided?.title?.trim() ||
    DEFAULT_TITLE[status] ||
    'Pembaruan status';

  const description =
    provided?.description?.trim() ||
    (status === TrackStatus.FACTORY_DONE
      ? `Batch diverifikasi di ${company.name}.`
      : `Barang diterima dan diverifikasi di ${company.name} (${role}).`);

  return { title, description };
}
