import { useState } from "react";
import { api, useStore, type ConfigStatus } from "@/state/store";
import { t } from "@/lib/i18n";
import { SETTINGS_INLINE_INPUT, SettingRow, Switch } from "./SettingsPrimitives";
import { cn } from "@/lib/cn";

/** Server bounds from server/config.ts, mirrored to reject out-of-range input before the round trip. */
const MIN_DAYS = 1;
const MAX_DAYS = 3650;
const DEFAULT_DAYS = 3;

export function RoutineRunCleanupRow() {
  const { state, dispatch } = useStore();
  const confirmed = state.config?.threads?.routineRunRetentionDays ?? null;
  const [draft, setDraft] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const save = async (routineRunRetentionDays: number | null) => {
    setPending(true);
    setError("");
    try {
      const config: ConfigStatus = await api("/api/config", { method: "PATCH", body: JSON.stringify({ threads: { routineRunRetentionDays } }) });
      dispatch({ type: "configStatus", config });
      setDraft(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : t("settings.routineRunCleanup.error"));
    } finally {
      setPending(false);
    }
  };

  const commit = () => {
    if (draft === null) return;
    const days = Number(draft);
    if (!Number.isInteger(days) || days < MIN_DAYS || days > MAX_DAYS) return setError(t("settings.threadCleanup.invalidRetention"));
    if (days === confirmed) return setDraft(null);
    void save(days);
  };

  return (
    <SettingRow title={t("settings.routineRunCleanup.title")}
      subtitle={confirmed === null ? t("settings.routineRunCleanup.plain") : <>
        {t("settings.routineRunCleanup.short")}
        <span className="mt-1 flex items-center gap-2 text-[13px] leading-5 text-ink-secondary">
          <input id="routine-run-retention-days" type="number" inputMode="numeric" min={MIN_DAYS} max={MAX_DAYS} step={1}
            value={draft ?? String(confirmed)} disabled={pending} aria-invalid={Boolean(error)} aria-label={t("settings.routineRunCleanup.title")}
            onChange={(event) => { setDraft(event.target.value); setError(""); }}
            onBlur={commit} onKeyDown={(event) => { if (event.key === "Enter") event.currentTarget.blur(); }}
            className={cn(SETTINGS_INLINE_INPUT, error && "border-danger/60")} />
          {t("settings.threadCleanup.retention.unit")}
        </span>
      </>}
      message={pending ? <span role="status">{t("settings.threadCleanup.saving")}</span> : error ? <span role="alert" className="text-danger">{error}</span> : undefined}>
      <Switch id="routine-run-retention-enabled" checked={confirmed !== null} disabled={pending} aria-label={t("settings.routineRunCleanup.title")}
        onClick={() => { setDraft(null); void save(confirmed === null ? DEFAULT_DAYS : null); }} />
    </SettingRow>
  );
}
