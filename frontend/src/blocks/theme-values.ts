import type { SlotTheme } from "./types";

export const slotTheme: SlotTheme = {
  AuthForm: {
    error: "text-[13px] text-red-600",
    field: "flex flex-col gap-[8px]",
    form: "flex flex-col gap-[16px]",
    input:
      "h-[40px] w-full px-[12px] text-[14px] bg-[var(--brand-bg)] text-[var(--brand-fg)] placeholder:text-[var(--brand-fg-muted)] border border-[var(--brand-border)] rounded-[var(--brand-radius)] transition-colors duration-200 ease-in-out hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none",
    label: "text-[13px] text-[var(--brand-fg-muted)]",
    link: "text-[13px] text-[var(--brand-fg)] underline underline-offset-4 transition-colors duration-200 ease-in-out hover:text-[var(--brand-fg-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none",
    notice: "mt-[16px] text-[13px] text-[var(--brand-fg-muted)]",
    root: "w-full max-w-[400px] mx-auto my-[40px] p-[24px] bg-[var(--brand-surface)] border border-[var(--brand-border)] rounded-[var(--brand-radius)] shadow-[rgba(0,0,0,0.08)_0px_8px_12px_0px] font-[family-name:var(--brand-font-body)] text-[var(--brand-fg)]",
    sso: "flex flex-col gap-[8px] mt-[24px] pt-[24px] border-t border-[var(--brand-border)]",
    ssoButton:
      "h-[40px] w-full px-[16px] text-[14px] text-[var(--brand-fg)] bg-[var(--brand-surface)] border border-[var(--brand-border)] rounded-full transition-colors duration-200 ease-in-out hover:bg-[var(--brand-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none",
    submit:
      "h-[40px] w-full px-[16px] text-[14px] font-medium text-[var(--brand-bg)] bg-[var(--brand-primary)] rounded-full transition-colors duration-200 ease-in-out hover:bg-[var(--brand-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 motion-reduce:transition-none",
    title:
      "text-[24px] leading-tight font-[family-name:var(--brand-font-heading)] text-[var(--brand-fg)] mb-[24px]",
  },
  DataForm: {
    actions:
      "flex items-center justify-end gap-[8px] pt-[16px] border-t border-[var(--brand-border)]",
    checkbox:
      "h-[16px] w-[16px] rounded-[4px] border border-[var(--brand-border)] accent-[var(--brand-primary)] transition-colors duration-200 ease-in-out hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none",
    error: "text-[13px] text-red-600",
    field: "flex flex-col gap-[8px]",
    input:
      "h-[40px] w-full px-[12px] text-[14px] bg-[var(--brand-bg)] text-[var(--brand-fg)] placeholder:text-[var(--brand-fg-muted)] border border-[var(--brand-border)] rounded-[var(--brand-radius)] transition-colors duration-200 ease-in-out hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none",
    label: "text-[13px] text-[var(--brand-fg-muted)]",
    notice: "text-[13px] text-[var(--brand-fg-muted)]",
    root: "w-full max-w-[1024px] mx-auto p-[24px] bg-[var(--brand-surface)] border border-[var(--brand-border)] rounded-[var(--brand-radius)] font-[family-name:var(--brand-font-body)] text-[var(--brand-fg)] flex flex-col gap-[16px]",
    select:
      "h-[40px] w-full px-[12px] text-[14px] bg-[var(--brand-bg)] text-[var(--brand-fg)] border border-[var(--brand-border)] rounded-[var(--brand-radius)] transition-colors duration-200 ease-in-out hover:bg-[var(--brand-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none",
    submit:
      "h-[40px] px-[24px] text-[14px] font-medium text-[var(--brand-bg)] bg-[var(--brand-primary)] rounded-full transition-colors duration-200 ease-in-out hover:bg-[var(--brand-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 motion-reduce:transition-none",
    textarea:
      "w-full min-h-[120px] p-[12px] text-[14px] bg-[var(--brand-bg)] text-[var(--brand-fg)] placeholder:text-[var(--brand-fg-muted)] border border-[var(--brand-border)] rounded-[var(--brand-radius)] transition-colors duration-200 ease-in-out hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none",
  },
  DataList: {
    action:
      "h-[32px] px-[16px] text-[13px] text-[var(--brand-fg)] bg-[var(--brand-surface)] border border-[var(--brand-border)] rounded-full transition-colors duration-200 ease-in-out hover:bg-[var(--brand-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none",
    badge:
      "inline-flex items-center px-[12px] py-[4px] text-[13px] rounded-full bg-[var(--brand-hover)] text-[var(--brand-fg)] border border-[var(--brand-border)]",
    empty:
      "p-[40px] text-center text-[14px] text-[var(--brand-fg-muted)] border border-dashed border-[var(--brand-border)] rounded-[var(--brand-radius)]",
    error:
      "p-[16px] text-[14px] text-red-600 border border-[var(--brand-border)] rounded-[var(--brand-radius)]",
    image:
      "h-[40px] w-[40px] object-cover rounded-[var(--brand-radius)] border border-[var(--brand-border)]",
    item: "flex flex-wrap items-center gap-[16px] p-[16px] bg-[var(--brand-surface)] border border-[var(--brand-border)] rounded-[var(--brand-radius)] transition-colors duration-200 ease-in-out hover:bg-[var(--brand-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none",
    itemMeta: "text-[13px] text-[var(--brand-fg-muted)]",
    itemSubtitle: "text-[14px] text-[var(--brand-fg-muted)]",
    itemTitle: "text-[16px] font-[family-name:var(--brand-font-heading)] text-[var(--brand-fg)]",
    list: "flex flex-col gap-[8px]",
    root: "w-full max-w-[1024px] mx-auto flex flex-col gap-[16px] font-[family-name:var(--brand-font-body)] text-[var(--brand-fg)]",
    search:
      "h-[40px] w-full max-w-[320px] px-[12px] text-[14px] bg-[var(--brand-bg)] text-[var(--brand-fg)] placeholder:text-[var(--brand-fg-muted)] border border-[var(--brand-border)] rounded-[var(--brand-radius)] transition-colors duration-200 ease-in-out hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none",
    skeleton:
      "h-[64px] w-full rounded-[var(--brand-radius)] bg-[var(--brand-hover)] animate-pulse motion-reduce:animate-none",
  },
  DataTable: {
    cell: "px-[16px] py-[12px] text-[14px] text-[var(--brand-fg)] align-middle",
    empty: "px-[16px] py-[40px] text-center text-[14px] text-[var(--brand-fg-muted)]",
    error: "px-[16px] py-[24px] text-center text-[14px] text-red-600",
    filter:
      "h-[40px] px-[12px] text-[14px] bg-[var(--brand-bg)] text-[var(--brand-fg)] border border-[var(--brand-border)] rounded-[var(--brand-radius)] transition-colors duration-200 ease-in-out hover:bg-[var(--brand-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none",
    head: "bg-[var(--brand-bg)] border-b border-[var(--brand-border)]",
    headCell: "px-[16px] py-[12px] text-[13px] font-medium text-[var(--brand-fg-muted)]",
    pageButton:
      "h-[32px] min-w-[32px] px-[12px] text-[13px] text-[var(--brand-fg)] bg-[var(--brand-surface)] border border-[var(--brand-border)] rounded-full transition-colors duration-200 ease-in-out hover:bg-[var(--brand-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none",
    pagination:
      "flex items-center justify-end gap-[8px] p-[16px] border-t border-[var(--brand-border)]",
    root: "w-full max-w-[1024px] mx-auto bg-[var(--brand-surface)] text-[var(--brand-fg)] border border-[var(--brand-border)] rounded-[var(--brand-radius)] font-[family-name:var(--brand-font-body)] text-[14px] shadow-[rgba(0,0,0,0.12)_0px_2px_4px_0px] overflow-hidden",
    row: "border-b border-[var(--brand-border)] transition-colors duration-200 ease-in-out hover:bg-[var(--brand-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none",
    search:
      "h-[40px] w-full max-w-[320px] px-[12px] text-[14px] bg-[var(--brand-bg)] text-[var(--brand-fg)] placeholder:text-[var(--brand-fg-muted)] border border-[var(--brand-border)] rounded-[var(--brand-radius)] transition-colors duration-200 ease-in-out hover:border-[var(--brand-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] motion-reduce:transition-none",
    skeleton:
      "h-[16px] my-[8px] mx-[16px] rounded-[4px] bg-[var(--brand-hover)] animate-pulse motion-reduce:animate-none",
    table: "w-full border-collapse text-[14px] text-left",
    toolbar:
      "flex items-center justify-between gap-[8px] p-[16px] border-b border-[var(--brand-border)]",
  },
};
