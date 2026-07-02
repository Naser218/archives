import { notFound } from "next/navigation";
import Link from "next/link";
import { FileSignature, Building2, User as UserIcon, FileText, PenLine } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { canApproveContracts } from "@/lib/roles";
import { Card, CardHeader } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/utils";
import { WorkflowStepper } from "@/components/contracts/WorkflowStepper";
import { SignaturePad } from "./SignaturePad";
import {
  SendForLegalReviewButton,
  LegalReviewDecision,
  ManagementApprovalDecision,
  RenewalReminderButton,
  MarkExpiredButton,
  ArchiveContractButton,
} from "./WorkflowActions";

export default async function ContractDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [contract, user, { dict }] = await Promise.all([
    prisma.contract.findUnique({
      where: { id },
      include: {
        customer: true,
        owner: true,
        approvals: { include: { approver: true }, orderBy: { createdAt: "asc" } },
        documents: true,
      },
    }),
    getCurrentUser(),
    getDictionary(),
  ]);

  if (!contract) notFound();
  const t = dict.contractDetail;

  const canDecide = user && canApproveContracts(user.role);
  const legalStep = contract.approvals.find((a) => a.step === "LEGAL_REVIEW" && a.status === "PENDING");
  const mgmtStep = contract.approvals.find((a) => a.step === "MANAGEMENT_APPROVAL" && a.status === "PENDING");
  const now = new Date();
  const isExpiringSoon = contract.endDate && contract.status === "ACTIVE" && new Date(contract.endDate).getTime() - now.getTime() < 30 * 86400000;

  return (
    <div className="space-y-5 animate-fade-in">
      <Card className="p-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-6">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center shrink-0">
              <FileSignature className="w-7 h-7 text-[#2563EB]" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl font-bold text-[var(--text-primary)]">{contract.title}</h1>
                <StatusBadge status={contract.status} dict={dict} />
              </div>
              <p className="text-sm text-[var(--text-secondary)] mt-1">{contract.number} · {formatCurrency(contract.value, contract.currency)}</p>
              <p className="text-xs text-[var(--text-secondary)] mt-1">{formatDate(contract.startDate)} — {formatDate(contract.endDate)}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            {contract.status === "DRAFT" && <SendForLegalReviewButton contractId={contract.id} dict={dict} />}
            {contract.status === "ACTIVE" && isExpiringSoon && <RenewalReminderButton contractId={contract.id} dict={dict} />}
            {contract.status === "RENEWAL_REMINDER" && <MarkExpiredButton contractId={contract.id} dict={dict} />}
            {(contract.status === "EXPIRED" || contract.status === "ACTIVE") && <ArchiveContractButton contractId={contract.id} dict={dict} />}
          </div>
        </div>
        <WorkflowStepper status={contract.status} dict={dict} />
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
          {contract.status === "LEGAL_REVIEW" && legalStep && canDecide && (
            <Card className="p-5">
              <h4 className="text-sm font-semibold text-[var(--text-primary)] mb-3">{t.legalReviewDecision}</h4>
              <LegalReviewDecision contractId={contract.id} approvalId={legalStep.id} dict={dict} />
            </Card>
          )}
          {contract.status === "MANAGEMENT_APPROVAL" && mgmtStep && canDecide && (
            <Card className="p-5">
              <h4 className="text-sm font-semibold text-[var(--text-primary)] mb-3">{t.managementApprovalDecision}</h4>
              <ManagementApprovalDecision contractId={contract.id} approvalId={mgmtStep.id} dict={dict} />
            </Card>
          )}
          {contract.status === "SIGNATURE" && (
            <Card className="p-5">
              <h4 className="text-sm font-semibold text-[var(--text-primary)] mb-3 flex items-center gap-2">
                <PenLine className="w-4 h-4 text-[#2563EB]" /> {t.electronicSignature}
              </h4>
              <SignaturePad contractId={contract.id} dict={dict} />
            </Card>
          )}
          {(contract.status === "ACTIVE" || contract.status === "RENEWAL_REMINDER" || contract.status === "EXPIRED") && contract.signedByName && (
            <Card className="p-5">
              <h4 className="text-sm font-semibold text-[var(--text-primary)] mb-3">{t.signature}</h4>
              <div className="flex items-center gap-4">
                {contract.signatureDataUrl && contract.signatureDataUrl.startsWith("data:image") ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={contract.signatureDataUrl} alt="Signature" width={200} height={70} className="border border-[var(--border-default)] rounded-lg bg-[var(--bg-card)]" />
                ) : (
                  <div className="w-[200px] h-[70px] border border-dashed border-[var(--border-default)] rounded-lg flex items-center justify-center text-[var(--text-muted)] text-xs italic">
                    {t.typedSignature}
                  </div>
                )}
                <div>
                  <p className="text-sm font-medium text-[var(--text-primary)]">{contract.signedByName}</p>
                  <p className="text-xs text-[var(--text-secondary)]">{t.signed} {formatDateTime(contract.signedAt)}</p>
                </div>
              </div>
            </Card>
          )}

          <Card className="p-5">
            <h4 className="text-sm font-semibold text-[var(--text-primary)] mb-3">{t.termsAndConditions}</h4>
            <p className="text-sm text-[var(--text-primary)] whitespace-pre-wrap leading-relaxed">{contract.terms || t.noTerms}</p>
          </Card>

          <Card>
            <CardHeader title={t.approvalTrail} />
            <div className="divide-y divide-[var(--border-subtle)]">
              {contract.approvals.map((a) => (
                <div key={a.id} className="px-5 py-3.5 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm text-[var(--text-primary)]">
                      {a.step === "LEGAL_REVIEW" ? dict.statuses.LEGAL_REVIEW : dict.statuses.MANAGEMENT_APPROVAL} · {a.approver ? a.approver.name : t.pendingReviewer}
                    </p>
                    {a.comment && <p className="text-xs text-[var(--text-secondary)] mt-0.5">&quot;{a.comment}&quot;</p>}
                    <p className="text-xs text-[var(--text-muted)] mt-1">{formatDateTime(a.createdAt)}</p>
                  </div>
                  <StatusBadge status={a.status} dict={dict} />
                </div>
              ))}
              {contract.approvals.length === 0 && <p className="text-center text-sm text-[var(--text-muted)] py-8">{t.noApprovalActivity}</p>}
            </div>
          </Card>

          {contract.documents.length > 0 && (
            <Card>
              <CardHeader title={t.linkedDocuments} />
              <div className="divide-y divide-[var(--border-subtle)]">
                {contract.documents.map((d) => (
                  <Link key={d.id} href={`/documents/${d.id}`} className="flex items-center justify-between px-5 py-3.5 hover:bg-[var(--bg-subtle)] transition">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-[var(--text-muted)]" />
                      <span className="text-sm text-[var(--text-primary)]">{d.title}</span>
                    </div>
                    <StatusBadge status={d.status} dict={dict} />
                  </Link>
                ))}
              </div>
            </Card>
          )}
        </div>

        <div className="space-y-5">
          <Card className="p-5 space-y-4">
            <h4 className="text-sm font-semibold text-[var(--text-primary)]">{t.parties}</h4>
            <Link href={`/crm/customers/${contract.customer.id}`} className="flex items-center gap-2.5 hover:text-[#2563EB] transition">
              <Building2 className="w-4 h-4 text-[var(--text-secondary)]" />
              <span className="text-sm text-[var(--text-primary)]">{contract.customer.name}</span>
            </Link>
            {contract.owner && (
              <div className="flex items-center gap-2.5">
                <UserIcon className="w-4 h-4 text-[var(--text-secondary)]" />
                <div className="flex items-center gap-2">
                  <Avatar name={contract.owner.name} color={contract.owner.avatarColor} size="xs" />
                  <span className="text-sm text-[var(--text-primary)]">{contract.owner.name}</span>
                </div>
              </div>
            )}
          </Card>

          <Card className="p-5">
            <h4 className="text-sm font-semibold text-[var(--text-primary)] mb-4">{t.keyDates}</h4>
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between"><dt className="text-[var(--text-secondary)]">{t.created}</dt><dd className="font-medium text-[var(--text-primary)]">{formatDate(contract.createdAt)}</dd></div>
              <div className="flex justify-between"><dt className="text-[var(--text-secondary)]">{t.start}</dt><dd className="font-medium text-[var(--text-primary)]">{formatDate(contract.startDate)}</dd></div>
              <div className="flex justify-between"><dt className="text-[var(--text-secondary)]">{t.end}</dt><dd className="font-medium text-[var(--text-primary)]">{formatDate(contract.endDate)}</dd></div>
              {isExpiringSoon && (
                <p className="text-xs text-[#F59E0B] bg-amber-50 rounded-lg px-3 py-2">{t.expiresSoon}</p>
              )}
            </dl>
          </Card>
        </div>
      </div>
    </div>
  );
}
