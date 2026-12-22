"use client";

import { useActionState } from "react";
import { Card } from "@/components/ds/Card";
import { Input } from "@/components/ds/Input";
import { Button } from "@/components/ds/Button";
import type { AuthFormState } from "@/lib/auth-actions";

type Field = { name: string; label: string; type: string; autoComplete: string; hint?: string };

/**
 * Formulário de login / configuração inicial. A lógica fica na server action;
 * aqui só exibimos o estado (erro, usuário digitado) que ela devolve.
 */
export function AuthForm({
  title,
  description,
  submitLabel,
  fields,
  action,
  hidden,
}: {
  title: string;
  description?: string;
  submitLabel: string;
  fields: Field[];
  action: (prev: AuthFormState, formData: FormData) => Promise<AuthFormState>;
  hidden?: Record<string, string>;
}) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <Card padding={32}>
      <form action={formAction} style={{ display: "flex", flexDirection: "column", gap: "var(--space-5)" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <h1 style={{ font: "var(--type-h4)" }}>{title}</h1>
          {description && (
            <p style={{ font: "var(--type-body-sm)", color: "var(--text-muted)" }}>{description}</p>
          )}
        </div>

        {Object.entries(hidden ?? {}).map(([name, value]) => (
          <input key={name} type="hidden" name={name} value={value} />
        ))}

        {fields.map((f) => (
          <Input
            key={f.name}
            name={f.name}
            label={f.label}
            type={f.type}
            autoComplete={f.autoComplete}
            hint={f.hint}
            required
            defaultValue={f.name === "username" ? state.username : undefined}
          />
        ))}

        {state.error && (
          <p role="alert" style={{ font: "var(--type-body-sm)", color: "var(--error-500)" }}>
            {state.error}
          </p>
        )}

        <Button type="submit" fullWidth disabled={pending}>
          {pending ? "Please wait…" : submitLabel}
        </Button>
      </form>
    </Card>
  );
}
