import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";

export function LanguageToggle({ className = "" }: { className?: string }) {
  const { language, setLanguage } = useLanguage();

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() => setLanguage(language === 'en' ? 'th' : 'en')}
      className={className || "bg-white/90 backdrop-blur-sm"}
    >
      {language === 'en' ? '🇹🇭 ไทย' : '🇺🇸 EN'}
    </Button>
  );
}