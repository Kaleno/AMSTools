import { ErrorText, SecondaryLink, SubmitButton } from "@/components/ui";

export function FormShell({
  action,
  children,
  submitLabel,
  cancelHref,
  error,
  wide = false,
}: {
  action: (formData: FormData) => void | Promise<void>;
  children: React.ReactNode;
  submitLabel: string;
  cancelHref?: string;
  error?: string | null;
  wide?: boolean;
}) {
  return (
    <form action={action} className={`panel space-y-4 p-4 pb-24 lg:p-6 lg:pb-6 ${wide ? "max-w-2xl" : "max-w-xl"}`}>
      <ErrorText message={error} />
      {children}
      <div className="above-tabbar fixed inset-x-0 z-30 border-t border-slate-200 bg-white px-4 py-3 lg:hidden">
        <div className="[&_button]:min-h-10 [&_button]:w-full">
          <SubmitButton>{submitLabel}</SubmitButton>
        </div>
      </div>
      <div className="hidden gap-2 lg:flex">
        <SubmitButton>{submitLabel}</SubmitButton>
        {cancelHref ? <SecondaryLink href={cancelHref}>Batal</SecondaryLink> : null}
      </div>
    </form>
  );
}
