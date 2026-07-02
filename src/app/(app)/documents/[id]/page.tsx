import { notFound } from "next/navigation";
import Link from "next/link";
import { FileText, Download, Building2, User as UserIcon, Layers, ScrollText, Clock, Tag } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { isManager } from "@/lib/roles";
import { Card, CardHeader } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { formatBytes, formatDate, formatDateTime } from "@/lib/utils";
import { UploadVersionButton } from "./UploadVersionButton";
import { SubmitApprovalButton, ApprovalDecisionButtons, ArchiveButton } from "./ApprovalActions";

export default async function DocumentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [document, user, { dict }] = await Promise.all([
    prisma.document.findUnique({
      where: { id },
      include: {
        customer: true,
        owner: true,
        department: true,
        contract: true,
        versions: { include: { uploadedBy: true }, orderBy: { version: "desc" } },
        approvals: { include: { approver: true }, orderBy: { createdAt: "desc" } },
      },
    }),
    getCurrentUser(),
    getDictionary(),
  ]);

  if (!document) notFound();
  const t = dict.documentDetail;

  const canApprove = user && (isManager(user.role) || user.role === "LEGAL");
  const pendingApproval = document.approvals.find((a) => a.status === "PENDING");
  const tags = document.tags?.split(",").map((tag) => tag.trim()).filter(Boolean) || [];

  return (
    <div className="space-y-5 animate-fade-in">
      <Card className="p-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 flex items-center justify-center shrink-0">
              <FileText className="w-7 h-7 text-[#F59E0B]" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl font-bold text-[var(--text-primary)]">{document.title}</h1>
                <StatusBadge status={document.status} dict={dict} />
              </div>
              <p className="text-sm text-[var(--text-secondary)] mt-1">{document.number} · {document.category} · v{document.currentVersion}</p>
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {tags.map((tag) => (
                    <span key={tag} className="flex items-center gap-1 text-[11px] bg-[var(--bg-subtle)] text-[var(--text-secondary)] px-2 py-0.5 rounded-full">
                      <Tag className="w-3 h-3" /> {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <a
              href={`/api/files/${document.filePath}`}
              target="_blank"
              className="flex items-center gap-1.5 text-xs font-medium bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-3 py-1.5 rounded-lg transition"
            >
              <Download className="w-3.5 h-3.5" /> {t.download}
            </a>
            <UploadVersionButton documentId={document.id} dict={dict} />
            {document.status === "DRAFT" && <SubmitApprovalButton documentId={document.id} dict={dict} />}
            {document.status === "APPROVED" && <ArchiveButton documentId={document.id} dict={dict} />}
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
          <Card className="p-5">
            <h4 className="text-sm font-semibold text-[var(--text-primary)] mb-4 flex items-center gap-2">
              <ScrollText className="w-4 h-4 text-[#2563EB]" /> {t.ocrExtractedText}
            </h4>
            {document.ocrStatus === "DONE" && document.ocrText ? (
              <p className="text-sm text-[var(--text-primary)] whitespace-pre-wrap leading-relaxed bg-[var(--bg-subtle)] border border-[var(--border-default)] rounded-lg p-4">
                {document.ocrText}
              </p>
            ) : document.ocrStatus === "PENDING" ? (
              <p className="text-sm text-[var(--text-muted)]">{t.ocrProcessing}</p>
            ) : document.ocrStatus === "FAILED" ? (
              <p className="text-sm text-[#EF4444]">{t.ocrFailed}</p>
            ) : (
              <p className="text-sm text-[var(--text-muted)]">{t.ocrNotSupported}</p>
            )}
          </Card>

          <Card>
            <CardHeader title={t.versionHistory} subtitle={`${document.versions.length} ${t.versions}`} />
            <div className="divide-y divide-[var(--border-subtle)]">
              {document.versions.map((v) => (
                <div key={v.id} className="flex items-center justify-between px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-xs font-bold text-[#2563EB]">
                      v{v.version}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[var(--text-primary)]">{v.note || "—"}</p>
                      <p className="text-xs text-[var(--text-muted)]">{v.uploadedBy?.name} · {formatDateTime(v.createdAt)}</p>
                    </div>
                  </div>
                  <a href={`/api/files/${v.filePath}`} target="_blank" className="text-xs text-[#2563EB] font-medium hover:underline">
                    {t.view}
                  </a>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <CardHeader title={t.approvalHistory} />
            <div className="divide-y divide-[var(--border-subtle)]">
              {document.approvals.map((a) => (
                <div key={a.id} className="px-5 py-3.5 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm text-[var(--text-primary)]">
                      {a.approver ? a.approver.name : t.awaitingReviewer} {a.status === "PENDING" ? t.needsReview : a.status === "APPROVED" ? t.approved : t.rejected}
                    </p>
                    {a.comment && <p className="text-xs text-[var(--text-secondary)] mt-0.5">&quot;{a.comment}&quot;</p>}
                    <p className="text-xs text-[var(--text-muted)] mt-1">{formatDateTime(a.createdAt)}</p>
                  </div>
                  <StatusBadge status={a.status} dict={dict} />
                </div>
              ))}
              {document.approvals.length === 0 && <p className="text-center text-sm text-[var(--text-muted)] py-8">{t.noApprovals}</p>}
            </div>
            {pendingApproval && canApprove && (
              <div className="px-5 py-4 border-t border-[var(--border-default)]">
                <p className="text-xs font-medium text-[var(--text-secondary)] mb-2 uppercase tracking-wide">{t.yourDecision}</p>
                <ApprovalDecisionButtons documentId={document.id} approvalId={pendingApproval.id} dict={dict} />
              </div>
            )}
          </Card>
        </div>

        <div className="space-y-5">
          <Card className="p-5">
            <h4 className="text-sm font-semibold text-[var(--text-primary)] mb-4">{t.details}</h4>
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between"><dt className="text-[var(--text-secondary)]">{t.department}</dt><dd className="font-medium text-[var(--text-primary)]">{document.department?.name || "—"}</dd></div>
              <div className="flex justify-between"><dt className="text-[var(--text-secondary)]">{t.fileSize}</dt><dd className="font-medium text-[var(--text-primary)]">{formatBytes(document.size)}</dd></div>
              <div className="flex justify-between"><dt className="text-[var(--text-secondary)]">{t.type}</dt><dd className="font-medium text-[var(--text-primary)]">{document.mimeType || "—"}</dd></div>
              <div className="flex justify-between"><dt className="text-[var(--text-secondary)]">{t.created}</dt><dd className="font-medium text-[var(--text-primary)]">{formatDate(document.createdAt)}</dd></div>
              <div className="flex justify-between"><dt className="text-[var(--text-secondary)]">{t.lastUpdated}</dt><dd className="font-medium text-[var(--text-primary)]">{formatDate(document.updatedAt)}</dd></div>
            </dl>
          </Card>

          <Card className="p-5 space-y-4">
            <h4 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2"><Layers className="w-4 h-4 text-[#2563EB]" /> {t.linkedRecords}</h4>
            {document.customer && (
              <Link href={`/crm/customers/${document.customer.id}`} className="flex items-center gap-2.5 hover:text-[#2563EB] transition">
                <Building2 className="w-4 h-4 text-[var(--text-secondary)]" />
                <span className="text-sm text-[var(--text-primary)]">{document.customer.name}</span>
              </Link>
            )}
            {document.contract && (
              <Link href={`/contracts/${document.contract.id}`} className="flex items-center gap-2.5 hover:text-[#2563EB] transition">
                <FileText className="w-4 h-4 text-[var(--text-secondary)]" />
                <span className="text-sm text-[var(--text-primary)]">{document.contract.title}</span>
              </Link>
            )}
            {document.owner && (
              <div className="flex items-center gap-2.5">
                <UserIcon className="w-4 h-4 text-[var(--text-secondary)]" />
                <div className="flex items-center gap-2">
                  <Avatar name={document.owner.name} color={document.owner.avatarColor} size="xs" />
                  <span className="text-sm text-[var(--text-primary)]">{document.owner.name}</span>
                </div>
              </div>
            )}
            {!document.customer && !document.contract && (
              <p className="text-xs text-[var(--text-muted)] flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {t.noLinkedRecords}</p>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
