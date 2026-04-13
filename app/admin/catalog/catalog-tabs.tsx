"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Check, X, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { formatCurrency } from "@/lib/utils";
import {
  createDeviceType,
  updateDeviceType,
  deleteDeviceType,
  createBrand,
  updateBrand,
  deleteBrand,
  createModel,
  updateModel,
  deleteModel,
  createRepairType,
  updateRepairType,
  deleteRepairType,
  upsertPrice,
  updatePrice,
  deletePrice,
} from "@/app/_actions/catalog";

// ─── Types ───────────────────────────────────────────────────────────────────

export type DeviceTypeRow = {
  id: string;
  name: string;
  slug: string;
  icon: string;
  sort_order: number;
};

export type BrandRow = {
  id: string;
  name: string;
  slug: string;
  device_type_id: string;
  logo_url: string | null;
  device_types?: { name: string } | null;
};

export type ModelRow = {
  id: string;
  name: string;
  brand_id: string;
  release_year: number | null;
  active: boolean;
  brands?: { name: string } | null;
};

export type RepairTypeRow = {
  id: string;
  name: string;
  description: string | null;
  base_duration_minutes: number;
  icon: string | null;
};

export type PriceRow = {
  id: string;
  model_id: string;
  repair_type_id: string;
  price_cents: number;
  currency: string;
  active: boolean;
  models?: { name: string; brands?: { name: string } | null } | null;
  repair_types?: { name: string } | null;
};

interface CatalogTabsProps {
  deviceTypes: DeviceTypeRow[];
  brands: BrandRow[];
  models: ModelRow[];
  repairTypes: RepairTypeRow[];
  prices: PriceRow[];
}

// ─── Confirm Delete Dialog ───────────────────────────────────────────────────

function ConfirmDelete({
  open,
  label,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  label: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <AlertDialog open={open}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete {label}?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. Associated records may also be affected.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onCancel}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

// ─── Device Types Tab ────────────────────────────────────────────────────────

const dtSchema = z.object({
  name: z.string().min(1, "Name is required"),
  slug: z.string().min(1, "Slug is required").regex(/^[a-z0-9-]+$/),
  icon: z.string().min(1, "Icon name is required"),
  sort_order: z.coerce.number().int().min(0),
});

function DeviceTypesTab({ deviceTypes }: { deviceTypes: DeviceTypeRow[] }) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<DeviceTypeRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DeviceTypeRow | null>(null);
  const [isPending, startTransition] = useTransition();

  const form = useForm<z.output<typeof dtSchema>>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(dtSchema) as any,
    defaultValues: { name: "", slug: "", icon: "smartphone", sort_order: 0 },
  });

  function openCreate() {
    setEditing(null);
    form.reset({ name: "", slug: "", icon: "smartphone", sort_order: deviceTypes.length });
    setOpen(true);
  }

  function openEdit(row: DeviceTypeRow) {
    setEditing(row);
    form.reset({ name: row.name, slug: row.slug, icon: row.icon, sort_order: row.sort_order });
    setOpen(true);
  }

  function onSubmit(values: z.infer<typeof dtSchema>) {
    startTransition(async () => {
      const result = editing
        ? await updateDeviceType(editing.id, values)
        : await createDeviceType(values);
      if (result.error) {
        toast.error(typeof result.error === "string" ? result.error : "Save failed");
      } else {
        toast.success(editing ? "Device type updated" : "Device type created");
        setOpen(false);
      }
    });
  }

  function handleDelete(row: DeviceTypeRow) {
    startTransition(async () => {
      const result = await deleteDeviceType(row.id);
      if (result.error) toast.error(typeof result.error === "string" ? result.error : "Delete failed");
      else toast.success("Deleted");
      setDeleteTarget(null);
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{deviceTypes.length} device type(s)</p>
        <Button size="sm" onClick={openCreate}>
          <Plus className="mr-1.5 size-4" />
          Add Device Type
        </Button>
      </div>

      <div className="rounded-lg border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/40">
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Name</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Slug</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Icon</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Order</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {deviceTypes.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                  No device types yet
                </td>
              </tr>
            )}
            {deviceTypes.map((row) => (
              <tr key={row.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                <td className="px-4 py-3 font-medium">{row.name}</td>
                <td className="px-4 py-3 text-muted-foreground font-mono text-xs">{row.slug}</td>
                <td className="px-4 py-3 text-muted-foreground">{row.icon}</td>
                <td className="px-4 py-3 text-muted-foreground">{row.sort_order}</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="icon" className="size-8" onClick={() => openEdit(row)}>
                      <Pencil className="size-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8 text-destructive hover:text-destructive"
                      onClick={() => setDeleteTarget(row)}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Device Type" : "Add Device Type"}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl><Input placeholder="Smartphone" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="slug" render={({ field }) => (
                <FormItem>
                  <FormLabel>Slug</FormLabel>
                  <FormControl><Input placeholder="smartphone" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="icon" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Icon (lucide name)</FormLabel>
                    <FormControl><Input placeholder="smartphone" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="sort_order" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Sort Order</FormLabel>
                    <FormControl><Input type="number" min={0} {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
              <DialogFooter>
                <Button variant="outline" type="button" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isPending}>
                  {isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
                  {editing ? "Save Changes" : "Create"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <ConfirmDelete
        open={!!deleteTarget}
        label={deleteTarget?.name ?? ""}
        onConfirm={() => deleteTarget && handleDelete(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

// ─── Brands Tab ──────────────────────────────────────────────────────────────

const brandSchema = z.object({
  name: z.string().min(1, "Name is required"),
  slug: z.string().min(1, "Slug is required").regex(/^[a-z0-9-]+$/),
  device_type_id: z.string().uuid("Select a device type"),
  logo_url: z.string().url("Must be a valid URL").nullable().optional().or(z.literal("")),
});

function BrandsTab({
  brands,
  deviceTypes,
}: {
  brands: BrandRow[];
  deviceTypes: DeviceTypeRow[];
}) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<BrandRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BrandRow | null>(null);
  const [isPending, startTransition] = useTransition();

  const form = useForm<z.output<typeof brandSchema>>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(brandSchema) as any,
    defaultValues: { name: "", slug: "", device_type_id: "", logo_url: "" },
  });

  function openCreate() {
    setEditing(null);
    form.reset({ name: "", slug: "", device_type_id: "", logo_url: "" });
    setOpen(true);
  }

  function openEdit(row: BrandRow) {
    setEditing(row);
    form.reset({
      name: row.name,
      slug: row.slug,
      device_type_id: row.device_type_id,
      logo_url: row.logo_url ?? "",
    });
    setOpen(true);
  }

  function onSubmit(values: z.infer<typeof brandSchema>) {
    const payload = { ...values, logo_url: values.logo_url || null };
    startTransition(async () => {
      const result = editing
        ? await updateBrand(editing.id, payload)
        : await createBrand(payload);
      if (result.error) toast.error(typeof result.error === "string" ? result.error : "Save failed");
      else {
        toast.success(editing ? "Brand updated" : "Brand created");
        setOpen(false);
      }
    });
  }

  function handleDelete(row: BrandRow) {
    startTransition(async () => {
      const result = await deleteBrand(row.id);
      if (result.error) toast.error(typeof result.error === "string" ? result.error : "Delete failed");
      else toast.success("Deleted");
      setDeleteTarget(null);
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{brands.length} brand(s)</p>
        <Button size="sm" onClick={openCreate}>
          <Plus className="mr-1.5 size-4" />
          Add Brand
        </Button>
      </div>

      <div className="rounded-lg border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/40">
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Name</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Slug</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Device Type</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {brands.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">
                  No brands yet
                </td>
              </tr>
            )}
            {brands.map((row) => (
              <tr key={row.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                <td className="px-4 py-3 font-medium">{row.name}</td>
                <td className="px-4 py-3 text-muted-foreground font-mono text-xs">{row.slug}</td>
                <td className="px-4 py-3">
                  <Badge variant="secondary">
                    {row.device_types?.name ?? deviceTypes.find((d) => d.id === row.device_type_id)?.name ?? "—"}
                  </Badge>
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="icon" className="size-8" onClick={() => openEdit(row)}>
                      <Pencil className="size-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8 text-destructive hover:text-destructive"
                      onClick={() => setDeleteTarget(row)}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Brand" : "Add Brand"}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="device_type_id" render={({ field }) => (
                <FormItem>
                  <FormLabel>Device Type</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select device type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {deviceTypes.map((dt) => (
                        <SelectItem key={dt.id} value={dt.id}>{dt.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl><Input placeholder="Apple" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="slug" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Slug</FormLabel>
                    <FormControl><Input placeholder="apple" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
              <FormField control={form.control} name="logo_url" render={({ field }) => (
                <FormItem>
                  <FormLabel>Logo URL (optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="https://..." {...field} value={field.value ?? ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <DialogFooter>
                <Button variant="outline" type="button" onClick={() => setOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={isPending}>
                  {isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
                  {editing ? "Save Changes" : "Create"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <ConfirmDelete
        open={!!deleteTarget}
        label={deleteTarget?.name ?? ""}
        onConfirm={() => deleteTarget && handleDelete(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

// ─── Models Tab ──────────────────────────────────────────────────────────────

const modelFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  brand_id: z.string().uuid("Select a brand"),
  release_year: z.coerce.number().int().min(2000).max(2030).nullable().optional().or(z.literal("")),
  active: z.boolean().default(true),
});

function ModelsTab({
  models,
  brands,
}: {
  models: ModelRow[];
  brands: BrandRow[];
}) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<ModelRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ModelRow | null>(null);
  const [isPending, startTransition] = useTransition();

  const form = useForm<z.output<typeof modelFormSchema>>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(modelFormSchema) as any,
    defaultValues: { name: "", brand_id: "", release_year: "", active: true },
  });

  function openCreate() {
    setEditing(null);
    form.reset({ name: "", brand_id: "", release_year: "", active: true });
    setOpen(true);
  }

  function openEdit(row: ModelRow) {
    setEditing(row);
    form.reset({
      name: row.name,
      brand_id: row.brand_id,
      release_year: row.release_year ?? "",
      active: row.active,
    });
    setOpen(true);
  }

  function onSubmit(values: z.infer<typeof modelFormSchema>) {
    const payload = {
      ...values,
      release_year: values.release_year === "" ? null : Number(values.release_year) || null,
    };
    startTransition(async () => {
      const result = editing
        ? await updateModel(editing.id, payload)
        : await createModel(payload);
      if (result.error) toast.error(typeof result.error === "string" ? result.error : "Save failed");
      else {
        toast.success(editing ? "Model updated" : "Model created");
        setOpen(false);
      }
    });
  }

  function handleDelete(row: ModelRow) {
    startTransition(async () => {
      const result = await deleteModel(row.id);
      if (result.error) toast.error(typeof result.error === "string" ? result.error : "Delete failed");
      else toast.success("Deleted");
      setDeleteTarget(null);
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{models.length} model(s)</p>
        <Button size="sm" onClick={openCreate}>
          <Plus className="mr-1.5 size-4" />
          Add Model
        </Button>
      </div>

      <div className="rounded-lg border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/40">
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Name</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Brand</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Year</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {models.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                  No models yet
                </td>
              </tr>
            )}
            {models.map((row) => (
              <tr key={row.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                <td className="px-4 py-3 font-medium">{row.name}</td>
                <td className="px-4 py-3 text-muted-foreground">
                  {row.brands?.name ?? brands.find((b) => b.id === row.brand_id)?.name ?? "—"}
                </td>
                <td className="px-4 py-3 text-muted-foreground">{row.release_year ?? "—"}</td>
                <td className="px-4 py-3">
                  <Badge variant={row.active ? "default" : "secondary"}>
                    {row.active ? "Active" : "Hidden"}
                  </Badge>
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="icon" className="size-8" onClick={() => openEdit(row)}>
                      <Pencil className="size-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8 text-destructive hover:text-destructive"
                      onClick={() => setDeleteTarget(row)}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Model" : "Add Model"}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="brand_id" render={({ field }) => (
                <FormItem>
                  <FormLabel>Brand</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select brand" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {brands.map((b) => (
                        <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Model Name</FormLabel>
                    <FormControl><Input placeholder="iPhone 15 Pro" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="release_year" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Release Year</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="2024" {...field} value={field.value ?? ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
              <FormField control={form.control} name="active" render={({ field }) => (
                <FormItem className="flex items-center justify-between rounded-lg border p-3">
                  <div>
                    <FormLabel className="text-base">Active</FormLabel>
                    <p className="text-sm text-muted-foreground">Show this model on the public site</p>
                  </div>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )} />
              <DialogFooter>
                <Button variant="outline" type="button" onClick={() => setOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={isPending}>
                  {isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
                  {editing ? "Save Changes" : "Create"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <ConfirmDelete
        open={!!deleteTarget}
        label={deleteTarget?.name ?? ""}
        onConfirm={() => deleteTarget && handleDelete(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

// ─── Repair Types Tab ────────────────────────────────────────────────────────

const repairTypeFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().nullable().optional(),
  base_duration_minutes: z.coerce.number().int().min(5),
  icon: z.string().nullable().optional(),
});

function RepairTypesTab({ repairTypes }: { repairTypes: RepairTypeRow[] }) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<RepairTypeRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<RepairTypeRow | null>(null);
  const [isPending, startTransition] = useTransition();

  const form = useForm<z.output<typeof repairTypeFormSchema>>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(repairTypeFormSchema) as any,
    defaultValues: { name: "", description: "", base_duration_minutes: 30, icon: "" },
  });

  function openCreate() {
    setEditing(null);
    form.reset({ name: "", description: "", base_duration_minutes: 30, icon: "" });
    setOpen(true);
  }

  function openEdit(row: RepairTypeRow) {
    setEditing(row);
    form.reset({
      name: row.name,
      description: row.description ?? "",
      base_duration_minutes: row.base_duration_minutes,
      icon: row.icon ?? "",
    });
    setOpen(true);
  }

  function onSubmit(values: z.infer<typeof repairTypeFormSchema>) {
    const payload = {
      ...values,
      description: values.description || null,
      icon: values.icon || null,
    };
    startTransition(async () => {
      const result = editing
        ? await updateRepairType(editing.id, payload)
        : await createRepairType(payload);
      if (result.error) toast.error(typeof result.error === "string" ? result.error : "Save failed");
      else {
        toast.success(editing ? "Repair type updated" : "Repair type created");
        setOpen(false);
      }
    });
  }

  function handleDelete(row: RepairTypeRow) {
    startTransition(async () => {
      const result = await deleteRepairType(row.id);
      if (result.error) toast.error(typeof result.error === "string" ? result.error : "Delete failed");
      else toast.success("Deleted");
      setDeleteTarget(null);
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{repairTypes.length} repair type(s)</p>
        <Button size="sm" onClick={openCreate}>
          <Plus className="mr-1.5 size-4" />
          Add Repair Type
        </Button>
      </div>

      <div className="rounded-lg border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/40">
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Name</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Description</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Duration</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {repairTypes.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">
                  No repair types yet
                </td>
              </tr>
            )}
            {repairTypes.map((row) => (
              <tr key={row.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                <td className="px-4 py-3 font-medium">{row.name}</td>
                <td className="px-4 py-3 text-muted-foreground max-w-xs truncate">
                  {row.description ?? "—"}
                </td>
                <td className="px-4 py-3">
                  <Badge variant="secondary">{row.base_duration_minutes} min</Badge>
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="icon" className="size-8" onClick={() => openEdit(row)}>
                      <Pencil className="size-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8 text-destructive hover:text-destructive"
                      onClick={() => setDeleteTarget(row)}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Repair Type" : "Add Repair Type"}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl><Input placeholder="Screen Replacement" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="base_duration_minutes" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Duration (min)</FormLabel>
                    <FormControl><Input type="number" min={5} {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
              <FormField control={form.control} name="description" render={({ field }) => (
                <FormItem>
                  <FormLabel>Description (optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Brief description shown to customers..."
                      rows={3}
                      {...field}
                      value={field.value ?? ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="icon" render={({ field }) => (
                <FormItem>
                  <FormLabel>Icon (lucide name, optional)</FormLabel>
                  <FormControl><Input placeholder="monitor" {...field} value={field.value ?? ""} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <DialogFooter>
                <Button variant="outline" type="button" onClick={() => setOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={isPending}>
                  {isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
                  {editing ? "Save Changes" : "Create"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <ConfirmDelete
        open={!!deleteTarget}
        label={deleteTarget?.name ?? ""}
        onConfirm={() => deleteTarget && handleDelete(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

// ─── Pricing Tab ─────────────────────────────────────────────────────────────

const priceFormSchema = z.object({
  model_id: z.string().uuid("Select a model"),
  repair_type_id: z.string().uuid("Select a repair type"),
  price_euros: z.coerce.number().min(0, "Price must be 0 or more"),
  active: z.boolean().default(true),
});

function PricingTab({
  prices,
  models,
  repairTypes,
}: {
  prices: PriceRow[];
  models: ModelRow[];
  repairTypes: RepairTypeRow[];
}) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<PriceRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PriceRow | null>(null);
  const [isPending, startTransition] = useTransition();
  const [search, setSearch] = useState("");

  const form = useForm<z.output<typeof priceFormSchema>>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(priceFormSchema) as any,
    defaultValues: { model_id: "", repair_type_id: "", price_euros: 0, active: true },
  });

  const filtered = prices.filter((p) => {
    if (!search) return true;
    const q = search.toLowerCase();
    const modelName = p.models?.name ?? "";
    const brandName = p.models?.brands?.name ?? "";
    const repairName = p.repair_types?.name ?? "";
    return (
      modelName.toLowerCase().includes(q) ||
      brandName.toLowerCase().includes(q) ||
      repairName.toLowerCase().includes(q)
    );
  });

  function openCreate() {
    setEditing(null);
    form.reset({ model_id: "", repair_type_id: "", price_euros: 0, active: true });
    setOpen(true);
  }

  function openEdit(row: PriceRow) {
    setEditing(row);
    form.reset({
      model_id: row.model_id,
      repair_type_id: row.repair_type_id,
      price_euros: row.price_cents / 100,
      active: row.active,
    });
    setOpen(true);
  }

  function onSubmit(values: z.infer<typeof priceFormSchema>) {
    startTransition(async () => {
      let result;
      if (editing) {
        result = await updatePrice(editing.id, {
          price_cents: Math.round(values.price_euros * 100),
          active: values.active,
        });
      } else {
        result = await upsertPrice({
          model_id: values.model_id,
          repair_type_id: values.repair_type_id,
          price_cents: Math.round(values.price_euros * 100),
          currency: "EUR",
          active: values.active,
        });
      }
      if (result.error) toast.error(typeof result.error === "string" ? result.error : "Save failed");
      else {
        toast.success(editing ? "Price updated" : "Price added");
        setOpen(false);
      }
    });
  }

  function handleDelete(row: PriceRow) {
    startTransition(async () => {
      const result = await deletePrice(row.id);
      if (result.error) toast.error(typeof result.error === "string" ? result.error : "Delete failed");
      else toast.success("Deleted");
      setDeleteTarget(null);
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <Input
          placeholder="Search by model, brand, or repair type..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-xs"
        />
        <div className="flex items-center gap-2">
          <p className="text-sm text-muted-foreground whitespace-nowrap">
            {filtered.length} price(s)
          </p>
          <Button size="sm" onClick={openCreate}>
            <Plus className="mr-1.5 size-4" />
            Add Price
          </Button>
        </div>
      </div>

      <div className="rounded-lg border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/40">
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Model</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Repair Type</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Price</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                  {search ? "No results match your search" : "No prices yet"}
                </td>
              </tr>
            )}
            {filtered.map((row) => (
              <tr key={row.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                <td className="px-4 py-3">
                  <div>
                    <p className="font-medium">
                      {row.models?.brands?.name} {row.models?.name}
                    </p>
                  </div>
                </td>
                <td className="px-4 py-3 text-muted-foreground">{row.repair_types?.name}</td>
                <td className="px-4 py-3 font-semibold">
                  {formatCurrency(row.price_cents, row.currency)}
                </td>
                <td className="px-4 py-3">
                  {row.active ? (
                    <span className="flex items-center gap-1 text-xs text-emerald-600">
                      <Check className="size-3" /> Active
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <X className="size-3" /> Hidden
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="icon" className="size-8" onClick={() => openEdit(row)}>
                      <Pencil className="size-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8 text-destructive hover:text-destructive"
                      onClick={() => setDeleteTarget(row)}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Price" : "Add Price"}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              {!editing && (
                <>
                  <FormField control={form.control} name="model_id" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Model</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select model" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="max-h-56">
                          {models.map((m) => (
                            <SelectItem key={m.id} value={m.id}>
                              {m.brands?.name} {m.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="repair_type_id" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Repair Type</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select repair type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {repairTypes.map((rt) => (
                            <SelectItem key={rt.id} value={rt.id}>{rt.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />
                </>
              )}
              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="price_euros" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Price (€)</FormLabel>
                    <FormControl>
                      <Input type="number" min={0} step={0.01} placeholder="89.99" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="active" render={({ field }) => (
                  <FormItem className="flex flex-col justify-end">
                    <FormLabel>Visible</FormLabel>
                    <div className="flex h-10 items-center">
                      <FormControl>
                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                    </div>
                  </FormItem>
                )} />
              </div>
              <DialogFooter>
                <Button variant="outline" type="button" onClick={() => setOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={isPending}>
                  {isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
                  {editing ? "Save Changes" : "Add Price"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <ConfirmDelete
        open={!!deleteTarget}
        label={`${deleteTarget?.models?.name} — ${deleteTarget?.repair_types?.name}`}
        onConfirm={() => deleteTarget && handleDelete(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function CatalogTabs({
  deviceTypes,
  brands,
  models,
  repairTypes,
  prices,
}: CatalogTabsProps) {
  return (
    <Tabs defaultValue="device-types" className="space-y-6">
      <TabsList className="grid w-full grid-cols-5">
        <TabsTrigger value="device-types">Device Types</TabsTrigger>
        <TabsTrigger value="brands">Brands</TabsTrigger>
        <TabsTrigger value="models">Models</TabsTrigger>
        <TabsTrigger value="repair-types">Repair Types</TabsTrigger>
        <TabsTrigger value="pricing">Pricing</TabsTrigger>
      </TabsList>

      <TabsContent value="device-types">
        <DeviceTypesTab deviceTypes={deviceTypes} />
      </TabsContent>

      <TabsContent value="brands">
        <BrandsTab brands={brands} deviceTypes={deviceTypes} />
      </TabsContent>

      <TabsContent value="models">
        <ModelsTab models={models} brands={brands} />
      </TabsContent>

      <TabsContent value="repair-types">
        <RepairTypesTab repairTypes={repairTypes} />
      </TabsContent>

      <TabsContent value="pricing">
        <PricingTab prices={prices} models={models} repairTypes={repairTypes} />
      </TabsContent>
    </Tabs>
  );
}
