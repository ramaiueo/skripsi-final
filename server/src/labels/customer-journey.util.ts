import { CompanyType, QcChecklist, TrackStatus } from '@prisma/client';

export function buildQcConditionNote(qc: QcChecklist): string {
  const parts = [
    `Berat ${qc.weightOk ? 'sesuai' : 'tidak sesuai'}`,
    `Segel ${qc.sealOk ? 'aman' : 'tidak aman'}`,
    `Label ${qc.labelOk ? 'benar' : 'tidak benar'}`,
  ];
  if (qc.notes?.trim()) {
    parts.push(qc.notes.trim());
  }
  return parts.join(' · ');
}

export function getTrackingStageLabel(
  status: TrackStatus,
  companyType: CompanyType,
): string {
  const role = COMPANY_TYPE_LABEL[companyType] ?? companyType;
  switch (status) {
    case TrackStatus.FACTORY_DONE:
      return `Produksi di ${role}`;
    case TrackStatus.DISTRIBUTOR_ACCEPTED:
      return `Diterima ${role}`;
    case TrackStatus.AGENT_ACCEPTED:
      return `Diterima ${role}`;
    case TrackStatus.RETAIL_ACCEPTED:
      return `Diterima ${role}`;
    case TrackStatus.PURCHASED_BY_CUSTOMER:
      return 'Dibeli konsumen';
    case TrackStatus.RETURN_INITIATED:
      return 'Pengajuan return';
    case TrackStatus.RETURN_FORWARDED:
      return 'Return dalam perjalanan';
    case TrackStatus.RETURN_COMPLETED:
      return 'Return selesai';
    case TrackStatus.RETURN_REJECTED:
      return 'Return ditolak';
    default:
      return `Perjalanan di ${role}`;
  }
}

const COMPANY_TYPE_LABEL: Record<CompanyType, string> = {
  [CompanyType.FACTORY]: 'Pabrik',
  [CompanyType.DISTRIBUTOR]: 'Distributor',
  [CompanyType.AGENT]: 'Agen',
  [CompanyType.RETAIL]: 'Retail',
  [CompanyType.CONSUMER]: 'Konsumen',
};
