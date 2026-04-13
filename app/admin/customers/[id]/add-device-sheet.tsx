"use client";

import { useState, useMemo, useTransition } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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
import { addDeviceToCustomer } from "@/app/_actions/customers";

type Brand = { id: string; name: string };
type Model = { id: string; name: string; brand_id: string };

interface AddDeviceSheetProps {
  customerId: string;
  brands: Brand[];
  models: Model[];
  trigger: React.ReactNode;
}

const schema = z.object({
  brand_id: z.string().uuid("Select a brand"),
  model_id: z.string().uuid("Select a model"),
  color: z.string().optional(),
  serial_number: z.string().optional(),
  condition_notes: z.string().optional(),
  nickname: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export function AddDeviceSheet({ customerId, brands, models, trigger }: AddDeviceSheetProps) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { brand_id: "", model_id: "", color: "", serial_number: "", condition_notes: "", nickname: "" },
  });

  const brandId = form.watch("brand_id");
  const filteredModels = useMemo(
    () => models.filter((m) => m.brand_id === brandId),
    [models, brandId]
  );

  function onSubmit(values: FormValues) {
    startTransition(async () => {
      const result = await addDeviceToCustomer({
        customer_id: customerId,
        ...values,
        color: values.color || null,
        serial_number: values.serial_number || null,
        condition_notes: values.condition_notes || null,
        nickname: values.nickname || null,
      });

      if (result.error) {
        toast.error("Failed to add device");
        return;
      }

      toast.success("Device added");
      form.reset();
      setOpen(false);
    });
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>{trigger}</SheetTrigger>
      <SheetContent className="w-full sm:max-w-md overflow-y-auto">
        <SheetHeader className="mb-6">
          <SheetTitle>Add Device</SheetTitle>
        </SheetHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="brand_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Brand *</FormLabel>
                  <Select
                    onValueChange={(v) => {
                      field.onChange(v);
                      form.setValue("model_id", "");
                    }}
                    value={field.value}
                  >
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
              )}
            />

            <FormField
              control={form.control}
              name="model_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Model *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value} disabled={!brandId}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={brandId ? "Select model" : "Select brand first"} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="max-h-56">
                      {filteredModels.map((m) => (
                        <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-3">
              <FormField
                control={form.control}
                name="color"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Color</FormLabel>
                    <FormControl><Input placeholder="Space Black" {...field} /></FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="serial_number"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Serial / IMEI</FormLabel>
                    <FormControl><Input placeholder="IMEI or S/N" {...field} /></FormControl>
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="nickname"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nickname (optional)</FormLabel>
                  <FormControl><Input placeholder="Dad&apos;s phone" {...field} /></FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="condition_notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Condition Notes</FormLabel>
                  <FormControl>
                    <Textarea
                      rows={3}
                      placeholder="Cracked screen, water damage, etc."
                      className="resize-none"
                      {...field}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
                Add Device
              </Button>
            </div>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}
