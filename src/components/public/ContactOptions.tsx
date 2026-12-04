import { Mail, Phone } from "lucide-react";
import { WhatsApp } from "@/components/ui/BrandIcons";
import { cn } from "@/lib/utils";

/** WhatsApp, email and call buttons. Each shows only when it is set in Admin > Settings. */
export function ContactOptions({ whatsapp, email, phone, className }: { whatsapp?: string | null; email?: string | null; phone?: string | null; className?: string }) {
  if (!whatsapp && !email && !phone) return null;
  return (
    <div className={cn("flex flex-wrap gap-3", className)}>
      {whatsapp && <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn flex-1 bg-[#25D366] text-white hover:bg-[#1ebe5a]"><WhatsApp className="h-4 w-4" /> WhatsApp</a>}
      {email && <a href={`mailto:${email}`} className="btn-outline flex-1"><Mail className="h-4 w-4" aria-hidden /> Email</a>}
      {phone && <a href={`tel:${phone.replace(/\s+/g, "")}`} className="btn-outline flex-1"><Phone className="h-4 w-4" aria-hidden /> Call</a>}
    </div>
  );
}
