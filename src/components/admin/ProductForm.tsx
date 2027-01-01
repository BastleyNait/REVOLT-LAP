"use client";

import Link from "next/link";
import { useEffect, useActionState, useState, useRef } from "react";
import { useFormStatus } from "react-dom";
import { DEFAULT_CONDITION, isInTransit, visibleBadges, type Product } from "@/lib/types/product";
import type { ActionState } from "@/app/admin/actions";
import { autoSeoTitle } from "@/lib/seo/product-titles";
import { linesToArray } from "@/lib/utils/format";
import { Field, Input, Textarea, Checkbox } from "@/components/ui/form";
import { Button } from "@/components/ui/Button";
import dynamic from "next/dynamic";
import { ImageUploader } from "./ImageUploader";

// TipTap is ~400 KB: it loads after the form, so every other field can be
// typed in immediately (and WarmEditor usually has it cached already).
const RichTextEditor = dynamic(() => import("./RichTextEditor").then((m) => m.RichTextEditor), {
  ssr: false,
  loading: () => (
    <div className="min-h-[9rem] animate-pulse rounded-2xl border border-outline-variant/60 bg-surface-container/60" aria-hidden />
  ),
});

const initialState: ActionState = { ok: true };

type FormValues = Record<string, any>;

function getInitialValues(product?: Product): FormValues {
  const specsText = (product?.specs ?? []).map((spec) => `${spec.label}: ${spec.value}`).join("\n");
  return {
    name: product?.name ?? "",
    seoTitle: product?.seoTitle ?? "",
    slug: product?.slug ?? "",
    brand: product?.brand ?? "",
    price: String(product?.price ?? ""),
    originalPrice: String(product?.originalPrice ?? ""),
    currency: product?.currency ?? "PEN",
    conditionGrade: product?.conditionGrade ?? DEFAULT_CONDITION,
    processor: product?.processor ?? "",
    ram: product?.ram ?? "",
    storage: product?.storage ?? "",
    display: product?.display ?? "",
    batteryHealth: product?.batteryHealth ?? "",
    description: product?.description ?? "",
    verdict: product?.verdict ?? "",
    images: (product?.images ?? []).join("\n"),
    // La etiqueta reservada EN CAMINO se maneja con su casilla, no en el texto.
    badges: (product ? visibleBadges(product) : []).join("\n"),
    inTransit: product ? isInTransit(product) : false,
    specs: specsText,
    stock: String(product?.stock ?? 0),
    isActive: product?.isActive ?? true,
    isFeatured: product?.isFeatured ?? false,
  };
}

function SaveButtons({ label, canStay, stayRef }: { label: string; canStay: boolean; stayRef: React.Ref<HTMLButtonElement> }) {
  const { pending } = useFormStatus();
  return (
    <>
      {canStay ? (
        <Button ref={stayRef} type="submit" name="intent" value="stay" variant="primary" size="md" disabled={pending} className="flex-1 sm:flex-none">
          {pending ? "Guardando…" : "Guardar"}
        </Button>
      ) : null}
      <Button
        ref={canStay ? undefined : stayRef}
        type="submit"
        name="intent"
        value="back"
        variant={canStay ? "outline" : "primary"}
        size="md"
        disabled={pending}
        className="flex-1 sm:flex-none"
      >
        {pending && !canStay ? "Guardando…" : canStay ? "Guardar y volver" : label}
      </Button>
    </>
  );
}

function SaveStatus({ dirty, savedAt, hasError }: { dirty: boolean; savedAt?: number; hasError: boolean }) {
  const { pending } = useFormStatus();
  const [text, tone] = pending
    ? ["Guardando…", "text-on-surface-variant"]
    : hasError
      ? ["No se guardó: revisa el aviso de arriba", "text-error"]
      : dirty
        ? ["Cambios sin guardar", "text-secondary"]
        : savedAt
          ? ["✓ Cambios guardados", "text-primary"]
          : ["Sin cambios", "text-on-surface-variant"];
  return (
    <p role="status" aria-live="polite" className={`basis-full text-xs font-semibold sm:mr-auto sm:basis-auto sm:text-sm ${tone}`}>
      {text}
      <span className="ml-2 hidden font-normal text-on-surface-variant md:inline">· Ctrl + S para guardar</span>
    </p>
  );
}

/** Cómo se vería en Google: lo que pasa de unas 60 letras casi siempre sale cortado. */
function GooglePreview({ title }: { title: string }) {
  const MAX = 60;
  return (
    <p className="mt-2 rounded-xl bg-white px-3 py-2 text-[0.95rem] leading-snug text-[#1a0dab]">
      <span className="block text-xs text-[#4d5156]">Así se vería en Google</span>
      {title.length > MAX ? `${title.slice(0, title.lastIndexOf(" ", MAX)).replace(/[\s—,·-]+$/, "")} …` : title}
    </p>
  );
}

export function ProductForm({
  action,
  product,
  submitLabel,
}: {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  product?: Product;
  submitLabel: string;
}) {
  const [state, formAction] = useActionState(action, initialState);
  const [formValues, setFormValues] = useState<FormValues>(() => getInitialValues(product));
  const formRef = useRef<HTMLFormElement>(null);
  const stayRef = useRef<HTMLButtonElement>(null);
  const errors = state.fieldErrors ?? {};

  // Image state — separate from formValues so the uploader manages its own list
  const [imageUrls, setImageUrls] = useState<string[]>(product?.images ?? []);
  // Hidden input ref to write the final image URLs into the form before submit
  const imageInputRef = useRef<HTMLInputElement>(null);

  // Sync action-returned values back into local state on validation/server errors
  useEffect(() => {
    if (state.values) {
      setFormValues((prev) => ({ ...prev, ...state.values }));
      // Also restore images from the error state
      const raw = state.values.images ?? "";
      if (typeof raw === "string" && raw) {
        setImageUrls(raw.split("\n").filter((l: string) => l.trim()));
      }
    }
  }, [state.values]);

  // Cambios sin guardar: se compara con lo último guardado (o lo cargado).
  const snapshot = JSON.stringify([formValues, imageUrls]);
  const [savedSnapshot, setSavedSnapshot] = useState(snapshot);
  const dirty = snapshot !== savedSnapshot;
  useEffect(() => {
    if (state.savedAt) setSavedSnapshot(JSON.stringify([formValues, imageUrls]));
    // Solo al terminar un guardado; formValues/imageUrls son los del envío.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.savedAt]);

  // Ctrl/Cmd + S guarda sin salir del editor.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        formRef.current?.requestSubmit(stayRef.current ?? undefined);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Aviso del navegador si sales con cambios sin guardar.
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  const autoTitle = autoSeoTitle({
    name: String(formValues.name ?? ""),
    brand: String(formValues.brand ?? ""),
    processor: formValues.processor || null,
    ram: formValues.ram || null,
    storage: formValues.storage || null,
    display: formValues.display || null,
    description: formValues.description || null,
    conditionGrade: String(formValues.conditionGrade ?? ""),
    badges: linesToArray(String(formValues.badges ?? "")),
    specs: linesToArray(String(formValues.specs ?? "")).map((line) => {
      const [label = "", ...value] = line.split(":");
      return { label: label.trim(), value: value.join(":").trim() };
    }),
  });

  const setField = (name: string) => (value: string) => setFormValues((prev) => ({ ...prev, [name]: value }));

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    setFormValues((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  return (
    <form ref={formRef} action={formAction} className="space-y-8">
      {state.error ? (
        <div className="rounded-2xl border border-error/40 bg-error/15 p-4 text-sm font-semibold text-error shadow-neo-sm">
          {state.error}
        </div>
      ) : null}

      <div className="grid gap-6 md:grid-cols-2">
        <Field label="Título del catálogo" htmlFor="name" hint="Modelo, procesador, RAM y almacenamiento. Ej.: HP EliteBook 840 G8 i5 11va 16GB 512GB SSD" required error={errors["name"]}>
          <Input id="name" name="name" value={formValues.name ?? ""} onChange={handleChange} required />
        </Field>
        <Field
          label="Título para Google"
          htmlFor="seoTitle"
          hint="Para qué sirve, sin tecnicismos. Ej.: Laptop HP para AutoCAD y diseño. Si lo dejas vacío, se usa el automático."
          error={errors["seoTitle"]}
        >
          <Input id="seoTitle" name="seoTitle" maxLength={150} value={formValues.seoTitle ?? ""} onChange={handleChange} placeholder={autoTitle} />
          <GooglePreview title={String(formValues.seoTitle ?? "").trim() || autoTitle} />
        </Field>
        <Field
          label="URL del producto (slug)"
          htmlFor="slug"
          hint={product?.id ? "No la cambies: es el enlace que ya conocen Google y tus clientes." : "Se genera sola a partir del nombre si la dejas vacía. Ej.: /laptops/thinkpad-t480"}
          error={errors["slug"]}
        >
          <Input id="slug" name="slug" value={formValues.slug ?? ""} onChange={handleChange} placeholder="thinkpad-t480" />
        </Field>
        <Field label="Marca" htmlFor="brand" required error={errors["brand"]}>
          <Input id="brand" name="brand" value={formValues.brand ?? ""} onChange={handleChange} required />
        </Field>
        <Field label="Estado del equipo" htmlFor="conditionGrade" hint="Ej.: Excelente estado, Buen estado, Grado A" error={errors["conditionGrade"]}>
          <Input id="conditionGrade" name="conditionGrade" value={formValues.conditionGrade ?? ""} onChange={handleChange} />
        </Field>
        <Field label="Precio (en soles)" htmlFor="price" hint="Precio de venta en S/. El equivalente en dólares se calcula solo." required error={errors["price"]}>
          <Input id="price" name="price" type="number" min="0" step="1" value={formValues.price ?? ""} onChange={handleChange} required />
        </Field>
        <Field label="Precio anterior (opcional)" htmlFor="originalPrice" error={errors["originalPrice"]}>
          <Input
            id="originalPrice"
            name="originalPrice"
            type="number"
            min="0"
            step="1"
            value={formValues.originalPrice ?? ""}
            onChange={handleChange}
          />
        </Field>
        <Field label="Moneda" htmlFor="currency" hint="PEN (soles) por defecto. Usa USD para precios en dólares." error={errors["currency"]}>
          <Input id="currency" name="currency" value={formValues.currency ?? ""} onChange={handleChange} />
        </Field>
        <Field label="Stock" htmlFor="stock" error={errors["stock"]}>
          <Input id="stock" name="stock" type="number" min="0" step="1" value={formValues.stock ?? ""} onChange={handleChange} />
        </Field>
        <Field label="Procesador" htmlFor="processor">
          <Input id="processor" name="processor" value={formValues.processor ?? ""} onChange={handleChange} />
        </Field>
        <Field label="Memoria (RAM)" htmlFor="ram">
          <Input id="ram" name="ram" value={formValues.ram ?? ""} onChange={handleChange} />
        </Field>
        <Field label="Almacenamiento" htmlFor="storage">
          <Input id="storage" name="storage" value={formValues.storage ?? ""} onChange={handleChange} />
        </Field>
        <Field label="Pantalla" htmlFor="display">
          <Input id="display" name="display" value={formValues.display ?? ""} onChange={handleChange} />
        </Field>
        <Field label="Salud de batería" htmlFor="batteryHealth">
          <Input id="batteryHealth" name="batteryHealth" value={formValues.batteryHealth ?? ""} onChange={handleChange} />
        </Field>
      </div>

      <Field
        label="Descripción"
        hint="Texto enriquecido: usa negritas, subtítulos, listas y enlaces. Indica aquí cualquier detalle que no esté al 100 %."
        error={errors["description"]}
      >
        <RichTextEditor
          id="description"
          label="Descripción"
          value={formValues.description ?? ""}
          onChange={setField("description")}
          placeholder="Para quién es ideal, qué incluye, estado de la batería…"
          invalid={Boolean(errors["description"])}
        />
        <input type="hidden" name="description" value={formValues.description ?? ""} />
      </Field>
      <Field label="Nuestra opinión (opcional)" hint="Se muestra como una sección destacada al final de la ficha." error={errors["verdict"]}>
        <RichTextEditor
          id="verdict"
          label="Nuestra opinión"
          value={formValues.verdict ?? ""}
          onChange={setField("verdict")}
          placeholder="Ej.: La mejor opción para universitarios que programan…"
        />
        <input type="hidden" name="verdict" value={formValues.verdict ?? ""} />
      </Field>

      {/* Image uploader — replaces the old textarea */}
      <Field label="Imágenes del producto" htmlFor="images-upload">
        <ImageUploader value={imageUrls} onChange={setImageUrls} />
        {/* Hidden input — the form action reads this to get the final image URLs */}
        <input
          ref={imageInputRef}
          type="hidden"
          name="images"
          value={imageUrls.join("\n")}
        />
      </Field>

      <Field label="Etiquetas destacadas — una por línea" htmlFor="badges">
        <Textarea id="badges" name="badges" value={formValues.badges ?? ""} onChange={handleChange} placeholder="MÁS VENDIDA" rows={3} />
      </Field>
      <Field label="Especificaciones extra — formato «Etiqueta: Valor», una por línea" htmlFor="specs">
        <Textarea id="specs" name="specs" value={formValues.specs ?? ""} onChange={handleChange} placeholder="GPU: NVIDIA RTX 3060" rows={3} />
      </Field>

      <div className="flex flex-wrap gap-8">
        <label className="flex cursor-pointer items-center gap-3 text-sm font-semibold">
          <Checkbox name="isActive" checked={formValues.isActive ?? true} onChange={handleChange} /> Activo (visible en tienda)
        </label>
        <label className="flex cursor-pointer items-center gap-3 text-sm font-semibold">
          <Checkbox name="isFeatured" checked={formValues.isFeatured ?? false} onChange={handleChange} /> Destacado
        </label>
        <label className="flex cursor-pointer items-center gap-3 text-sm font-semibold">
          <Checkbox name="inTransit" checked={formValues.inTransit ?? false} onChange={handleChange} /> Preventa (ya viene en camino)
        </label>
      </div>

      {/* Barra fija abajo: se puede guardar desde cualquier parte del formulario. */}
      <div className="sticky bottom-0 z-30 -mx-4 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-white/10 bg-[#050807] px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-12px_30px_rgb(0_0_0/0.5)] md:-mx-8 md:px-8">
        <SaveStatus dirty={dirty} savedAt={state.savedAt} hasError={!state.ok} />
        <SaveButtons label={submitLabel} canStay={Boolean(product?.id)} stayRef={stayRef} />
        <Link href="/admin" className={"hidden min-h-11 items-center px-3 text-sm font-semibold sm:inline-flex text-on-surface-variant underline-offset-4 hover:text-on-background hover:underline"}>
          Cancelar
        </Link>
      </div>
    </form>
  );
}
