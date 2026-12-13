import {
  setPieceTypesOf,
  type SetPieceType,
  type Side,
  type Variant,
} from "@papergenerals/game";
import { useIntlayer } from "react-intlayer";
import {
  DoodleButton,
  DoodleSegmented,
  DoodleTab,
  DoodleTabsList,
  StarGarland,
} from "@/components/doodle";
import { sideColor } from "@/game/art";
import { useGameVariant } from "@/game/game-variant";
import { isUploadQuotaError } from "@/lib/app-error";
import { SlotMark } from "../common/slot-mark";
import { VariantChips } from "../common/variant-ui";
import { useSlotName } from "./piece-labels";
import type { WorkshopMode } from "./use-canvas-gestures";
import type { SetEditor } from "./use-set-editor";
import { WorkshopSaveNote } from "./workshop-save-note";

/** Shared toolbar and piece / side selection for both tabs. */
export function WorkshopHeader({
  mode,
  type,
  side,
  editor,
  signedIn,
  imageEditing,
  onVariant,
  onType,
  onSide,
  onSave,
}: {
  mode: WorkshopMode;
  type: SetPieceType;
  side: Side;
  editor: SetEditor;
  signedIn: boolean;
  imageEditing: boolean;
  onVariant: (v: Variant) => void;
  onType: (t: SetPieceType) => void;
  onSide: (s: Side) => void;
  onSave: () => void;
}) {
  const c = useIntlayer("workshop");
  const variant = useGameVariant();
  const chess = variant === "chess";
  const shogi = variant === "shogi";
  const pieceLabel = useSlotName();
  const saveStatus =
    editor.saving === "saving"
      ? c.save.saving
      : editor.saving === "saved"
        ? signedIn
          ? c.save.savedAccount
          : c.save.savedLocal
        : editor.saving === "local"
          ? signedIn
            ? c.save.savedOffline
            : c.save.savedLocal
          : editor.saving === "error"
            ? isUploadQuotaError(editor.saveError)
              ? c.save.quotaShort
              : c.save.failed
            : editor.dirty
              ? c.save.dirty
              : "";
  return (
    <>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <h1 className="font-brush text-5xl leading-none">{c.title}</h1>
        <DoodleTabsList aria-label={c.modes.value}>
          <DoodleTab value="draw">{c.modeDraw}</DoodleTab>
          <DoodleTab value="decorate">{c.modeDecorate}</DoodleTab>
        </DoodleTabsList>
        <div
          className="flex flex-wrap items-center gap-x-2 gap-y-1"
          data-testid="workshop-variant"
        >
          <span className="font-hand text-xl text-ink-soft">
            {c.variant.label}
          </span>
          <VariantChips
            aria-label={c.variant.aria.value}
            value={variant}
            onValueChange={onVariant}
          />
          <span
            className="hidden font-hand text-base text-faint xl:inline"
            title={c.variant.shared.value}
          >
            {c.variant.sharedShort}
          </span>
        </div>
        {mode === "decorate" && (
          <StarGarland className="pointer-events-none hidden w-[380px] xl:block" />
        )}
        <div className="ml-auto flex items-center gap-3">
          <span
            className="font-hand text-xl text-pencil"
            aria-live="polite"
            data-testid="save-status"
          >
            {saveStatus}
          </span>
          <DoodleButton
            size="sm"
            tone="green"
            loading={editor.saving === "saving"}
            disabled={imageEditing}
            onClick={onSave}
          >
            {c.save.button}
          </DoodleButton>
        </div>
        {editor.saving === "error" && (
          <div className="basis-full">
            <WorkshopSaveNote error={editor.saveError} />
          </div>
        )}
      </div>

      {/* breadcrumb + shared piece / side choice */}
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
        <p className="font-hand text-[22px] text-pencil" data-testid="crumb">
          {c.crumb}{" "}
          <b className="font-normal" style={{ color: sideColor(side) }}>
            {pieceLabel(type)}
          </b>
          <span className="hidden sm:inline">
            {shogi ? c.crumbNoteShogi : chess ? c.crumbNoteChess : c.crumbNote}
          </span>
        </p>
        <DoodleSegmented
          aria-label={c.pickPiece.value}
          variant="circle"
          tone={side === "r" ? "red" : "blue"}
          outlined={false}
          size="sm"
          value={type}
          onValueChange={onType}
          className="gap-0.5"
          options={setPieceTypesOf(variant).map((t) => ({
            value: t,
            label: (
              <span
                className="inline-flex text-2xl leading-none"
                title={pieceLabel(t)}
                data-piece-chip={t}
              >
                <SlotMark type={t} side={side} />
              </span>
            ),
          }))}
        />
        <DoodleSegmented
          aria-label={c.previewSide.value}
          size="sm"
          tone={side === "r" ? "red" : "blue"}
          value={side}
          onValueChange={onSide}
          className="ml-auto"
          options={[
            {
              value: "r",
              label: shogi
                ? c.senteLook.value
                : chess
                  ? c.whiteLook.value
                  : c.redLook.value,
            },
            {
              value: "b",
              label: shogi ? c.goteLook.value : c.blackLook.value,
            },
          ]}
        />
      </div>
    </>
  );
}
