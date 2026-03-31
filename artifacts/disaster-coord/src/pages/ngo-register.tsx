import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRegisterNgo, getListNgosQueryKey, getGetStatsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { ArrowLeft, ShieldPlus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";

const formSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  contact: z.string().min(5, "Please enter full contact details."),
  resources: z.string().min(5, "Please list available resources."),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/i, "Must be a valid hex color code."),
});

type FormValues = z.infer<typeof formSchema>;

const PRESET_COLORS = [
  "#ef4444", "#f97316", "#f59e0b", "#eab308", "#84cc16", 
  "#22c55e", "#10b981", "#14b8a6", "#06b6d4", "#0ea5e9", 
  "#0284c7", "#3b82f6", "#6366f1", "#8b5cf6", "#a855f7",
  "#d946ef", "#ec4899", "#f43f5e"
];

export default function NgoRegisterPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const registerNgo = useRegisterNgo();
  
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      contact: "",
      resources: "",
      color: PRESET_COLORS[Math.floor(Math.random() * PRESET_COLORS.length)],
    },
  });

  const onSubmit = (values: FormValues) => {
    registerNgo.mutate({ data: values }, {
      onSuccess: (data) => {
        toast({
          title: "NGO Registered",
          description: `${data.name} has been added successfully.`,
        });
        queryClient.invalidateQueries({ queryKey: getListNgosQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetStatsQueryKey() });
        setLocation("/ngos");
      },
      onError: (error) => {
        toast({
          title: "Registration Failed",
          description: error.error || "An unexpected error occurred.",
          variant: "destructive",
        });
      }
    });
  };

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-4">
        <Button asChild variant="outline" size="icon" className="h-8 w-8 rounded-full">
          <Link href="/ngos"><ArrowLeft className="h-4 w-4" /></Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-primary">Register NGO</h1>
          <p className="text-muted-foreground text-sm">Add a responding organization to the command center.</p>
        </div>
      </div>

      <Card className="shadow-sm border-border">
        <CardHeader className="bg-muted/20 border-b">
          <CardTitle className="flex items-center gap-2">
            <ShieldPlus className="h-5 w-5 text-primary" />
            Organization Details
          </CardTitle>
          <CardDescription>All fields are required to establish verifiable contact.</CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-semibold text-foreground">Organization Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Global Rescue Initiative" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="contact"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-semibold text-foreground">Contact Information</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. John Doe, +1 555-0199, john@example.org" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="resources"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-semibold text-foreground">Available Resources</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="e.g. 50 medical personnel, 20 tons of food, water purification units" 
                        className="resize-none min-h-[100px]"
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="color"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-semibold text-foreground">Map Marker Color</FormLabel>
                    <FormControl>
                      <div className="flex gap-4 items-center">
                        <div 
                          className="h-10 w-10 rounded-md border-2 shadow-sm shrink-0" 
                          style={{ backgroundColor: field.value, borderColor: "rgba(0,0,0,0.1)" }}
                        />
                        <Input {...field} placeholder="#000000" className="w-[150px] font-mono" />
                      </div>
                    </FormControl>
                    <div className="flex flex-wrap gap-2 mt-3 p-3 bg-muted/30 rounded-md border">
                      {PRESET_COLORS.map(color => (
                        <button
                          key={color}
                          type="button"
                          className={`w-6 h-6 rounded-full cursor-pointer hover:scale-110 transition-transform ${field.value.toLowerCase() === color.toLowerCase() ? 'ring-2 ring-offset-2 ring-primary' : 'border border-black/10'}`}
                          style={{ backgroundColor: color }}
                          onClick={() => form.setValue("color", color)}
                        />
                      ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="pt-4 flex justify-end gap-3 border-t">
                <Button asChild variant="outline">
                  <Link href="/ngos">Cancel</Link>
                </Button>
                <Button type="submit" disabled={registerNgo.isPending}>
                  {registerNgo.isPending ? "Registering..." : "Register NGO"}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}