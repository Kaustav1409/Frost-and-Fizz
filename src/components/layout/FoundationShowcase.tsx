"use client";

import { useState } from "react";
import { Sparkles, Bell, ShieldCheck } from "lucide-react";
import {
  Button,
  Card,
  Dialog,
  ErrorState,
  Input,
  LoadingState,
  Skeleton,
  Textarea,
  useToast,
} from "@/components/ui";

export function FoundationShowcase() {
  const { notify } = useToast();
  const [recipientName, setRecipientName] = useState("");
  const [dedicationNote, setDedicationNote] = useState("");
  const [formError, setFormError] = useState<string | undefined>(undefined);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [simulatedError, setSimulatedError] = useState(false);

  const handleSampleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (recipientName.trim().length < 2) {
      setFormError("Please enter at least 2 characters to test validation.");
      notify({
        title: "Validation check triggered",
        description: "Recipient name requires at least 2 characters.",
        tone: "error",
      });
      return;
    }

    setFormError(undefined);
    notify({
      title: `Preview validated for ${recipientName.trim()}`,
      description:
        "This Phase 1 interactive check verifies Input, Textarea, and Toast feedback.",
      tone: "success",
    });
  };

  return (
    <div className="space-y-10">
      {/* Buttons & Interactive Triggers */}
      <Card variant="elevated" className="space-y-6">
        <div className="space-y-1">
          <h2 className="font-serif text-2xl font-semibold text-snow-white">
            Buttons, Dialog &amp; Toast Notifications
          </h2>
          <p className="text-sm text-warm-ivory/75">
            All variants support keyboard focus rings, disabled states, and
            loading indicators.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="primary"
            leftIcon={<Sparkles className="h-4 w-4" aria-hidden="true" />}
            onClick={() =>
              notify({
                title: "Champagne Gold Primary Action",
                description: "Toast notifications announce politely via aria-live.",
                tone: "success",
              })
            }
          >
            Trigger Success Toast
          </Button>
          <Button
            variant="secondary"
            leftIcon={<Bell className="h-4 w-4" aria-hidden="true" />}
            onClick={() => setDialogOpen(true)}
          >
            Open Accessible Dialog
          </Button>
          <Button
            variant="burgundy"
            leftIcon={<ShieldCheck className="h-4 w-4" aria-hidden="true" />}
            onClick={() =>
              notify({
                title: "Velvet Burgundy Accent",
                description: "Reserved for ceremonial seals and intimate highlights.",
                tone: "info",
              })
            }
          >
            Velvet Burgundy
          </Button>
          <Button variant="ghost" onClick={() => setSimulatedError((prev) => !prev)}>
            {simulatedError ? "Clear Error Preview" : "Preview Error State"}
          </Button>
          <Button variant="primary" loading>
            Loading
          </Button>
          <Button variant="secondary" disabled>
            Disabled
          </Button>
        </div>
      </Card>

      {/* Form Inputs & Validation */}
      <Card variant="elevated">
        <form onSubmit={handleSampleSubmit} className="space-y-5" noValidate>
          <div className="space-y-1">
            <h2 className="font-serif text-2xl font-semibold text-snow-white">
              Accessible Form Controls
            </h2>
            <p className="text-sm text-warm-ivory/75">
              Interactive specimen testing labels, hints, live character counts,
              and error announcements (no data is persisted on this page).
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Input
              label="Recipient Name (Specimen)"
              placeholder="e.g., Clara"
              value={recipientName}
              onChange={(e) => {
                setRecipientName(e.target.value);
                if (formError) setFormError(undefined);
              }}
              error={formError}
              hint="Try submitting empty to verify accessible error state."
              required
            />
            <Input
              label="Passcode Preview (Specimen)"
              type="password"
              placeholder="Minimum 4 characters"
              hint="Passcodes are hashed with scrypt on the server."
            />
          </div>

          <Textarea
            label="Personal Dedication (Specimen)"
            placeholder="Write a warm winter note to test multiline input..."
            value={dedicationNote}
            onChange={(e) => setDedicationNote(e.target.value)}
            maxLength={240}
            showCount
            hint="Supports live character count and keyboard accessibility."
          />

          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" variant="primary">
              Test Form Validation
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setRecipientName("");
                setDedicationNote("");
                setFormError(undefined);
              }}
            >
              Reset Specimen
            </Button>
          </div>
        </form>
      </Card>

      {/* Loading & Error States */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card variant="elevated" className="space-y-4">
          <h2 className="font-serif text-2xl font-semibold text-snow-white">
            Loading &amp; Skeleton States
          </h2>
          <LoadingState compact label="Loading festive keepsake..." />
          <div className="space-y-2.5">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        </Card>

        <Card variant="elevated" className="flex flex-col justify-between space-y-4">
          <h2 className="font-serif text-2xl font-semibold text-snow-white">
            Recoverable Error State
          </h2>
          {simulatedError ? (
            <ErrorState
              title="Simulated Connection Interruption"
              message="Click retry below to verify the recoverable error component resets cleanly."
              onRetry={() => {
                setSimulatedError(false);
                notify({
                  title: "Recovered cleanly",
                  description: "ErrorState retry callback executed.",
                  tone: "success",
                });
              }}
            />
          ) : (
            <ErrorState
              title="Previewing Error Feedback"
              message="Error states always present calm, human copy with a clear recovery action."
              onRetry={() =>
                notify({
                  title: "Retry triggered",
                  description: "Error recovery handler is wired and responsive.",
                  tone: "info",
                })
              }
            />
          )}
        </Card>
      </div>

      {/* Accessible Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title="Frost & Fizz Accessible Modal"
        description="Press Escape, click the backdrop, or use the close button to dismiss."
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setDialogOpen(false);
                notify({
                  title: "Dialog confirmed",
                  description: "Focus returned cleanly to the trigger button.",
                  tone: "success",
                });
              }}
            >
              Confirm
            </Button>
          </>
        }
      >
        <p>
          Dialogs use <code className="font-mono text-champagne-gold">role=&quot;dialog&quot;</code>,{" "}
          <code className="font-mono text-champagne-gold">aria-modal=&quot;true&quot;</code>,
          Escape-key dismissal, scroll locking, and automatic focus restoration
          to the triggering control.
        </p>
      </Dialog>
    </div>
  );
}
